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

type MammothMessage = {
  type?: string;
  message?: string;
};

type MammothRawTextResult = {
  value: string;
  messages: MammothMessage[];
};

type MammothModule = {
  extractRawText: (
    input: {
      arrayBuffer: ArrayBuffer;
    },
  ) => Promise<MammothRawTextResult>;
};

export class DocxTextExtractionError extends Error {
  readonly code: FileExtractionErrorCode;
  readonly details?: string;

  constructor(error: FileExtractionError) {
    super(error.message);

    this.name = "DocxTextExtractionError";
    this.code = error.code;
    this.details = error.details;
  }
}

function createDocxTextExtractionError(
  code: FileExtractionErrorCode,
  message: string,
  details?: string,
): DocxTextExtractionError {
  return new DocxTextExtractionError({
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
        .trimEnd(),
    )
    .join("\n")
    .replace(/\n{3,}/gu, "\n\n")
    .trim();
}

function convertMammothMessagesToWarnings(
  messages: MammothMessage[],
): string[] {
  return messages
    .map((message) => {
      const text =
        typeof message.message ===
        "string"
          ? message.message.trim()
          : "";

      if (!text) {
        return "";
      }

      const type =
        typeof message.type === "string"
          ? message.type.trim()
          : "";

      return type
        ? `${type}: ${text}`
        : text;
    })
    .filter(
      (message): message is string =>
        message.length > 0,
    );
}

function isEncryptedDocumentError(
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
    /password|encrypted|encryption/iu.test(
      errorName,
    ) ||
    /password|encrypted|encryption/iu.test(
      errorMessage,
    )
  );
}

function isInvalidZipError(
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
    /zip|archive|central directory/iu.test(
      errorName,
    ) ||
    /zip|archive|central directory/iu.test(
      errorMessage,
    )
  );
}

async function readDocxAsArrayBuffer(
  file: File,
): Promise<ArrayBuffer> {
  try {
    return await file.arrayBuffer();
  } catch {
    throw createDocxTextExtractionError(
      "READ_FAILED",
      "The selected DOCX file could not be read.",
      "The browser was unable to load the document into memory.",
    );
  }
}

async function loadMammoth(): Promise<MammothModule> {
  try {
    const mammothModule =
      await import("mammoth");

    const moduleWithDefault =
      mammothModule as unknown as {
        default?: MammothModule;
        extractRawText?: MammothModule["extractRawText"];
      };

    if (
      typeof moduleWithDefault
        .extractRawText === "function"
    ) {
      return {
        extractRawText:
          moduleWithDefault.extractRawText,
      };
    }

    if (
      moduleWithDefault.default &&
      typeof moduleWithDefault.default
        .extractRawText === "function"
    ) {
      return moduleWithDefault.default;
    }

    throw new Error(
      "Mammoth extractRawText API is unavailable.",
    );
  } catch {
    throw createDocxTextExtractionError(
      "EXTRACTION_FAILED",
      "The DOCX processing library could not be loaded.",
      "Confirm that mammoth is installed and restart the development server.",
    );
  }
}

export async function extractDocxText(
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
    detectedType.category !==
      "document" ||
    detectedType.extension !== "docx"
  ) {
    throw createDocxTextExtractionError(
      "UNSUPPORTED_FILE_TYPE",
      "This file cannot be processed by the DOCX extractor.",
      `Detected category: ${detectedType.category}`,
    );
  }

  onProgress?.(
    "reading",
    20,
  );

  const arrayBuffer =
    await readDocxAsArrayBuffer(file);

  onProgress?.(
    "extracting",
    50,
  );

  try {
    const mammoth =
      await loadMammoth();

    const extractionResult =
      await mammoth.extractRawText({
        arrayBuffer,
      });

    onProgress?.(
      "extracting",
      85,
    );

    const extractedText =
      normalizeExtractedText(
        extractionResult.value,
        preserveLineBreaks,
      );

    if (!extractedText) {
      throw createDocxTextExtractionError(
        "NO_TEXT_FOUND",
        "No readable text was found in this DOCX document.",
        "The document may be empty, corrupted, encrypted, or contain only unsupported embedded content.",
      );
    }

    const warnings =
      convertMammothMessagesToWarnings(
        extractionResult.messages ?? [],
      );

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
      DocxTextExtractionError
    ) {
      throw error;
    }

    if (
      isEncryptedDocumentError(
        error,
      )
    ) {
      throw createDocxTextExtractionError(
        "PASSWORD_PROTECTED",
        "This DOCX document is password protected or encrypted.",
        "Remove the document protection and try again.",
      );
    }

    if (
      isInvalidZipError(error)
    ) {
      throw createDocxTextExtractionError(
        "EXTRACTION_FAILED",
        "The selected DOCX document is invalid or corrupted.",
        "A DOCX file is a structured document archive. This file could not be opened as a valid DOCX document.",
      );
    }

    throw createDocxTextExtractionError(
      "EXTRACTION_FAILED",
      "Text could not be extracted from this DOCX document.",
      "The document may be corrupted, encrypted, unsupported, or contain an unusual internal structure.",
    );
  }
}

export function isDocxTextExtractionError(
  error: unknown,
): error is DocxTextExtractionError {
  return (
    error instanceof
    DocxTextExtractionError
  );
}

export function getDocxTextExtractionError(
  error: unknown,
): DocxTextExtractionError {
  if (
    error instanceof
    DocxTextExtractionError
  ) {
    return error;
  }

  return createDocxTextExtractionError(
    "EXTRACTION_FAILED",
    "Text could not be extracted from this DOCX document.",
    "An unexpected DOCX extraction error occurred.",
  );
}