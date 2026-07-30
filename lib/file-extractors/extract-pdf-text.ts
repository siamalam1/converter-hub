import {
  createFileMetadata,
  validateFile,
} from "@/lib/file-extractors/detect-file-type";

import type {
  FileExtractionError,
  FileExtractionErrorCode,
  FileExtractionOptions,
  FileExtractionResult,
} from "@/lib/file-extractors/file-extractor-types";
import {
  MAX_PDF_PAGE_COUNT,
  MAX_PDF_TEXT_ITEMS_PER_PAGE,
} from "@/lib/pdf/pdf-limits";
import { WORD_COUNTER_MAX_TEXT_LENGTH } from "@/lib/text/word-counter-constants";

export class PdfTextExtractionError extends Error {
  readonly code: FileExtractionErrorCode;
  readonly details?: string;

  constructor(error: FileExtractionError) {
    super(error.message);

    this.name = "PdfTextExtractionError";
    this.code = error.code;
    this.details = error.details;
  }
}

function createPdfTextExtractionError(
  code: FileExtractionErrorCode,
  message: string,
  details?: string,
): PdfTextExtractionError {
  return new PdfTextExtractionError({
    code,
    message,
    details,
  });
}

function normalizeExtractedText(
  value: string,
  preserveLineBreaks: boolean,
): string {
  const normalizedLineEndings =
    value.replace(/\r\n?/g, "\n");

  if (!preserveLineBreaks) {
    return normalizedLineEndings
      .replace(/\s+/gu, " ")
      .trim();
  }

  return normalizedLineEndings
    .split("\n")
    .map((line) =>
      line
        .replace(/[^\S\n]+/gu, " ")
        .trim(),
    )
    .join("\n")
    .replace(/\n{3,}/gu, "\n\n")
    .trim();
}

function isPasswordProtectedError(
  error: unknown,
): boolean {
  if (
    !error ||
    typeof error !== "object"
  ) {
    return false;
  }

  const possibleError =
    error as {
      name?: unknown;
      message?: unknown;
    };

  const errorName =
    typeof possibleError.name ===
    "string"
      ? possibleError.name
      : "";

  const errorMessage =
    typeof possibleError.message ===
    "string"
      ? possibleError.message
      : "";

  return (
    errorName === "PasswordException" ||
    /password/iu.test(errorMessage)
  );
}

function isInvalidPdfError(
  error: unknown,
): boolean {
  if (
    !error ||
    typeof error !== "object"
  ) {
    return false;
  }

  const possibleError =
    error as {
      name?: unknown;
      message?: unknown;
    };

  const errorName =
    typeof possibleError.name ===
    "string"
      ? possibleError.name
      : "";

  const errorMessage =
    typeof possibleError.message ===
    "string"
      ? possibleError.message
      : "";

  return (
    errorName ===
      "InvalidPDFException" ||
    errorName ===
      "MissingPDFException" ||
    /invalid pdf|missing pdf|corrupt/iu.test(
      errorMessage,
    )
  );
}

async function readPdfAsArrayBuffer(
  file: File,
): Promise<ArrayBuffer> {
  try {
    return await file.arrayBuffer();
  } catch {
    throw createPdfTextExtractionError(
      "READ_FAILED",
      "The selected PDF could not be read.",
      "The browser was unable to load the PDF into memory.",
    );
  }
}

async function loadPdfJs() {
  try {
    const pdfJs =
      await import(
        "pdfjs-dist/legacy/build/pdf.mjs"
      );

    pdfJs.GlobalWorkerOptions.workerSrc =
      new URL(
        "pdfjs-dist/legacy/build/pdf.worker.mjs",
        import.meta.url,
      ).toString();

    return pdfJs;
  } catch {
    throw createPdfTextExtractionError(
      "EXTRACTION_FAILED",
      "The PDF processing library could not be loaded.",
      "Confirm that pdfjs-dist is installed and restart the development server.",
    );
  }
}

type PdfTextContentItem = {
  str?: string;
  hasEOL?: boolean;
};

type PdfTextContent = {
  items: PdfTextContentItem[];
};

type PdfPageLike = {
  getTextContent: () => Promise<PdfTextContent>;
  cleanup: () => void;
};

type PdfDocumentLike = {
  numPages: number;

  getPage: (
    pageNumber: number,
  ) => Promise<PdfPageLike>;

  destroy: () => Promise<void>;
};

async function extractPageText(
  page: PdfPageLike,
): Promise<string> {
  const textContent =
    await page.getTextContent();

  if (
    textContent.items.length >
    MAX_PDF_TEXT_ITEMS_PER_PAGE
  ) {
    throw createPdfTextExtractionError(
      "FILE_TOO_LARGE",
      "A PDF page contains too many text elements to process safely.",
      `The per-page safety limit is ${MAX_PDF_TEXT_ITEMS_PER_PAGE.toLocaleString()} text elements.`,
    );
  }

  const parts: string[] = [];

  for (
    const item of textContent.items
  ) {
    if (
      typeof item.str !== "string"
    ) {
      continue;
    }

    if (item.str) {
      parts.push(item.str);
    }

    parts.push(
      item.hasEOL
        ? "\n"
        : " ",
    );
  }

  return parts.join("");
}

export async function extractPdfText(
  file: File,
  options: FileExtractionOptions = {},
): Promise<FileExtractionResult> {
  const {
    onProgress,
    preserveLineBreaks = true,
  } = options;

  onProgress?.(
    "validating",
    0,
  );

  const detectedType =
    validateFile(file);

  if (
    detectedType.category !== "pdf" ||
    detectedType.extension !== "pdf"
  ) {
    throw createPdfTextExtractionError(
      "UNSUPPORTED_FILE_TYPE",
      "This file cannot be processed by the PDF extractor.",
      `Detected category: ${detectedType.category}`,
    );
  }

  onProgress?.(
    "reading",
    10,
  );

  const fileData =
    await readPdfAsArrayBuffer(file);

  onProgress?.(
    "extracting",
    20,
  );

  const pdfJs =
    await loadPdfJs();

  let pdfDocument:
    | PdfDocumentLike
    | null = null;

  try {
    const loadingTask =
      pdfJs.getDocument({
        data: new Uint8Array(
          fileData,
        ),
      });

    pdfDocument =
      (await loadingTask.promise) as unknown as PdfDocumentLike;

    if (pdfDocument.numPages <= 0) {
      throw createPdfTextExtractionError(
        "NO_TEXT_FOUND",
        "This PDF does not contain any pages.",
      );
    }

    if (
      pdfDocument.numPages >
      MAX_PDF_PAGE_COUNT
    ) {
      throw createPdfTextExtractionError(
        "FILE_TOO_LARGE",
        "This PDF contains too many pages to process safely.",
        `The browser safety limit is ${MAX_PDF_PAGE_COUNT.toLocaleString()} pages.`,
      );
    }

    const pageTexts: string[] = [];
    const emptyPages: number[] = [];
    let extractedCharacterCount = 0;

    for (
      let pageNumber = 1;
      pageNumber <=
      pdfDocument.numPages;
      pageNumber += 1
    ) {
      const page =
        await pdfDocument.getPage(
          pageNumber,
        );

      const rawPageText =
        await extractPageText(page);

      const normalizedPageText =
        normalizeExtractedText(
          rawPageText,
          preserveLineBreaks,
        );

      if (!normalizedPageText) {
        emptyPages.push(
          pageNumber,
        );
      } else {
        extractedCharacterCount +=
          normalizedPageText.length;

        if (
          extractedCharacterCount >
          WORD_COUNTER_MAX_TEXT_LENGTH
        ) {
          throw createPdfTextExtractionError(
            "FILE_TOO_LARGE",
            "The PDF contains too much selectable text to process safely.",
            `The extracted-text limit is ${WORD_COUNTER_MAX_TEXT_LENGTH.toLocaleString()} characters.`,
          );
        }

        pageTexts.push(
          normalizedPageText,
        );
      }

      page.cleanup();

      const completedProgress =
        20 +
        Math.round(
          (pageNumber /
            pdfDocument.numPages) *
            75,
        );

      onProgress?.(
        "extracting",
        Math.min(
          completedProgress,
          95,
        ),
      );
    }

    const extractedText =
      pageTexts
        .join("\n\n")
        .trim();

    if (
      extractedText.length >
      WORD_COUNTER_MAX_TEXT_LENGTH
    ) {
      throw createPdfTextExtractionError(
        "FILE_TOO_LARGE",
        "The PDF contains too much selectable text to process safely.",
        `The extracted-text limit is ${WORD_COUNTER_MAX_TEXT_LENGTH.toLocaleString()} characters.`,
      );
    }

    if (!extractedText) {
      throw createPdfTextExtractionError(
        "NO_TEXT_FOUND",
        "No selectable text was found in this PDF.",
        "The PDF may contain scanned pages or images. Image-only PDFs require OCR.",
      );
    }

    const warnings: string[] = [];

    if (
      emptyPages.length > 0
    ) {
      warnings.push(
        `${emptyPages.length.toLocaleString()} PDF page${
          emptyPages.length === 1
            ? ""
            : "s"
        } contained no selectable text.`,
      );
    }

    if (
      emptyPages.length > 0
    ) {
      warnings.push(
        "Some pages may contain scanned images that require OCR.",
      );
    }

    const metadata =
      createFileMetadata(
        file,
        detectedType,
      );

    onProgress?.(
      "success",
      100,
    );

    return {
      text: extractedText,

      metadata,

      extractedCharacterCount:
        Array.from(
          extractedText,
        ).length,

      extractedAt:
        new Date().toISOString(),

      warnings,
    };
  } catch (error) {
    if (
      error instanceof
      PdfTextExtractionError
    ) {
      throw error;
    }

    if (
      isPasswordProtectedError(
        error,
      )
    ) {
      throw createPdfTextExtractionError(
        "PASSWORD_PROTECTED",
        "This PDF is password protected.",
        "Remove the password protection or choose an unlocked PDF.",
      );
    }

    if (
      isInvalidPdfError(error)
    ) {
      throw createPdfTextExtractionError(
        "EXTRACTION_FAILED",
        "The selected PDF is invalid or corrupted.",
        "Choose a valid PDF document and try again.",
      );
    }

    throw createPdfTextExtractionError(
      "EXTRACTION_FAILED",
      "Text could not be extracted from this PDF.",
      "The PDF may be corrupted, unsupported, scanned, or contain an unusual internal structure.",
    );
  } finally {
    try {
      await pdfDocument?.destroy();
    } catch {
      /*
       * Cleanup failure should not replace the extraction result.
       */
    }
  }
}

export function isPdfTextExtractionError(
  error: unknown,
): error is PdfTextExtractionError {
  return (
    error instanceof
    PdfTextExtractionError
  );
}

export function getPdfTextExtractionError(
  error: unknown,
): PdfTextExtractionError {
  if (
    error instanceof
    PdfTextExtractionError
  ) {
    return error;
  }

  return createPdfTextExtractionError(
    "EXTRACTION_FAILED",
    "Text could not be extracted from this PDF.",
    "An unexpected PDF extraction error occurred.",
  );
}
