import {
  FILE_EXTRACTION_MESSAGES,
} from "@/lib/file-extractors/file-extractor-constants";

import type {
  FileExtractionError,
  FileExtractionResult,
  FileExtractionStatus as FileExtractionStatusType,
} from "@/lib/file-extractors/file-extractor-types";

type DuplicateLinesExtractionStatusProps = {
  status: FileExtractionStatusType;

  progress?: number;

  result?: FileExtractionResult | null;

  error?: FileExtractionError | null;
};

type ExtractionAppearance = {
  label: string;
  description: string;
  icon: string;
  containerClasses: string;
  iconClasses: string;
  progressClasses: string;
};

function normalizeProgress(
  value: number,
): number {
  if (!Number.isFinite(value)) {
    return 0;
  }

  return Math.min(
    100,
    Math.max(
      0,
      Math.round(value),
    ),
  );
}

function isProcessingStatus(
  status: FileExtractionStatusType,
): boolean {
  return (
    status === "validating" ||
    status === "reading" ||
    status === "extracting" ||
    status === "ocr"
  );
}

function getExtractionAppearance(
  status: FileExtractionStatusType,
): ExtractionAppearance {
  switch (status) {
    case "validating":
      return {
        label:
          FILE_EXTRACTION_MESSAGES.validating,

        description:
          "Checking the selected file type, extension, size, and supported category.",

        icon: "🔍",

        containerClasses:
          "border-blue-200 bg-blue-50",

        iconClasses:
          "bg-white text-blue-700",

        progressClasses:
          "bg-blue-600",
      };

    case "reading":
      return {
        label:
          FILE_EXTRACTION_MESSAGES.reading,

        description:
          "Loading the selected file into browser memory.",

        icon: "📖",

        containerClasses:
          "border-blue-200 bg-blue-50",

        iconClasses:
          "bg-white text-blue-700",

        progressClasses:
          "bg-blue-600",
      };

    case "extracting":
      return {
        label:
          FILE_EXTRACTION_MESSAGES.extracting,

        description:
          "Extracting readable text and line structure from the selected file.",

        icon: "⚙️",

        containerClasses:
          "border-blue-200 bg-blue-50",

        iconClasses:
          "bg-white text-blue-700",

        progressClasses:
          "bg-blue-600",
      };

    case "ocr":
      return {
        label:
          FILE_EXTRACTION_MESSAGES.ocr,

        description:
          "Recognising visible text in the selected image. OCR can take longer for large or detailed images.",

        icon: "👁️",

        containerClasses:
          "border-violet-200 bg-violet-50",

        iconClasses:
          "bg-white text-violet-700",

        progressClasses:
          "bg-violet-600",
      };

    case "success":
      return {
        label:
          FILE_EXTRACTION_MESSAGES.success,

        description:
          "The extracted text is ready for review and duplicate-line processing.",

        icon: "✅",

        containerClasses:
          "border-green-200 bg-green-50",

        iconClasses:
          "bg-white text-green-700",

        progressClasses:
          "bg-green-600",
      };

    case "error":
      return {
        label:
          FILE_EXTRACTION_MESSAGES.failed,

        description:
          "The selected file could not be processed.",

        icon: "⚠️",

        containerClasses:
          "border-red-200 bg-red-50",

        iconClasses:
          "bg-white text-red-700",

        progressClasses:
          "bg-red-600",
      };

    case "idle":
    default:
      return {
        label:
          "Ready to extract text",

        description:
          "Choose a supported document or image to begin text extraction.",

        icon: "📄",

        containerClasses:
          "border-gray-200 bg-gray-50",

        iconClasses:
          "bg-white text-gray-700",

        progressClasses:
          "bg-gray-500",
      };
  }
}

export default function DuplicateLinesExtractionStatus({
  status,
  progress = 0,
  result = null,
  error = null,
}: DuplicateLinesExtractionStatusProps) {
  const normalizedProgress =
    normalizeProgress(progress);

  const appearance =
    getExtractionAppearance(
      status,
    );

  const isProcessing =
    isProcessingStatus(status);

  return (
    <section
      aria-labelledby="duplicate-lines-extraction-status-heading"
      className={`rounded-2xl border p-5 shadow-sm sm:p-6 ${appearance.containerClasses}`}
    >
      <div
        role="status"
        aria-live="polite"
        aria-atomic="true"
        className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between"
      >
        <div className="flex min-w-0 items-start gap-4">
          <span
            aria-hidden="true"
            className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-2xl shadow-sm ${appearance.iconClasses}`}
          >
            {appearance.icon}
          </span>

          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-wide text-gray-600">
              File extraction
            </p>

            <h2
              id="duplicate-lines-extraction-status-heading"
              className="mt-1 text-lg font-semibold text-gray-950"
            >
              {appearance.label}
            </h2>

            <p className="mt-1 text-sm leading-6 text-gray-700">
              {appearance.description}
            </p>
          </div>
        </div>

        {isProcessing && (
          <span className="shrink-0 rounded-full border border-white/70 bg-white/80 px-3 py-1.5 text-sm font-bold text-gray-900 shadow-sm">
            {normalizedProgress}%
          </span>
        )}
      </div>

      {isProcessing && (
        <div className="mt-5">
          <div
            role="progressbar"
            aria-label="Text extraction progress"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={
              normalizedProgress
            }
            className="h-3 overflow-hidden rounded-full bg-white/80"
          >
            <div
              className={`h-full rounded-full transition-[width] duration-300 ${appearance.progressClasses}`}
              style={{
                width: `${normalizedProgress}%`,
              }}
            />
          </div>

          <div className="mt-2 flex items-center justify-between gap-4 text-xs font-medium text-gray-600">
            <span>
              Processing inside the browser
            </span>

            <span>
              {normalizedProgress} of 100
            </span>
          </div>
        </div>
      )}

      {status === "success" &&
        result && (
          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            <article className="rounded-xl border border-green-200 bg-white/80 p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-green-700">
                Extracted characters
              </p>

              <p className="mt-2 text-2xl font-bold text-gray-950">
                {result.extractedCharacterCount.toLocaleString()}
              </p>
            </article>

            <article className="rounded-xl border border-green-200 bg-white/80 p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-green-700">
                Completed at
              </p>

              <p className="mt-2 text-sm font-semibold text-gray-950">
                {new Date(
                  result.extractedAt,
                ).toLocaleString()}
              </p>
            </article>
          </div>
        )}

      {status === "success" &&
        result &&
        result.warnings.length > 0 && (
          <div className="mt-5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-4">
            <div className="flex items-start gap-3">
              <span
                aria-hidden="true"
                className="mt-0.5 text-lg"
              >
                ⚠️
              </span>

              <div>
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
            </div>
          </div>
        )}

      {status === "error" &&
        error && (
          <div
            role="alert"
            className="mt-5 rounded-xl border border-red-200 bg-white/80 px-4 py-4"
          >
            <div className="flex items-start gap-3">
              <span
                aria-hidden="true"
                className="mt-0.5 text-lg"
              >
                ❌
              </span>

              <div>
                <p className="text-sm font-semibold text-red-950">
                  {error.message}
                </p>

                {error.details && (
                  <p className="mt-1 text-sm leading-6 text-red-800">
                    {error.details}
                  </p>
                )}

                <p className="mt-2 text-xs font-semibold uppercase tracking-wide text-red-700">
                  Error code:{" "}
                  {error.code}
                </p>
              </div>
            </div>
          </div>
        )}

      {status === "idle" && (
        <div className="mt-5 rounded-xl border border-gray-200 bg-white/80 px-4 py-4">
          <div className="flex items-start gap-3">
            <span
              aria-hidden="true"
              className="mt-0.5 text-lg"
            >
              💡
            </span>

            <p className="text-sm leading-6 text-gray-700">
              File extraction starts
              automatically after a valid
              file is selected.
            </p>
          </div>
        </div>
      )}
    </section>
  );
}