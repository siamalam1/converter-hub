"use client";

import {
  createFileMetadata,
  formatFileSize,
  getFileDetectionError,
  validateFile,
} from "@/lib/file-extractors/detect-file-type";

import {
  FILE_EXTRACTION_MESSAGES,
} from "@/lib/file-extractors/file-extractor-constants";

import type {
  FileExtractionError,
  FileExtractionResult,
  FileExtractionStatus,
  FileMetadata,
} from "@/lib/file-extractors/file-extractor-types";

type DuplicateLinesUploadedFileCardProps = {
  file: File;

  status: FileExtractionStatus;

  progress?: number;

  result?: FileExtractionResult | null;

  error?: FileExtractionError | null;

  onRemove: () => void;

  disabled?: boolean;
};

function normalizeProgress(
  progress: number,
): number {
  if (!Number.isFinite(progress)) {
    return 0;
  }

  return Math.min(
    100,
    Math.max(
      0,
      Math.round(progress),
    ),
  );
}

function isProcessingStatus(
  status: FileExtractionStatus,
): boolean {
  return (
    status === "validating" ||
    status === "reading" ||
    status === "extracting" ||
    status === "ocr"
  );
}

function getStatusLabel(
  status: FileExtractionStatus,
): string {
  switch (status) {
    case "validating":
      return FILE_EXTRACTION_MESSAGES.validating;

    case "reading":
      return FILE_EXTRACTION_MESSAGES.reading;

    case "extracting":
      return FILE_EXTRACTION_MESSAGES.extracting;

    case "ocr":
      return FILE_EXTRACTION_MESSAGES.ocr;

    case "success":
      return FILE_EXTRACTION_MESSAGES.success;

    case "error":
      return FILE_EXTRACTION_MESSAGES.failed;

    case "idle":
    default:
      return "Ready to extract text.";
  }
}

function getStatusClasses(
  status: FileExtractionStatus,
): string {
  switch (status) {
    case "success":
      return "border-green-200 bg-green-50 text-green-800";

    case "error":
      return "border-red-200 bg-red-50 text-red-800";

    case "validating":
    case "reading":
    case "extracting":
    case "ocr":
      return "border-blue-200 bg-blue-50 text-blue-800";

    case "idle":
    default:
      return "border-gray-200 bg-gray-50 text-gray-700";
  }
}

function getFileMetadata(
  file: File,
  result?: FileExtractionResult | null,
): FileMetadata | null {
  if (result?.metadata) {
    return result.metadata;
  }

  try {
    const detectedType =
      validateFile(file);

    return createFileMetadata(
      file,
      detectedType,
    );
  } catch {
    return null;
  }
}

export default function DuplicateLinesUploadedFileCard({
  file,
  status,
  progress = 0,
  result = null,
  error = null,
  onRemove,
  disabled = false,
}: DuplicateLinesUploadedFileCardProps) {
  const metadata =
    getFileMetadata(
      file,
      result,
    );

  const normalizedProgress =
    normalizeProgress(progress);

  const isProcessing =
    isProcessingStatus(status);

  let metadataErrorMessage = "";

  if (!metadata) {
    try {
      validateFile(file);
    } catch (metadataError) {
      metadataErrorMessage =
        getFileDetectionError(
          metadataError,
        ).message;
    }
  }

  return (
    <section
      aria-labelledby="duplicate-lines-uploaded-file-heading"
      className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6"
    >
      <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex min-w-0 items-start gap-4">
          <span
            aria-hidden="true"
            className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-2xl"
          >
            {metadata?.category ===
            "image"
              ? "🖼️"
              : "📄"}
          </span>

          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-wide text-blue-600">
              Selected file
            </p>

            <h2
              id="duplicate-lines-uploaded-file-heading"
              className="mt-1 break-all text-base font-semibold text-gray-950"
            >
              {file.name}
            </h2>

            <div className="mt-2 flex flex-wrap gap-2 text-xs font-medium text-gray-600">
              <span className="rounded-full border border-gray-200 bg-gray-50 px-2.5 py-1">
                {formatFileSize(
                  file.size,
                )}
              </span>

              {metadata && (
                <>
                  <span className="rounded-full border border-gray-200 bg-gray-50 px-2.5 py-1 uppercase">
                    {
                      metadata.extension
                    }
                  </span>

                  <span className="rounded-full border border-gray-200 bg-gray-50 px-2.5 py-1 capitalize">
                    {
                      metadata.category
                    }
                  </span>
                </>
              )}
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={onRemove}
          disabled={
            disabled || isProcessing
          }
          className="inline-flex min-h-10 shrink-0 items-center justify-center gap-2 rounded-xl border border-red-200 bg-white px-4 py-2 text-sm font-semibold text-red-700 transition hover:border-red-300 hover:bg-red-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <span aria-hidden="true">
            🗑️
          </span>

          Remove file
        </button>
      </div>

      <div
        role="status"
        aria-live="polite"
        className={`mt-5 rounded-xl border px-4 py-3 ${getStatusClasses(
          status,
        )}`}
      >
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm font-semibold">
            {getStatusLabel(status)}
          </p>

          {isProcessing && (
            <span className="text-sm font-semibold">
              {normalizedProgress}%
            </span>
          )}
        </div>

        {isProcessing && (
          <div
            role="progressbar"
            aria-label="File text extraction progress"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={
              normalizedProgress
            }
            className="mt-3 h-2 overflow-hidden rounded-full bg-white/70"
          >
            <div
              className="h-full rounded-full bg-blue-600 transition-[width] duration-300"
              style={{
                width: `${normalizedProgress}%`,
              }}
            />
          </div>
        )}
      </div>

      {result && (
        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          <article className="rounded-xl border border-gray-200 bg-gray-50 p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
              Extracted characters
            </p>

            <p className="mt-2 text-xl font-bold text-gray-950">
              {result.extractedCharacterCount.toLocaleString()}
            </p>
          </article>

          <article className="rounded-xl border border-gray-200 bg-gray-50 p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
              Extraction completed
            </p>

            <p className="mt-2 text-sm font-semibold text-gray-950">
              {new Date(
                result.extractedAt,
              ).toLocaleString()}
            </p>
          </article>
        </div>
      )}

      {result &&
        result.warnings.length > 0 && (
          <div className="mt-5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-4">
            <p className="text-sm font-semibold text-amber-950">
              Extraction warnings
            </p>

            <ul className="mt-2 space-y-2 text-sm leading-6 text-amber-900">
              {result.warnings.map(
                (
                  warning,
                  index,
                ) => (
                  <li
                    key={`${warning}-${index}`}
                    className="flex items-start gap-2"
                  >
                    <span aria-hidden="true">
                      •
                    </span>

                    <span>
                      {warning}
                    </span>
                  </li>
                ),
              )}
            </ul>
          </div>
        )}

      {(error ||
        metadataErrorMessage) && (
        <div
          role="alert"
          className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3"
        >
          <p className="text-sm font-semibold text-red-950">
            {error?.message ??
              metadataErrorMessage}
          </p>

          {error?.details && (
            <p className="mt-1 text-sm leading-6 text-red-800">
              {error.details}
            </p>
          )}
        </div>
      )}

      <div className="mt-5 rounded-xl border border-blue-100 bg-blue-50 px-4 py-4">
        <div className="flex items-start gap-3">
          <span
            aria-hidden="true"
            className="mt-0.5 text-lg"
          >
            💡
          </span>

          <p className="text-sm leading-6 text-blue-900">
            After extraction, review the
            text before processing. PDF,
            document, spreadsheet, and OCR
            line structures can vary
            depending on the source file.
          </p>
        </div>
      </div>
    </section>
  );
}