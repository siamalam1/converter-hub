import {
  createFileMetadata,
  validateFile,
} from "@/lib/file-extractors/detect-file-type";

import type {
  DetectedFileType,
  FileExtractionError,
  FileExtractionErrorCode,
  FileExtractionOptions,
  FileExtractionResult,
} from "@/lib/file-extractors/file-extractor-types";

export class PlainTextExtractionError extends Error {
  readonly code: FileExtractionErrorCode;
  readonly details?: string;

  constructor(error: FileExtractionError) {
    super(error.message);

    this.name = "PlainTextExtractionError";
    this.code = error.code;
    this.details = error.details;
  }
}

function createPlainTextExtractionError(
  code: FileExtractionErrorCode,
  message: string,
  details?: string,
): PlainTextExtractionError {
  return new PlainTextExtractionError({
    code,
    message,
    details,
  });
}

function removeByteOrderMark(
  value: string,
): string {
  return value.replace(
    /^\uFEFF/u,
    "",
  );
}

function normalizeLineEndings(
  value: string,
): string {
  return value.replace(
    /\r\n?/g,
    "\n",
  );
}

function decodeHtmlEntities(
  value: string,
): string {
  if (
    typeof document ===
    "undefined"
  ) {
    return value
      .replace(/&nbsp;/gi, " ")
      .replace(/&amp;/gi, "&")
      .replace(/&lt;/gi, "<")
      .replace(/&gt;/gi, ">")
      .replace(/&quot;/gi, '"')
      .replace(/&#39;/gi, "'");
  }

  const textarea =
    document.createElement(
      "textarea",
    );

  textarea.innerHTML = value;

  return textarea.value;
}

function extractVisibleHtmlText(
  html: string,
): string {
  if (
    typeof DOMParser !==
    "undefined"
  ) {
    const parser =
      new DOMParser();

    const parsedDocument =
      parser.parseFromString(
        html,
        "text/html",
      );

    parsedDocument
      .querySelectorAll(
        "script, style, noscript, template, svg",
      )
      .forEach((element) => {
        element.remove();
      });

    const text =
      parsedDocument.body
        .innerText ||
      parsedDocument.body
        .textContent ||
      "";

    return text;
  }

  return decodeHtmlEntities(
    html
      .replace(
        /<(script|style|noscript|template|svg)\b[^>]*>[\s\S]*?<\/\1>/gi,
        " ",
      )
      .replace(/<br\s*\/?>/gi, "\n")
      .replace(/<\/p>/gi, "\n")
      .replace(/<\/div>/gi, "\n")
      .replace(/<\/li>/gi, "\n")
      .replace(/<[^>]+>/g, " "),
  );
}

function normalizeWhitespace(
  value: string,
  preserveLineBreaks: boolean,
): string {
  const normalizedText =
    normalizeLineEndings(value);

  if (!preserveLineBreaks) {
    return normalizedText
      .replace(/\s+/gu, " ")
      .trim();
  }

  return normalizedText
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

function formatJsonText(
  value: string,
): {
  text: string;
  warning?: string;
} {
  try {
    const parsedValue =
      JSON.parse(value);

    return {
      text: JSON.stringify(
        parsedValue,
        null,
        2,
      ),
    };
  } catch {
    return {
      text: value,
      warning:
        "The JSON file could not be formatted, so its original text was used.",
    };
  }
}

function processPlainTextContent(
  rawText: string,
  detectedType: DetectedFileType,
  preserveLineBreaks: boolean,
): {
  text: string;
  warnings: string[];
} {
  const warnings: string[] = [];

  let processedText =
    removeByteOrderMark(rawText);

  switch (detectedType.extension) {
    case "html":
    case "htm":
      processedText =
        extractVisibleHtmlText(
          processedText,
        );
      break;

    case "json": {
      const jsonResult =
        formatJsonText(
          processedText,
        );

      processedText =
        jsonResult.text;

      if (jsonResult.warning) {
        warnings.push(
          jsonResult.warning,
        );
      }

      break;
    }

    case "xml":
      /*
       * XML is preserved as source text because tag names,
       * attributes, and values may all be meaningful for counting.
       */
      break;

    case "txt":
    case "md":
    case "csv":
    case "css":
    case "js":
    case "jsx":
    case "ts":
    case "tsx":
      break;

    default:
      throw createPlainTextExtractionError(
        "UNSUPPORTED_FILE_TYPE",
        "This plain-text format is not supported.",
        `Unsupported extension: .${detectedType.extension}`,
      );
  }

  return {
    text: normalizeWhitespace(
      processedText,
      preserveLineBreaks,
    ),

    warnings,
  };
}

async function readFileAsText(
  file: File,
): Promise<string> {
  try {
    return await file.text();
  } catch {
    throw createPlainTextExtractionError(
      "READ_FAILED",
      "The selected text file could not be read.",
      "The browser was unable to decode the file as text.",
    );
  }
}

export async function extractPlainText(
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

  const supportedCategories =
    new Set([
      "plain-text",
      "spreadsheet",
    ]);

  const isCsvFallback =
    detectedType.extension ===
    "csv";

  if (
    !supportedCategories.has(
      detectedType.category,
    ) &&
    !isCsvFallback
  ) {
    throw createPlainTextExtractionError(
      "UNSUPPORTED_FILE_TYPE",
      "This file cannot be processed by the plain-text extractor.",
      `Detected category: ${detectedType.category}`,
    );
  }

  onProgress?.(
    "reading",
    20,
  );

  const rawText =
    await readFileAsText(file);

  onProgress?.(
    "extracting",
    60,
  );

  const {
    text,
    warnings,
  } = processPlainTextContent(
    rawText,
    detectedType,
    preserveLineBreaks,
  );

  if (!text.trim()) {
    throw createPlainTextExtractionError(
      "NO_TEXT_FOUND",
      "No readable text was found in this file.",
      "The file may be empty, binary, corrupted, or contain only markup without visible text.",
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
    text,

    metadata,

    extractedCharacterCount:
      Array.from(text).length,

    extractedAt:
      new Date().toISOString(),

    warnings,
  };
}

export function isPlainTextExtractionError(
  error: unknown,
): error is PlainTextExtractionError {
  return (
    error instanceof
    PlainTextExtractionError
  );
}

export function getPlainTextExtractionError(
  error: unknown,
): PlainTextExtractionError {
  if (
    error instanceof
    PlainTextExtractionError
  ) {
    return error;
  }

  return createPlainTextExtractionError(
    "EXTRACTION_FAILED",
    "The file text could not be extracted.",
    "An unexpected plain-text extraction error occurred.",
  );
}