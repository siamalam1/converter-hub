import {
  detectFileType,
  getFileDetectionError,
  validateFile,
} from "@/lib/file-extractors/detect-file-type";

import {
  extractDocxText,
  getDocxTextExtractionError,
  isDocxTextExtractionError,
} from "@/lib/file-extractors/extract-docx-text";

import {
  extractImageText,
  getImageTextExtractionError,
  isImageTextExtractionError,
} from "@/lib/file-extractors/extract-image-text";

import {
  extractPdfText,
  getPdfTextExtractionError,
  isPdfTextExtractionError,
} from "@/lib/file-extractors/extract-pdf-text";

import {
  extractPlainText,
  getPlainTextExtractionError,
  isPlainTextExtractionError,
} from "@/lib/file-extractors/extract-plain-text";

import {
  extractSpreadsheetText,
  getSpreadsheetTextExtractionError,
  isSpreadsheetTextExtractionError,
} from "@/lib/file-extractors/extract-spreadsheet-text";

import type {
  DetectedFileType,
  FileExtractionError,
  FileExtractionOptions,
  FileExtractionResult,
} from "@/lib/file-extractors/file-extractor-types";
import { WORD_COUNTER_MAX_TEXT_LENGTH } from "@/lib/text/word-counter-constants";

export class FileTextExtractionError extends Error {
  readonly code: FileExtractionError["code"];
  readonly details?: string;

  constructor(error: FileExtractionError) {
    super(error.message);

    this.name = "FileTextExtractionError";
    this.code = error.code;
    this.details = error.details;
  }
}

function createFileTextExtractionError(
  error: FileExtractionError,
): FileTextExtractionError {
  return new FileTextExtractionError({
    code: error.code,
    message: error.message,
    details: error.details,
  });
}

function resolveExtractionError(
  error: unknown,
): FileTextExtractionError {
  if (
    error instanceof
    FileTextExtractionError
  ) {
    return error;
  }

  if (
    isPlainTextExtractionError(
      error,
    )
  ) {
    return createFileTextExtractionError(
      getPlainTextExtractionError(
        error,
      ),
    );
  }

  if (
    isPdfTextExtractionError(error)
  ) {
    return createFileTextExtractionError(
      getPdfTextExtractionError(
        error,
      ),
    );
  }

  if (
    isDocxTextExtractionError(
      error,
    )
  ) {
    return createFileTextExtractionError(
      getDocxTextExtractionError(
        error,
      ),
    );
  }

  if (
    isSpreadsheetTextExtractionError(
      error,
    )
  ) {
    return createFileTextExtractionError(
      getSpreadsheetTextExtractionError(
        error,
      ),
    );
  }

  if (
    isImageTextExtractionError(
      error,
    )
  ) {
    return createFileTextExtractionError(
      getImageTextExtractionError(
        error,
      ),
    );
  }

  const detectionError =
    getFileDetectionError(error);

  return createFileTextExtractionError({
    code: detectionError.code,
    message:
      detectionError.message,
    details:
      detectionError.details,
  });
}

function getUnsupportedFileError(
  detectedType: DetectedFileType,
): FileTextExtractionError {
  return createFileTextExtractionError({
    code: "UNSUPPORTED_FILE_TYPE",
    message:
      "This file type is not supported.",
    details: `Detected extension: .${detectedType.extension}. Detected category: ${detectedType.category}.`,
  });
}

async function dispatchFileExtraction(
  file: File,
  detectedType: DetectedFileType,
  options: FileExtractionOptions,
): Promise<FileExtractionResult> {
  switch (
    detectedType.category
  ) {
    case "plain-text":
      return extractPlainText(
        file,
        options,
      );

    case "pdf":
      return extractPdfText(
        file,
        options,
      );

    case "document":
      if (
        detectedType.extension ===
        "docx"
      ) {
        return extractDocxText(
          file,
          options,
        );
      }

      throw getUnsupportedFileError(
        detectedType,
      );

    case "spreadsheet":
      return extractSpreadsheetText(
        file,
        options,
      );

    case "image":
      return extractImageText(
        file,
        options,
      );

    default:
      throw getUnsupportedFileError(
        detectedType,
      );
  }
}

export async function extractFileText(
  file: File,
  options: FileExtractionOptions = {},
): Promise<FileExtractionResult> {
  try {
    const detectedType =
      validateFile(file);

    const result = await dispatchFileExtraction(
      file,
      detectedType,
      options,
    );

    if (
      result.text.length >
      WORD_COUNTER_MAX_TEXT_LENGTH
    ) {
      throw createFileTextExtractionError({
        code: "FILE_TOO_LARGE",
        message:
          "The extracted text is too large to analyse safely.",
        details: `The text limit is ${WORD_COUNTER_MAX_TEXT_LENGTH.toLocaleString()} characters.`,
      });
    }

    return result;
  } catch (error) {
    throw resolveExtractionError(
      error,
    );
  }
}

export function canExtractFileText(
  file: File,
): boolean {
  try {
    const detectedType =
      detectFileType(file);

    return (
      detectedType.category ===
        "plain-text" ||
      detectedType.category ===
        "pdf" ||
      detectedType.category ===
        "spreadsheet" ||
      detectedType.category ===
        "image" ||
      (
        detectedType.category ===
          "document" &&
        detectedType.extension ===
          "docx"
      )
    );
  } catch {
    return false;
  }
}

export function isFileTextExtractionError(
  error: unknown,
): error is FileTextExtractionError {
  return (
    error instanceof
    FileTextExtractionError
  );
}

export function getFileTextExtractionError(
  error: unknown,
): FileTextExtractionError {
  return resolveExtractionError(
    error,
  );
}
