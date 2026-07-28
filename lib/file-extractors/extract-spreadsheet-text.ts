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

type SpreadsheetCellValue =
  | string
  | number
  | boolean
  | Date
  | null
  | undefined;

type SpreadsheetSheet = Record<
  string,
  unknown
>;

type SpreadsheetWorkbook = {
  SheetNames: string[];

  Sheets: Record<
    string,
    SpreadsheetSheet
  >;

  Workbook?: {
    Sheets?: Array<{
      Hidden?: number;
      name?: string;
    }>;
  };
};

type SpreadsheetUtils = {
  sheet_to_json: (
    sheet: SpreadsheetSheet,
    options: {
      header: 1;
      raw: boolean;
      defval: string;
      blankrows: boolean;
    },
  ) => SpreadsheetCellValue[][];
};

type SpreadsheetModule = {
  read: (
    data: ArrayBuffer,
    options: {
      type: "array";
      cellDates: boolean;
      cellText: boolean;
      dense: boolean;
    },
  ) => SpreadsheetWorkbook;

  utils: SpreadsheetUtils;
};

export class SpreadsheetTextExtractionError extends Error {
  readonly code: FileExtractionErrorCode;
  readonly details?: string;

  constructor(
    error: FileExtractionError,
  ) {
    super(error.message);

    this.name =
      "SpreadsheetTextExtractionError";

    this.code = error.code;
    this.details = error.details;
  }
}

function createSpreadsheetTextExtractionError(
  code: FileExtractionErrorCode,
  message: string,
  details?: string,
): SpreadsheetTextExtractionError {
  return new SpreadsheetTextExtractionError({
    code,
    message,
    details,
  });
}

function normalizeLineEndings(
  value: string,
): string {
  return value.replace(
    /\r\n?/g,
    "\n",
  );
}

function normalizeExtractedText(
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

function formatCellValue(
  value: SpreadsheetCellValue,
): string {
  if (
    value === null ||
    value === undefined
  ) {
    return "";
  }

  if (value instanceof Date) {
    if (
      Number.isNaN(
        value.getTime(),
      )
    ) {
      return "";
    }

    return value.toISOString();
  }

  if (
    typeof value === "boolean"
  ) {
    return value ? "TRUE" : "FALSE";
  }

  if (
    typeof value === "number"
  ) {
    return Number.isFinite(value)
      ? String(value)
      : "";
  }

  return String(value).trim();
}

function convertRowsToText(
  rows: SpreadsheetCellValue[][],
): string {
  return rows
    .map((row) =>
      row
        .map(formatCellValue)
        .filter(
          (cellValue) =>
            cellValue.length > 0,
        )
        .join("\t"),
    )
    .filter(
      (rowText) =>
        rowText.trim().length > 0,
    )
    .join("\n");
}

function getHiddenSheetNames(
  workbook: SpreadsheetWorkbook,
): string[] {
  const sheetMetadata =
    workbook.Workbook?.Sheets ?? [];

  return sheetMetadata
    .filter(
      (sheet) =>
        typeof sheet.Hidden ===
          "number" &&
        sheet.Hidden > 0,
    )
    .map(
      (sheet, index) =>
        sheet.name ??
        workbook.SheetNames[index] ??
        `Sheet ${index + 1}`,
    );
}

function isEncryptedSpreadsheetError(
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

function isInvalidSpreadsheetError(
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
    /zip|archive|workbook|worksheet|format/iu.test(
      errorName,
    ) ||
    /invalid|corrupt|unsupported|workbook|worksheet|zip|archive/iu.test(
      errorMessage,
    )
  );
}

async function readSpreadsheetAsArrayBuffer(
  file: File,
): Promise<ArrayBuffer> {
  try {
    return await file.arrayBuffer();
  } catch {
    throw createSpreadsheetTextExtractionError(
      "READ_FAILED",
      "The selected spreadsheet could not be read.",
      "The browser was unable to load the spreadsheet into memory.",
    );
  }
}

async function loadSpreadsheetLibrary(): Promise<SpreadsheetModule> {
  try {
    const spreadsheetModule =
      await import("xlsx");

    const possibleModule =
      spreadsheetModule as unknown as {
        default?: SpreadsheetModule;
        read?: SpreadsheetModule["read"];
        utils?: SpreadsheetUtils;
      };

    if (
      typeof possibleModule.read ===
        "function" &&
      possibleModule.utils
    ) {
      return {
        read: possibleModule.read,
        utils: possibleModule.utils,
      };
    }

    if (
      possibleModule.default &&
      typeof possibleModule.default
        .read === "function" &&
      possibleModule.default.utils
    ) {
      return possibleModule.default;
    }

    throw new Error(
      "SheetJS read API is unavailable.",
    );
  } catch {
    throw createSpreadsheetTextExtractionError(
      "EXTRACTION_FAILED",
      "The spreadsheet processing library could not be loaded.",
      "Confirm that the xlsx package is installed and restart the development server.",
    );
  }
}

export async function extractSpreadsheetText(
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

  const supportedExtensions =
    new Set([
      "xlsx",
      "xls",
      "csv",
    ]);

  if (
    detectedType.category !==
      "spreadsheet" ||
    !supportedExtensions.has(
      detectedType.extension,
    )
  ) {
    throw createSpreadsheetTextExtractionError(
      "UNSUPPORTED_FILE_TYPE",
      "This file cannot be processed by the spreadsheet extractor.",
      `Detected category: ${detectedType.category}`,
    );
  }

  onProgress?.(
    "reading",
    15,
  );

  const arrayBuffer =
    await readSpreadsheetAsArrayBuffer(
      file,
    );

  onProgress?.(
    "extracting",
    35,
  );

  try {
    const spreadsheet =
      await loadSpreadsheetLibrary();

    const workbook =
      spreadsheet.read(
        arrayBuffer,
        {
          type: "array",
          cellDates: true,
          cellText: true,
          dense: false,
        },
      );

    if (
      !Array.isArray(
        workbook.SheetNames,
      ) ||
      workbook.SheetNames.length === 0
    ) {
      throw createSpreadsheetTextExtractionError(
        "NO_TEXT_FOUND",
        "No worksheets were found in this spreadsheet.",
        "The spreadsheet may be empty, corrupted, or unsupported.",
      );
    }

    const sheetTexts: string[] = [];
    const emptySheetNames: string[] = [];

    for (
      let sheetIndex = 0;
      sheetIndex <
      workbook.SheetNames.length;
      sheetIndex += 1
    ) {
      const sheetName =
        workbook.SheetNames[
          sheetIndex
        ];

      const sheet =
        workbook.Sheets[
          sheetName
        ];

      if (!sheet) {
        emptySheetNames.push(
          sheetName,
        );

        continue;
      }

      const rows =
        spreadsheet.utils.sheet_to_json(
          sheet,
          {
            header: 1,
            raw: false,
            defval: "",
            blankrows: false,
          },
        );

      const sheetText =
        convertRowsToText(rows);

      if (!sheetText) {
        emptySheetNames.push(
          sheetName,
        );
      } else {
        sheetTexts.push(
          `[Sheet: ${sheetName}]\n${sheetText}`,
        );
      }

      const completedProgress =
        35 +
        Math.round(
          ((sheetIndex + 1) /
            workbook
              .SheetNames.length) *
            60,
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
      normalizeExtractedText(
        sheetTexts.join("\n\n"),
        preserveLineBreaks,
      );

    if (!extractedText) {
      throw createSpreadsheetTextExtractionError(
        "NO_TEXT_FOUND",
        "No readable cell content was found in this spreadsheet.",
        "The workbook may contain only empty cells, images, charts, formulas without displayed values, or unsupported content.",
      );
    }

    const warnings: string[] = [];

    if (
      emptySheetNames.length > 0
    ) {
      warnings.push(
        `${emptySheetNames.length.toLocaleString()} worksheet${
          emptySheetNames.length === 1
            ? ""
            : "s"
        } contained no readable cell content.`,
      );
    }

    const hiddenSheetNames =
      getHiddenSheetNames(
        workbook,
      );

    if (
      hiddenSheetNames.length > 0
    ) {
      warnings.push(
        `${hiddenSheetNames.length.toLocaleString()} hidden worksheet${
          hiddenSheetNames.length === 1
            ? ""
            : "s"
        } were included in the extracted text.`,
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
      SpreadsheetTextExtractionError
    ) {
      throw error;
    }

    if (
      isEncryptedSpreadsheetError(
        error,
      )
    ) {
      throw createSpreadsheetTextExtractionError(
        "PASSWORD_PROTECTED",
        "This spreadsheet is password protected or encrypted.",
        "Remove the spreadsheet protection and try again.",
      );
    }

    if (
      isInvalidSpreadsheetError(
        error,
      )
    ) {
      throw createSpreadsheetTextExtractionError(
        "EXTRACTION_FAILED",
        "The selected spreadsheet is invalid or corrupted.",
        "Choose a valid XLSX, XLS, or CSV file and try again.",
      );
    }

    throw createSpreadsheetTextExtractionError(
      "EXTRACTION_FAILED",
      "Text could not be extracted from this spreadsheet.",
      "The spreadsheet may be corrupted, encrypted, unsupported, or contain an unusual internal structure.",
    );
  }
}

export function isSpreadsheetTextExtractionError(
  error: unknown,
): error is SpreadsheetTextExtractionError {
  return (
    error instanceof
    SpreadsheetTextExtractionError
  );
}

export function getSpreadsheetTextExtractionError(
  error: unknown,
): SpreadsheetTextExtractionError {
  if (
    error instanceof
    SpreadsheetTextExtractionError
  ) {
    return error;
  }

  return createSpreadsheetTextExtractionError(
    "EXTRACTION_FAILED",
    "Text could not be extracted from this spreadsheet.",
    "An unexpected spreadsheet extraction error occurred.",
  );
}