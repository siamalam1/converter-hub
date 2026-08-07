import {
  GlobalWorkerOptions,
  getDocument,
  type PDFDocumentLoadingTask,
  type PDFDocumentProxy,
} from "pdfjs-dist/legacy/build/pdf.mjs";

import PptxGenJS from "pptxgenjs";

import type {
  PdfPptFitMode,
  PdfPptRenderQuality,
  PdfPptSlideLayout,
} from "@/components/pdf-to-powerpoint/ConversionOptions";
import {
  assertPdfFileSize,
  assertPdfPageCount,
  getSafeRenderPixelTotal,
} from "@/lib/pdf/pdf-limits";

GlobalWorkerOptions.workerSrc = new URL(
  "pdfjs-dist/legacy/build/pdf.worker.min.mjs",
  import.meta.url,
).toString();

export type PdfToPowerPointOptions = {
  slideLayout: PdfPptSlideLayout;
  renderQuality: PdfPptRenderQuality;
  fitMode: PdfPptFitMode;
  onProgress?: (
    completedPages: number,
    totalPages: number,
  ) => void;
};

export type PdfToPowerPointResult = {
  file: File;
  totalPages: number;
  slideCount: number;
};

type LoadedPdfDocument = {
  loadingTask: PDFDocumentLoadingTask;
  pdfDocument: PDFDocumentProxy;
};

type SlideDimensions = {
  width: number;
  height: number;
};

type ImagePlacement = {
  x: number;
  y: number;
  width: number;
  height: number;
};

const WIDE_SLIDE: SlideDimensions = {
  width: 13.333,
  height: 7.5,
};

const STANDARD_SLIDE: SlideDimensions = {
  width: 10,
  height: 7.5,
};

const POWERPOINT_MIME_TYPE =
  "application/vnd.openxmlformats-officedocument.presentationml.presentation";

function isPdfFile(file: File): boolean {
  return (
    file.type === "application/pdf" ||
    file.name.toLowerCase().endsWith(".pdf")
  );
}

function createOutputFileName(fileName: string): string {
  const nameWithoutExtension =
    fileName.replace(/\.pdf$/i, "").trim() || "presentation";

  const safeName = nameWithoutExtension.replace(
    /[<>:"/\\|?*\u0000-\u001F]/g,
    "-",
  );

  return `${safeName}.pptx`;
}

function getRenderingScale(
  quality: PdfPptRenderQuality,
): number {
  switch (quality) {
    case "standard":
      return 1.5;

    case "ultra":
      return 3;

    case "high":
    default:
      return 2;
  }
}

function getSlideDimensions(
  layout: PdfPptSlideLayout,
): SlideDimensions {
  return layout === "standard"
    ? STANDARD_SLIDE
    : WIDE_SLIDE;
}

function calculateImagePlacement(
  imageWidth: number,
  imageHeight: number,
  slideDimensions: SlideDimensions,
  fitMode: PdfPptFitMode,
): ImagePlacement {
  if (imageWidth <= 0 || imageHeight <= 0) {
    return {
      x: 0,
      y: 0,
      width: slideDimensions.width,
      height: slideDimensions.height,
    };
  }

  const horizontalScale =
    slideDimensions.width / imageWidth;

  const verticalScale =
    slideDimensions.height / imageHeight;

  const scale =
    fitMode === "cover"
      ? Math.max(horizontalScale, verticalScale)
      : Math.min(horizontalScale, verticalScale);

  const renderedWidth = imageWidth * scale;
  const renderedHeight = imageHeight * scale;

  return {
    x: (slideDimensions.width - renderedWidth) / 2,
    y: (slideDimensions.height - renderedHeight) / 2,
    width: renderedWidth,
    height: renderedHeight,
  };
}

function canvasToJpegDataUrl(
  canvas: HTMLCanvasElement,
): string {
  const dataUrl = canvas.toDataURL("image/jpeg", 0.92);

  if (!dataUrl.startsWith("data:image/jpeg")) {
    throw new Error(
      "The browser could not create the slide image.",
    );
  }

  return dataUrl;
}

async function loadPdfDocument(
  file: File,
): Promise<LoadedPdfDocument> {
  const sourceBytes = new Uint8Array(
    await file.arrayBuffer(),
  );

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

function createPdfError(
  fileName: string,
  error: unknown,
): Error {
  if (error instanceof Error) {
    const normalizedMessage = error.message.toLowerCase();
    const normalizedName = error.name.toLowerCase();

    if (
      normalizedName.includes("password") ||
      normalizedMessage.includes("password") ||
      normalizedMessage.includes("encrypted")
    ) {
      return new Error(
        `"${fileName}" is password-protected or encrypted and cannot be converted.`,
      );
    }

    if (
      normalizedName.includes("invalidpdf") ||
      normalizedMessage.includes("invalid pdf") ||
      normalizedMessage.includes("invalidpdf")
    ) {
      return new Error(
        `"${fileName}" is damaged or is not a valid PDF document.`,
      );
    }

    if (
      normalizedName.includes("missingpdf") ||
      normalizedMessage.includes("missing pdf")
    ) {
      return new Error(`Unable to read "${fileName}".`);
    }

    if (
      error.message.startsWith(`"${fileName}"`) ||
      error.message.includes("Canvas") ||
      error.message.includes("slide image") ||
      error.message.includes("PowerPoint")
    ) {
      return error;
    }
  }

  return new Error(
    `Unable to convert "${fileName}" to PowerPoint. The PDF may be damaged or unsupported.`,
  );
}

export async function getPdfPageCount(
  file: File,
): Promise<number> {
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

    const pageCount = loadedPdf.pdfDocument.numPages;

    assertPdfPageCount(
      file.name,
      pageCount,
    );

    return pageCount;
  } catch (error) {
    throw createPdfError(file.name, error);
  } finally {
    if (loadingTask) {
      await loadingTask.destroy();
    }
  }
}

export async function convertPdfToPowerPoint(
  file: File,
  options: PdfToPowerPointOptions,
): Promise<PdfToPowerPointResult> {
  if (!isPdfFile(file)) {
    throw new Error(`"${file.name}" is not a valid PDF file.`);
  }

  if (file.size === 0) {
    throw new Error(`"${file.name}" is empty.`);
  }

  assertPdfFileSize(file);

  const renderingScale = getRenderingScale(
    options.renderQuality,
  );

  const slideDimensions = getSlideDimensions(
    options.slideLayout,
  );

  let loadingTask: PDFDocumentLoadingTask | null = null;

  try {
    const loadedPdf = await loadPdfDocument(file);

    loadingTask = loadedPdf.loadingTask;

    const { pdfDocument } = loadedPdf;
    const totalPages = pdfDocument.numPages;

    assertPdfPageCount(
      file.name,
      totalPages,
    );

    const presentation = new PptxGenJS();

    presentation.layout =
      options.slideLayout === "standard"
        ? "LAYOUT_4X3"
        : "LAYOUT_WIDE";

    presentation.author = "AM Converter Tools";
    presentation.company = "AM Converter Tools";
    presentation.subject =
      "PowerPoint presentation converted from PDF";
    presentation.title =
      file.name.replace(/\.pdf$/i, "") ||
      "Converted PDF presentation";
    

    options.onProgress?.(0, totalPages);
    let totalRenderedPixels = 0;

    for (
      let pageNumber = 1;
      pageNumber <= totalPages;
      pageNumber += 1
    ) {
      const page = await pdfDocument.getPage(pageNumber);

      try {
        const viewport = page.getViewport({
          scale: renderingScale,
        });

        totalRenderedPixels =
          getSafeRenderPixelTotal(
            file.name,
            viewport.width,
            viewport.height,
            totalRenderedPixels,
          );

        const canvas = document.createElement("canvas");

        canvas.width = Math.max(
          1,
          Math.ceil(viewport.width),
        );

        canvas.height = Math.max(
          1,
          Math.ceil(viewport.height),
        );

        const context = canvas.getContext("2d", {
          alpha: false,
        });

        if (!context) {
          throw new Error(
            "Your browser could not create the Canvas required for PDF conversion.",
          );
        }

        context.save();
        context.fillStyle = "#ffffff";
        context.fillRect(
          0,
          0,
          canvas.width,
          canvas.height,
        );
        context.restore();

        await page.render({
          canvas,
          canvasContext: context,
          viewport,
          background: "rgb(255, 255, 255)",
        }).promise;

        const imageData = canvasToJpegDataUrl(canvas);

        const placement = calculateImagePlacement(
          canvas.width,
          canvas.height,
          slideDimensions,
          options.fitMode,
        );

        const slide = presentation.addSlide();

        slide.background = {
          color: "FFFFFF",
        };

        slide.addImage({
          data: imageData,
          x: placement.x,
          y: placement.y,
          w: placement.width,
          h: placement.height,
          altText: `PDF page ${pageNumber}`,
        });

        canvas.width = 1;
        canvas.height = 1;

        options.onProgress?.(pageNumber, totalPages);
      } finally {
        page.cleanup();
      }
    }

    const presentationOutput = await presentation.write({
      outputType: "blob",
      compression: true,
    });

    if (!(presentationOutput instanceof Blob)) {
      throw new Error(
        "The generated PowerPoint output is invalid.",
      );
    }

    if (presentationOutput.size === 0) {
      throw new Error(
        "The generated PowerPoint presentation is empty.",
      );
    }

    const outputFile = new File(
      [presentationOutput],
      createOutputFileName(file.name),
      {
        type: POWERPOINT_MIME_TYPE,
        lastModified: Date.now(),
      },
    );

    return {
      file: outputFile,
      totalPages,
      slideCount: totalPages,
    };
  } catch (error) {
    console.error(
      "PDF to PowerPoint conversion engine failed:",
      error,
    );

    throw createPdfError(file.name, error);
  } finally {
    if (loadingTask) {
      await loadingTask.destroy();
    }
  }
}
