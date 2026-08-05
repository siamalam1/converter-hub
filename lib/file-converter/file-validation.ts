import {
  getFileConverterFormat,
  isCatalogFormat,
} from "@/data/file-converter-catalog";

const SAFE_FILENAME_PATTERN =
  /^[\p{L}\p{N} ._()[\]-]+$/u;

export type ConversionRequest = {
  category: string;
  inputFormat: string;
  outputFormat: string;
  filename: string;
  fileSize: number;
};

export class ConversionValidationError extends Error {}

function requireShortString(
  value: unknown,
  fieldName: string,
  maxLength: number,
): string {
  if (
    typeof value !== "string" ||
    value.length < 1 ||
    value.length > maxLength
  ) {
    throw new ConversionValidationError(
      `${fieldName} is invalid.`,
    );
  }

  return value;
}

function getFilenameExtension(
  filename: string,
): string {
  const normalizedFilename =
    filename.toLowerCase();

  /*
   * Compound archive extensions must be checked before the final suffix.
   * For example, "backup.tar.gz" is a TAR.GZ input rather than only GZ.
   */
  const compoundExtensions = [
    "tar.bz2",
    "tar.lzo",
    "tar.7z",
    "tar.bz",
    "tar.gz",
    "tar.xz",
    "tar.z",
  ];

  return (
    compoundExtensions.find(
      (extension) =>
        normalizedFilename.endsWith(
          `.${extension}`,
        ),
    ) ??
    normalizedFilename
      .split(".")
      .at(-1) ??
    ""
  );
}

export function parseConversionRequest(
  rawValue: unknown,
): ConversionRequest {
  if (
    !rawValue ||
    typeof rawValue !== "object" ||
    Array.isArray(rawValue)
  ) {
    throw new ConversionValidationError(
      "The conversion request is invalid.",
    );
  }

  const value =
    rawValue as Record<string, unknown>;

  const category = requireShortString(
    value.category,
    "Category",
    30,
  ).toLowerCase();
  const inputFormat = requireShortString(
    value.inputFormat,
    "Input format",
    20,
  ).toLowerCase();
  const outputFormat = requireShortString(
    value.outputFormat,
    "Output format",
    20,
  ).toLowerCase();
  const filename = requireShortString(
    value.filename,
    "Filename",
    180,
  ).normalize("NFC");
  const fileSize = value.fileSize;

  if (
    !getFileConverterFormat(
      category,
      inputFormat,
    )
  ) {
    throw new ConversionValidationError(
      "The selected input format is not available.",
    );
  }

  if (
    inputFormat === outputFormat ||
    !isCatalogFormat(outputFormat)
  ) {
    throw new ConversionValidationError(
      "The selected output format is not available.",
    );
  }

  if (
    filename.includes("/") ||
    filename.includes("\\") ||
    filename.includes("\0") ||
    !SAFE_FILENAME_PATTERN.test(filename)
  ) {
    throw new ConversionValidationError(
      "The filename contains unsupported characters.",
    );
  }

  if (
    getFilenameExtension(filename) !==
    inputFormat
  ) {
    throw new ConversionValidationError(
      `Choose a .${inputFormat} file for this converter.`,
    );
  }

  if (
    typeof fileSize !== "number" ||
    !Number.isSafeInteger(fileSize) ||
    fileSize < 1
  ) {
    throw new ConversionValidationError(
      "The file must not be empty.",
    );
  }

  return {
    category,
    inputFormat,
    outputFormat,
    filename,
    fileSize,
  };
}
