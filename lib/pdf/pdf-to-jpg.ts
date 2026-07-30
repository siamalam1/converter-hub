import {
  GlobalWorkerOptions,
  getDocument,
  type PDFDocumentLoadingTask,
  type PDFDocumentProxy,
} from "pdfjs-dist/legacy/build/pdf.mjs";

import type { PdfJpgResolution } from "@/components/pdf-to-jpg/ConversionOptions";
import {
  assertPdfFileSize,
  assertPdfPageCount,
  getSafeRenderPixelTotal,
} from "@/lib/pdf/pdf-limits";

GlobalWorkerOptions.workerSrc = new URL(
  "pdfjs-dist/legacy/build/pdf.worker.min.mjs",
  import.meta.url,
).toString();

export type PdfToJpgOptions = {
  quality: number;
  resolution: PdfJpgResolution;
  onProgress?: (completedPages: number, totalPages: number) => void;
};

export type PdfToJpgResult = {
  files: File[];
  totalPages: number;
};

type LoadedPdfDocument = {
  loadingTask: PDFDocumentLoadingTask;
  pdfDocument: PDFDocumentProxy;
};

function isPdfFile(file: File): boolean {
  return (
    file.type === "application/pdf" ||
    file.name.toLowerCase().endsWith(".pdf")
  );
}

function getRenderingScale(resolution: PdfJpgResolution): number {
  switch (resolution) {
    case "standard":
      return 1.5;

    case "ultra":
      return 3;

    case "high":
    default:
      return 2;
  }
}

function normalizeQuality(quality: number): number {
  const safeQuality = Number.isFinite(quality) ? quality : 85;
  const limitedQuality = Math.min(100, Math.max(50, safeQuality));

  return limitedQuality / 100;
}

function createBaseFileName(fileName: string): string {
  const nameWithoutExtension =
    fileName.replace(/\.pdf$/i, "").trim() || "document";

  return nameWithoutExtension.replace(
    /[<>:"/\\|?*\u0000-\u001F]/g,
    "-",
  );
}

function createPageFileName(
  baseFileName: string,
  pageNumber: number,
  totalPages: number,
): string {
  const numberLength = Math.max(2, String(totalPages).length);
  const paddedPageNumber = String(pageNumber).padStart(
    numberLength,
    "0",
  );

  return `${baseFileName}-page-${paddedPageNumber}.jpg`;
}

function canvasToJpegBlob(
  canvas: HTMLCanvasElement,
  quality: number,
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(
            new Error(
              "The browser could not create a JPG image from the PDF page.",
            ),
          );
          return;
        }

        resolve(blob);
      },
      "image/jpeg",
      quality,
    );
  });
}

function fillCanvasWithWhiteBackground(
  context: CanvasRenderingContext2D,
  width: number,
  height: number,
): void {
  context.save();
  context.fillStyle = "#ffffff";
  context.fillRect(0, 0, width, height);
  context.restore();
}

function createPdfError(fileName: string, error: unknown): Error {
  if (error instanceof Error) {
    const normalizedMessage = error.message.toLowerCase();
    const errorName = error.name.toLowerCase();

    if (
      errorName.includes("password") ||
      normalizedMessage.includes("password") ||
      normalizedMessage.includes("encrypted")
    ) {
      return new Error(
        `"${fileName}" is password-protected or encrypted and cannot be converted.`,
      );
    }

    if (
      errorName.includes("invalidpdf") ||
      normalizedMessage.includes("invalid pdf") ||
      normalizedMessage.includes("invalidpdf")
    ) {
      return new Error(
        `"${fileName}" is damaged or is not a valid PDF document.`,
      );
    }

    if (
      errorName.includes("missingpdf") ||
      normalizedMessage.includes("missing pdf")
    ) {
      return new Error(`Unable to read "${fileName}".`);
    }

    if (
      normalizedMessage.includes("canvas") ||
      normalizedMessage.includes("jpg image")
    ) {
      return error;
    }
  }

  return new Error(
    `Unable to convert "${fileName}" to JPG. The PDF may be damaged or unsupported.`,
  );
}

async function loadPdfDocument(
  file: File,
): Promise<LoadedPdfDocument> {
  const sourceBytes = new Uint8Array(await file.arrayBuffer());

  const loadingTask = getDocument({
    data: sourceBytes,
    useWorkerFetch: true,
    useSystemFonts: true,
  });

  const pdfDocument = await loadingTask.promise;

  return {
    loadingTask,
    pdfDocument,
  };
}

export async function getPdfPageCount(file: File): Promise<number> {
  if (!isPdfFile(file)) {
    throw new Error(`"${file.name}" is not a valid PDF file.`);
  }

  if (file.size === 0) {
    throw new Error(`"${file.name}" is empty.`);
  }

  assertPdfFileSize(file);

  let loadingTask: PDFDocumentLoadingTask | null = null;

  try {
    const loadedPdf = await loadPdfDocument(file);

    loadingTask = loadedPdf.loadingTask;

    const { pdfDocument } = loadedPdf;

    assertPdfPageCount(
      file.name,
      pdfDocument.numPages,
    );

    return pdfDocument.numPages;
  } catch (error) {
    if (
      error instanceof Error &&
      error.message.startsWith(`"${file.name}"`)
    ) {
      throw error;
    }

    throw createPdfError(file.name, error);
  } finally {
    if (loadingTask) {
      await loadingTask.destroy();
    }
  }
}

export async function convertPdfToJpg(
  file: File,
  options: PdfToJpgOptions,
): Promise<PdfToJpgResult> {
  if (!isPdfFile(file)) {
    throw new Error(`"${file.name}" is not a valid PDF file.`);
  }

  if (file.size === 0) {
    throw new Error(`"${file.name}" is empty.`);
  }

  assertPdfFileSize(file);

  const scale = getRenderingScale(options.resolution);
  const jpegQuality = normalizeQuality(options.quality);
  const baseFileName = createBaseFileName(file.name);

let loadingTask: PDFDocumentLoadingTask | null = null;
let pdfDocument: PDFDocumentProxy | null = null;

  try {
    const loadedPdf = await loadPdfDocument(file);

    loadingTask = loadedPdf.loadingTask;
    pdfDocument = loadedPdf.pdfDocument;

    const totalPages = pdfDocument.numPages;

    assertPdfPageCount(
      file.name,
      totalPages,
    );

    const outputFiles: File[] = [];
    let totalRenderedPixels = 0;

    options.onProgress?.(0, totalPages);

    for (
      let pageNumber = 1;
      pageNumber <= totalPages;
      pageNumber += 1
    ) {
      const page = await pdfDocument.getPage(pageNumber);
      const viewport = page.getViewport({ scale });

      totalRenderedPixels =
        getSafeRenderPixelTotal(
          file.name,
          viewport.width,
          viewport.height,
          totalRenderedPixels,
        );

      const canvas = document.createElement("canvas");

      canvas.width = Math.max(1, Math.ceil(viewport.width));
      canvas.height = Math.max(1, Math.ceil(viewport.height));

      const context = canvas.getContext("2d", {
        alpha: false,
      });

      if (!context) {
        page.cleanup();

        throw new Error(
          "Your browser could not create the Canvas required for PDF conversion.",
        );
      }

      fillCanvasWithWhiteBackground(
        context,
        canvas.width,
        canvas.height,
      );

      await page.render({
        canvasContext: context,
        viewport,
        canvas,
        background: "rgb(255, 255, 255)",
      }).promise;

      const jpegBlob = await canvasToJpegBlob(
        canvas,
        jpegQuality,
      );

      const outputFile = new File(
        [jpegBlob],
        createPageFileName(
          baseFileName,
          pageNumber,
          totalPages,
        ),
        {
          type: "image/jpeg",
          lastModified: Date.now(),
        },
      );

      outputFiles.push(outputFile);

      page.cleanup();

      canvas.width = 1;
      canvas.height = 1;

      options.onProgress?.(pageNumber, totalPages);
    }

    return {
      files: outputFiles,
      totalPages,
    };
  } catch (error) {
    if (
      error instanceof Error &&
      error.message.startsWith(`"${file.name}"`)
    ) {
      throw error;
    }

    throw createPdfError(file.name, error);
  } finally {
  if (loadingTask) {
    await loadingTask.destroy();
  }
}
}
