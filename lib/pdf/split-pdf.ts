import { PDFDocument } from "pdf-lib";

import type { PdfSplitMode } from "@/components/pdf-split/SplitOptions";
import {
  assertPdfFileSize,
  assertPdfPageCount,
  MAX_SPLIT_PDF_OUTPUT_FILES,
  MAX_SPLIT_PDF_TOTAL_OUTPUT_BYTES,
} from "@/lib/pdf/pdf-limits";

export type SplitPdfOptions = {
  mode: PdfSplitMode;
  pageRange?: string;
  selectedPages?: string;
  fileName?: string;
};

function isPdfFile(file: File): boolean {
  return (
    file.type === "application/pdf" ||
    file.name.toLowerCase().endsWith(".pdf")
  );
}

function createBaseFileName(
  originalFileName: string,
  customFileName?: string,
): string {
  const sourceName =
    customFileName?.trim() ||
    originalFileName.replace(/\.pdf$/i, "") ||
    "split-document";

  return sourceName.replace(
    /[<>:"/\\|?*\u0000-\u001F]/g,
    "-",
  );
}

function parsePageNumber(
  value: string,
  totalPages: number,
): number {
  const pageNumber = Number(value.trim());

  if (
    !Number.isInteger(pageNumber) ||
    pageNumber < 1 ||
    pageNumber > totalPages
  ) {
    throw new Error(
      `Page numbers must be between 1 and ${totalPages}.`,
    );
  }

  return pageNumber;
}

function parseContinuousRange(
  value: string,
  totalPages: number,
): number[] {
  const match = value.trim().match(/^(\d+)\s*-\s*(\d+)$/);

  if (!match) {
    throw new Error(
      'Enter a valid page range, such as "2-6".',
    );
  }

  const startPage = parsePageNumber(match[1], totalPages);
  const endPage = parsePageNumber(match[2], totalPages);

  if (startPage > endPage) {
    throw new Error(
      "The first page in the range cannot be greater than the last page.",
    );
  }

  return Array.from(
    { length: endPage - startPage + 1 },
    (_, index) => startPage + index,
  );
}

function parseSelectedPages(
  value: string,
  totalPages: number,
): number[] {
  const trimmedValue = value.trim();

  if (!trimmedValue) {
    throw new Error(
      "Enter at least one page number or page range.",
    );
  }

  const pageNumbers: number[] = [];

  for (const part of trimmedValue.split(",")) {
    const segment = part.trim();

    if (!segment) {
      throw new Error(
        'Enter pages using a format such as "1, 3, 5-7".',
      );
    }

    if (segment.includes("-")) {
      pageNumbers.push(
        ...parseContinuousRange(segment, totalPages),
      );
    } else {
      pageNumbers.push(
        parsePageNumber(segment, totalPages),
      );
    }
  }

  return Array.from(new Set(pageNumbers));
}

async function createPdfFromPages(
  sourceDocument: PDFDocument,
  pageNumbers: number[],
  fileName: string,
): Promise<File> {
  const outputDocument = await PDFDocument.create();

  outputDocument.setTitle("Split PDF");
  outputDocument.setCreator("AM Converter Tools");
  outputDocument.setProducer("AM Converter Tools");

  const zeroBasedIndices = pageNumbers.map(
    (pageNumber) => pageNumber - 1,
  );

  const copiedPages = await outputDocument.copyPages(
    sourceDocument,
    zeroBasedIndices,
  );

  for (const page of copiedPages) {
    outputDocument.addPage(page);
  }

  const outputBytes = await outputDocument.save();
  const outputBuffer = new Uint8Array(outputBytes).buffer;

  return new File([outputBuffer], fileName, {
    type: "application/pdf",
    lastModified: Date.now(),
  });
}

export async function getPdfPageCount(
  file: File,
): Promise<number> {
  if (!isPdfFile(file)) {
    throw new Error(`"${file.name}" is not a valid PDF file.`);
  }

  assertPdfFileSize(file);

  try {
    const sourceBytes = await file.arrayBuffer();

    const sourceDocument = await PDFDocument.load(sourceBytes, {
      ignoreEncryption: false,
      updateMetadata: false,
    });

    const pageCount =
      sourceDocument.getPageCount();

    assertPdfPageCount(
      file.name,
      pageCount,
    );

    return pageCount;
  } catch (error) {
    if (error instanceof Error) {
      const message = error.message.toLowerCase();

      if (
        message.includes("encrypted") ||
        message.includes("password")
      ) {
        throw new Error(
          `"${file.name}" is password-protected or encrypted and cannot be split.`,
        );
      }
    }

    throw new Error(
      `Unable to read "${file.name}". The PDF may be damaged or unsupported.`,
    );
  }
}

export async function splitPdf(
  file: File,
  options: SplitPdfOptions,
): Promise<File[]> {
  if (!isPdfFile(file)) {
    throw new Error(`"${file.name}" is not a valid PDF file.`);
  }

  assertPdfFileSize(file);

  try {
    const sourceBytes = await file.arrayBuffer();

    const sourceDocument = await PDFDocument.load(sourceBytes, {
      ignoreEncryption: false,
      updateMetadata: false,
    });

    const totalPages = sourceDocument.getPageCount();

    assertPdfPageCount(
      file.name,
      totalPages,
    );

    const baseFileName = createBaseFileName(
      file.name,
      options.fileName,
    );

    if (options.mode === "every-page") {
      if (
        totalPages >
        MAX_SPLIT_PDF_OUTPUT_FILES
      ) {
        throw new Error(
          `"${file.name}" has ${totalPages} pages. One-file-per-page splitting supports at most ${MAX_SPLIT_PDF_OUTPUT_FILES} pages per operation.`,
        );
      }

      const outputFiles: File[] = [];
      let totalOutputBytes = 0;

      for (let pageNumber = 1; pageNumber <= totalPages; pageNumber += 1) {
        const outputFile = await createPdfFromPages(
          sourceDocument,
          [pageNumber],
          `${baseFileName}-page-${pageNumber}.pdf`,
        );

        totalOutputBytes += outputFile.size;

        if (
          totalOutputBytes >
          MAX_SPLIT_PDF_TOTAL_OUTPUT_BYTES
        ) {
          throw new Error(
            `"${file.name}" generated more than 150 MB of split output. Use a smaller page range or split the document in separate operations.`,
          );
        }

        outputFiles.push(outputFile);
      }

      return outputFiles;
    }

    if (options.mode === "page-range") {
      const pageNumbers = parseContinuousRange(
        options.pageRange ?? "",
        totalPages,
      );

      const startPage = pageNumbers[0];
      const endPage = pageNumbers[pageNumbers.length - 1];

      const outputFile = await createPdfFromPages(
        sourceDocument,
        pageNumbers,
        `${baseFileName}-pages-${startPage}-${endPage}.pdf`,
      );

      return [outputFile];
    }

    const pageNumbers = parseSelectedPages(
      options.selectedPages ?? "",
      totalPages,
    );

    const outputFile = await createPdfFromPages(
      sourceDocument,
      pageNumbers,
      `${baseFileName}-selected-pages.pdf`,
    );

    return [outputFile];
  } catch (error) {
    if (error instanceof Error) {
      const message = error.message.toLowerCase();

      if (
        message.includes("encrypted") ||
        message.includes("password")
      ) {
        throw new Error(
          `"${file.name}" is password-protected or encrypted and cannot be split.`,
        );
      }

      if (
        error.message.startsWith("Page numbers") ||
        error.message.startsWith("Enter") ||
        error.message.startsWith("The first page") ||
        error.message.startsWith(`"${file.name}"`)
      ) {
        throw error;
      }
    }

    throw new Error(
      `Unable to split "${file.name}". The PDF may be damaged or unsupported.`,
    );
  }
}
