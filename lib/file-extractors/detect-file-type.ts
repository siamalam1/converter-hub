import {
  SUPPORTED_FILE_DEFINITIONS,
} from "@/lib/file-extractors/file-extractor-constants";

import type {
  DetectedFileType,
  FileExtractionError,
  FileExtractionErrorCode,
  FileMetadata,
  SupportedFileCategory,
  SupportedFileDefinition,
  SupportedFileExtension,
} from "@/lib/file-extractors/file-extractor-types";

export class FileDetectionError extends Error {
  readonly code: FileExtractionErrorCode;
  readonly details?: string;

  constructor(error: FileExtractionError) {
    super(error.message);

    this.name = "FileDetectionError";
    this.code = error.code;
    this.details = error.details;
  }
}

function createFileDetectionError(
  code: FileExtractionErrorCode,
  message: string,
  details?: string,
): FileDetectionError {
  return new FileDetectionError({
    code,
    message,
    details,
  });
}

function normalizeExtension(
  extension: string,
): string {
  return extension
    .trim()
    .toLocaleLowerCase()
    .replace(/^\./u, "");
}

function normalizeMimeType(
  mimeType: string,
): string {
  return mimeType
    .trim()
    .toLocaleLowerCase()
    .split(";")[0];
}

export function getFileExtension(
  fileName: string,
): string {
  if (
    typeof fileName !== "string" ||
    fileName.trim().length === 0
  ) {
    return "";
  }

  const normalizedName =
    fileName.trim();

  const lastDotIndex =
    normalizedName.lastIndexOf(".");

  if (
    lastDotIndex <= 0 ||
    lastDotIndex ===
      normalizedName.length - 1
  ) {
    return "";
  }

  return normalizeExtension(
    normalizedName.slice(
      lastDotIndex + 1,
    ),
  );
}

function isSupportedExtension(
  extension: string,
): extension is SupportedFileExtension {
  return SUPPORTED_FILE_DEFINITIONS.some(
    (definition) =>
      definition.extensions.includes(
        extension as SupportedFileExtension,
      ),
  );
}

function getDefinitionByExtension(
  extension: SupportedFileExtension,
): SupportedFileDefinition | null {
  /*
   * CSV appears in both plain-text and spreadsheet definitions.
   * It is intentionally classified as a spreadsheet.
   */
  if (extension === "csv") {
    return (
      SUPPORTED_FILE_DEFINITIONS.find(
        (definition) =>
          definition.category ===
            "spreadsheet" &&
          definition.extensions.includes(
            extension,
          ),
      ) ?? null
    );
  }

  return (
    SUPPORTED_FILE_DEFINITIONS.find(
      (definition) =>
        definition.extensions.includes(
          extension,
        ),
    ) ?? null
  );
}

function getDefinitionByMimeType(
  mimeType: string,
): SupportedFileDefinition | null {
  if (!mimeType) {
    return null;
  }

  /*
   * text/csv is classified as spreadsheet.
   */
  if (mimeType === "text/csv") {
    return (
      SUPPORTED_FILE_DEFINITIONS.find(
        (definition) =>
          definition.category ===
            "spreadsheet" &&
          definition.mimeTypes.includes(
            mimeType,
          ),
      ) ?? null
    );
  }

  return (
    SUPPORTED_FILE_DEFINITIONS.find(
      (definition) =>
        definition.mimeTypes.includes(
          mimeType,
        ),
    ) ?? null
  );
}

function getPreferredExtension(
  definition: SupportedFileDefinition,
  mimeType: string,
): SupportedFileExtension {
  if (
    definition.category === "image"
  ) {
    if (mimeType === "image/png") {
      return "png";
    }

    if (mimeType === "image/webp") {
      return "webp";
    }

    if (mimeType === "image/jpeg") {
      return "jpg";
    }
  }

  if (
    definition.category === "pdf"
  ) {
    return "pdf";
  }

  if (
    definition.category ===
    "document"
  ) {
    return "docx";
  }

  if (
    definition.category ===
    "spreadsheet"
  ) {
    if (
      mimeType ===
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
    ) {
      return "xlsx";
    }

    if (
      mimeType ===
      "application/vnd.ms-excel"
    ) {
      return "xls";
    }

    return "csv";
  }

  if (
    mimeType === "application/json"
  ) {
    return "json";
  }

  if (
    mimeType === "text/markdown"
  ) {
    return "md";
  }

  if (
    mimeType === "text/html"
  ) {
    return "html";
  }

  if (
    mimeType === "text/css"
  ) {
    return "css";
  }

  if (
    mimeType ===
      "application/xml" ||
    mimeType === "text/xml"
  ) {
    return "xml";
  }

  if (
    mimeType ===
      "application/javascript" ||
    mimeType ===
      "text/javascript"
  ) {
    return "js";
  }

  return definition.extensions[0];
}

export function detectFileType(
  file: File,
): DetectedFileType {
  if (!file) {
    throw createFileDetectionError(
      "NO_FILE",
      "No file was selected.",
      "Choose a supported document or image.",
    );
  }

  const extension =
    getFileExtension(file.name);

  const mimeType =
    normalizeMimeType(
      file.type || "",
    );

  const extensionDefinition =
    isSupportedExtension(extension)
      ? getDefinitionByExtension(
          extension,
        )
      : null;

  const mimeDefinition =
    getDefinitionByMimeType(
      mimeType,
    );

  const definition =
    extensionDefinition ??
    mimeDefinition;

  if (!definition) {
    throw createFileDetectionError(
      "UNSUPPORTED_FILE_TYPE",
      "This file type is not supported.",
      extension
        ? `The .${extension} file format is not supported.`
        : "The selected file has no supported extension or MIME type.",
    );
  }

  const detectedExtension =
    extensionDefinition &&
    isSupportedExtension(extension)
      ? extension
      : getPreferredExtension(
          definition,
          mimeType,
        );

  return {
    category:
      definition.category,
    extension:
      detectedExtension,
    mimeType:
      mimeType ||
      definition.mimeTypes[0] ||
      "application/octet-stream",
  };
}

export function getFileDefinition(
  category: SupportedFileCategory,
): SupportedFileDefinition {
  const definition =
    SUPPORTED_FILE_DEFINITIONS.find(
      (item) =>
        item.category === category,
    );

  if (!definition) {
    throw createFileDetectionError(
      "UNSUPPORTED_FILE_TYPE",
      "This file category is not supported.",
      `Unsupported category: ${category}`,
    );
  }

  return definition;
}

export function validateFileSize(
  file: File,
  detectedType: DetectedFileType,
): void {
  if (file.size <= 0) {
    throw createFileDetectionError(
      "EMPTY_FILE",
      "The selected file is empty.",
      "Choose a file that contains readable content.",
    );
  }

  const definition =
    getFileDefinition(
      detectedType.category,
    );

  if (
    file.size >
    definition.maximumSizeBytes
  ) {
    const maximumMegabytes =
      definition.maximumSizeBytes /
      (1024 * 1024);

    throw createFileDetectionError(
      "FILE_TOO_LARGE",
      "The selected file is too large.",
      `${definition.category} files must be ${maximumMegabytes.toLocaleString()} MB or smaller.`,
    );
  }
}

export function validateFile(
  file: File,
): DetectedFileType {
  const detectedType =
    detectFileType(file);

  validateFileSize(
    file,
    detectedType,
  );

  return detectedType;
}

export function createFileMetadata(
  file: File,
  detectedType?: DetectedFileType,
): FileMetadata {
  const resolvedType =
    detectedType ??
    validateFile(file);

  return {
    name: file.name,
    size: file.size,
    mimeType:
      resolvedType.mimeType,
    extension:
      resolvedType.extension,
    category:
      resolvedType.category,
    lastModified:
      file.lastModified,
  };
}

export function formatFileSize(
  bytes: number,
): string {
  if (
    !Number.isFinite(bytes) ||
    bytes <= 0
  ) {
    return "0 B";
  }

  const units = [
    "B",
    "KB",
    "MB",
    "GB",
  ];

  const unitIndex = Math.min(
    Math.floor(
      Math.log(bytes) /
        Math.log(1024),
    ),
    units.length - 1,
  );

  const value =
    bytes /
    1024 ** unitIndex;

  const maximumFractionDigits =
    unitIndex === 0 ? 0 : 2;

  return `${value.toLocaleString(
    undefined,
    {
      maximumFractionDigits,
    },
  )} ${units[unitIndex]}`;
}

export function isFileDetectionError(
  error: unknown,
): error is FileDetectionError {
  return (
    error instanceof
    FileDetectionError
  );
}

export function getFileDetectionError(
  error: unknown,
): FileDetectionError {
  if (
    error instanceof
    FileDetectionError
  ) {
    return error;
  }

  return createFileDetectionError(
    "EXTRACTION_FAILED",
    "The selected file could not be validated.",
    "An unexpected file-detection error occurred.",
  );
}