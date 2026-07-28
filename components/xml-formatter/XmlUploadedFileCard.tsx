"use client";

import type {
  XmlFileMetadata,
  XmlFileReadError,
  XmlFileReadStatus,
} from "@/lib/xml/xml-formatter-types";

type XmlUploadedFileCardProps = {
  file: File;
  metadata: XmlFileMetadata;
  status: XmlFileReadStatus;
  progress: number;
  error: XmlFileReadError | null;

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
    sizeInKilobytes < 1024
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
    sizeInMegabytes >= 100
      ? 0
      : 2,
  )} MB`;
}

function formatLastModified(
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

  try {
    return new Intl.DateTimeFormat(
      undefined,
      {
        dateStyle:
          "medium",

        timeStyle:
          "short",
      },
    ).format(
      new Date(timestamp),
    );
  } catch {
    return new Date(
      timestamp,
    ).toLocaleString();
  }
}

function getStatusContent(
  status: XmlFileReadStatus,
): {
  icon: string;
  title: string;
  description: string;
  containerClassName: string;
  titleClassName: string;
  descriptionClassName: string;
} {
  switch (status) {
    case "validating":
      return {
        icon:
          "🔎",

        title:
          "Validating file",

        description:
          "Checking the extension, file type and file size.",

        containerClassName:
          "border-blue-200 bg-blue-50",

        titleClassName:
          "text-blue-950",

        descriptionClassName:
          "text-blue-800",
      };

    case "reading":
      return {
        icon:
          "⏳",

        title:
          "Reading file",

        description:
          "Loading the XML content inside the browser.",

        containerClassName:
          "border-blue-200 bg-blue-50",

        titleClassName:
          "text-blue-950",

        descriptionClassName:
          "text-blue-800",
      };

    case "success":
      return {
        icon:
          "✅",

        title:
          "File loaded successfully",

        description:
          "The file content is available in the XML editor.",

        containerClassName:
          "border-emerald-200 bg-emerald-50",

        titleClassName:
          "text-emerald-950",

        descriptionClassName:
          "text-emerald-800",
      };

    case "error":
      return {
        icon:
          "⚠️",

        title:
          "File could not be loaded",

        description:
          "Review the error details and choose another file.",

        containerClassName:
          "border-red-200 bg-red-50",

        titleClassName:
          "text-red-950",

        descriptionClassName:
          "text-red-800",
      };

    case "idle":
    default:
      return {
        icon:
          "📄",

        title:
          "File selected",

        description:
          "The selected file is ready to be processed.",

        containerClassName:
          "border-gray-200 bg-gray-50",

        titleClassName:
          "text-gray-950",

        descriptionClassName:
          "text-gray-600",
      };
  }
}

export default function XmlUploadedFileCard({
  file,
  metadata,
  status,
  progress,
  error,
  onRemove,
  disabled = false,
}: XmlUploadedFileCardProps) {
  const statusContent =
    getStatusContent(
      status,
    );

  const normalizedProgress =
    Math.min(
      Math.max(
        progress,
        0,
      ),
      100,
    );

  const isBusy =
    status ===
      "validating" ||
    status ===
      "reading";

  return (
    <section
      aria-labelledby="uploaded-xml-file-heading"
      className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6"
    >
      <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
        <div className="flex min-w-0 items-start gap-4">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-blue-50 text-2xl">
            <span aria-hidden="true">
              📄
            </span>
          </div>

          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-wide text-blue-600">
              Selected XML file
            </p>

            <h2
              id="uploaded-xml-file-heading"
              className="mt-1 break-all text-lg font-semibold text-gray-950"
            >
              {file.name}
            </h2>

            <p className="mt-1 text-sm leading-6 text-gray-600">
              Review the file details
              before validating and
              formatting the loaded XML.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={
            onRemove
          }
          disabled={
            disabled ||
            isBusy
          }
          className="inline-flex min-h-10 shrink-0 items-center justify-center gap-2 rounded-xl border border-red-200 bg-white px-4 py-2 text-sm font-semibold text-red-700 transition hover:border-red-300 hover:bg-red-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <span aria-hidden="true">
            🗑️
          </span>

          Remove file
        </button>
      </div>

      <dl className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-xl border border-gray-200 bg-gray-50 px-4 py-4">
          <dt className="text-xs font-semibold uppercase tracking-wide text-gray-500">
            File size
          </dt>

          <dd className="mt-2 text-sm font-semibold text-gray-950">
            {formatFileSize(
              metadata.size,
            )}
          </dd>
        </div>

        <div className="rounded-xl border border-gray-200 bg-gray-50 px-4 py-4">
          <dt className="text-xs font-semibold uppercase tracking-wide text-gray-500">
            Extension
          </dt>

          <dd className="mt-2 text-sm font-semibold text-gray-950">
            {metadata.extension ||
              "Unknown"}
          </dd>
        </div>

        <div className="rounded-xl border border-gray-200 bg-gray-50 px-4 py-4">
          <dt className="text-xs font-semibold uppercase tracking-wide text-gray-500">
            MIME type
          </dt>

          <dd className="mt-2 break-all text-sm font-semibold text-gray-950">
            {metadata.type ||
              "Unknown"}
          </dd>
        </div>

        <div className="rounded-xl border border-gray-200 bg-gray-50 px-4 py-4">
          <dt className="text-xs font-semibold uppercase tracking-wide text-gray-500">
            Last modified
          </dt>

          <dd className="mt-2 text-sm font-semibold leading-6 text-gray-950">
            {formatLastModified(
              metadata.lastModified,
            )}
          </dd>
        </div>
      </dl>

      <div
        role={
          status === "error"
            ? "alert"
            : "status"
        }
        aria-live="polite"
        className={`mt-5 rounded-xl border px-4 py-4 ${statusContent.containerClassName}`}
      >
        <div className="flex items-start gap-3">
          <span
            aria-hidden="true"
            className="mt-0.5 text-xl"
          >
            {statusContent.icon}
          </span>

          <div className="min-w-0 flex-1">
            <p
              className={`text-sm font-semibold ${statusContent.titleClassName}`}
            >
              {statusContent.title}
            </p>

            <p
              className={`mt-1 text-sm leading-6 ${statusContent.descriptionClassName}`}
            >
              {statusContent.description}
            </p>

            {error && (
              <div className="mt-3 rounded-lg border border-red-200 bg-white px-3 py-3">
                <p className="text-xs font-semibold uppercase tracking-wide text-red-600">
                  Error details
                </p>

                <p className="mt-1 text-sm font-semibold text-red-950">
                  {error.message}
                </p>

                {error.details && (
                  <p className="mt-1 text-sm leading-6 text-red-800">
                    {error.details}
                  </p>
                )}

                <p className="mt-2 text-xs font-medium text-red-700">
                  Error code:{" "}
                  {error.code}
                </p>
              </div>
            )}
          </div>
        </div>

        {isBusy && (
          <div className="mt-4">
            <div className="flex items-center justify-between gap-4 text-xs font-semibold text-blue-700">
              <span>
                File progress
              </span>

              <span>
                {normalizedProgress}%
              </span>
            </div>

            <div className="mt-2 h-2 overflow-hidden rounded-full bg-blue-100">
              <div
                className="h-full rounded-full bg-blue-600 transition-[width] duration-300"
                style={{
                  width:
                    `${normalizedProgress}%`,
                }}
              />
            </div>
          </div>
        )}
      </div>

      <div className="mt-5 rounded-xl border border-gray-200 bg-gray-50 px-4 py-4">
        <p className="text-sm font-semibold text-gray-950">
          Loaded content remains editable
        </p>

        <p className="mt-1 text-sm leading-6 text-gray-600">
          After a successful read, the
          file content will appear in the
          XML editor. Editing the XML does
          not modify the original file on
          your device.
        </p>
      </div>
    </section>
  );
}