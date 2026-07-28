"use client";

import type {
  JsonFileMetadata,
  JsonFileReadError,
  JsonFileReadStatus,
} from "@/lib/json/json-formatter-types";

type JsonUploadedFileCardProps = {
  file: File;
  metadata: JsonFileMetadata;
  status: JsonFileReadStatus;
  progress?: number;
  error?: JsonFileReadError | null;
  onRemove: () => void;
  disabled?: boolean;
};

function formatFileSize(
  sizeInBytes: number,
): string {
  if (sizeInBytes < 1024) {
    return `${sizeInBytes} B`;
  }

  const sizeInKilobytes =
    sizeInBytes / 1024;

  if (
    sizeInKilobytes <
    1024
  ) {
    return `${sizeInKilobytes.toFixed(
      sizeInKilobytes >= 100
        ? 0
        : 1,
    )} KB`;
  }

  const sizeInMegabytes =
    sizeInKilobytes / 1024;

  return `${sizeInMegabytes.toFixed(
    2,
  )} MB`;
}

function formatLastModifiedDate(
  timestamp: number,
): string {
  if (
    !Number.isFinite(
      timestamp,
    ) ||
    timestamp <= 0
  ) {
    return "Unknown";
  }

  return new Intl.DateTimeFormat(
    undefined,
    {
      dateStyle: "medium",
      timeStyle: "short",
    },
  ).format(
    new Date(timestamp),
  );
}

function getStatusDetails(
  status: JsonFileReadStatus,
): {
  label: string;
  description: string;
  badgeClasses: string;
  icon: string;
} {
  switch (status) {
    case "validating":
      return {
        label: "Validating",
        description:
          "Checking the selected file.",
        badgeClasses:
          "border-amber-200 bg-amber-50 text-amber-800",
        icon: "🔎",
      };

    case "reading":
      return {
        label: "Reading",
        description:
          "Loading JSON text from the file.",
        badgeClasses:
          "border-blue-200 bg-blue-50 text-blue-800",
        icon: "⏳",
      };

    case "success":
      return {
        label: "Loaded",
        description:
          "The file content was loaded successfully.",
        badgeClasses:
          "border-emerald-200 bg-emerald-50 text-emerald-800",
        icon: "✅",
      };

    case "error":
      return {
        label: "Error",
        description:
          "The file could not be processed.",
        badgeClasses:
          "border-red-200 bg-red-50 text-red-800",
        icon: "⚠️",
      };

    case "idle":
    default:
      return {
        label: "Selected",
        description:
          "The file is ready to be read.",
        badgeClasses:
          "border-gray-200 bg-gray-50 text-gray-700",
        icon: "📄",
      };
  }
}

export default function JsonUploadedFileCard({
  file,
  metadata,
  status,
  progress = 0,
  error = null,
  onRemove,
  disabled = false,
}: JsonUploadedFileCardProps) {
  const statusDetails =
    getStatusDetails(status);

  const isProcessing =
    status ===
      "validating" ||
    status === "reading";

  return (
    <section
      aria-labelledby="uploaded-json-file-heading"
      className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6"
    >
      <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex min-w-0 items-start gap-4">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-blue-50 text-2xl">
            <span aria-hidden="true">
              {statusDetails.icon}
            </span>
          </div>

          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-wide text-blue-600">
              Uploaded file
            </p>

            <h2
              id="uploaded-json-file-heading"
              title={file.name}
              className="mt-1 truncate text-lg font-semibold text-gray-950"
            >
              {file.name}
            </h2>

            <p className="mt-1 text-sm leading-6 text-gray-600">
              {statusDetails.description}
            </p>
          </div>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2">
          <span
            className={`inline-flex min-h-9 items-center justify-center rounded-full border px-3 py-1 text-xs font-semibold ${statusDetails.badgeClasses}`}
          >
            {statusDetails.label}
          </span>

          <button
            type="button"
            onClick={onRemove}
            disabled={
              disabled ||
              isProcessing
            }
            className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border border-red-200 bg-white px-4 py-2 text-sm font-semibold text-red-700 transition hover:border-red-300 hover:bg-red-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <span aria-hidden="true">
              🗑️
            </span>

            Remove
          </button>
        </div>
      </div>

      <dl className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-xl border border-gray-200 bg-gray-50 px-4 py-3">
          <dt className="text-xs font-semibold uppercase tracking-wide text-gray-500">
            File size
          </dt>

          <dd className="mt-1 text-sm font-semibold text-gray-950">
            {formatFileSize(
              metadata.size,
            )}
          </dd>
        </div>

        <div className="rounded-xl border border-gray-200 bg-gray-50 px-4 py-3">
          <dt className="text-xs font-semibold uppercase tracking-wide text-gray-500">
            Extension
          </dt>

          <dd className="mt-1 text-sm font-semibold text-gray-950">
            {metadata.extension ||
              "Unknown"}
          </dd>
        </div>

        <div className="rounded-xl border border-gray-200 bg-gray-50 px-4 py-3">
          <dt className="text-xs font-semibold uppercase tracking-wide text-gray-500">
            File type
          </dt>

          <dd
            title={metadata.type}
            className="mt-1 truncate text-sm font-semibold text-gray-950"
          >
            {metadata.type ||
              "Unknown"}
          </dd>
        </div>

        <div className="rounded-xl border border-gray-200 bg-gray-50 px-4 py-3">
          <dt className="text-xs font-semibold uppercase tracking-wide text-gray-500">
            Last modified
          </dt>

          <dd className="mt-1 text-sm font-semibold text-gray-950">
            {formatLastModifiedDate(
              metadata.lastModified,
            )}
          </dd>
        </div>
      </dl>

      {isProcessing && (
        <div className="mt-5">
          <div className="flex items-center justify-between gap-4 text-sm">
            <p className="font-semibold text-gray-800">
              {status ===
              "validating"
                ? "Validating file"
                : "Reading file content"}
            </p>

            <p className="font-semibold text-blue-700">
              {progress}%
            </p>
          </div>

          <div
            role="progressbar"
            aria-label="Uploaded JSON file reading progress"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={
              progress
            }
            className="mt-2 h-2 overflow-hidden rounded-full bg-gray-100"
          >
            <div
              className="h-full rounded-full bg-blue-600 transition-[width]"
              style={{
                width: `${Math.min(
                  100,
                  Math.max(
                    0,
                    progress,
                  ),
                )}%`,
              }}
            />
          </div>
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3"
        >
          <p className="text-sm font-semibold text-red-950">
            {error.message}
          </p>

          {error.details && (
            <p className="mt-1 text-sm leading-6 text-red-800">
              {error.details}
            </p>
          )}
        </div>
      )}

      {status ===
        "success" &&
        !error && (
          <div
            role="status"
            className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3"
          >
            <p className="text-sm font-semibold text-emerald-950">
              File content loaded
            </p>

            <p className="mt-1 text-sm leading-6 text-emerald-800">
              The JSON text can now be
              validated, formatted,
              minified, copied, or
              downloaded.
            </p>
          </div>
        )}
    </section>
  );
}