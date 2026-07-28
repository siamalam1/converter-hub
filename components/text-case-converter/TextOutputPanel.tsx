"use client";

import {
  useId,
  useRef,
  useState,
} from "react";

import {
  TEXT_CASE_DOWNLOAD_FILE_NAME,
  TEXT_CASE_OPTION_MAP,
} from "@/lib/text/text-case-constants";

import type {
  TextCaseConverterStatus,
  TextCaseType,
  TextDownloadFormat,
} from "@/lib/text/text-case-types";

type TextOutputPanelProps = {
  value: string;
  selectedCase: TextCaseType;
  status: TextCaseConverterStatus;
  onClear: () => void;
  disabled?: boolean;
};

type OutputActionStatus = {
  message: string;
  isError: boolean;
};

const EMPTY_ACTION_STATUS: OutputActionStatus = {
  message: "",
  isError: false,
};

const ACTION_STATUS_DURATION_MS = 2_000;

function createDownloadFileName(
  format: TextDownloadFormat,
): string {
  return `${TEXT_CASE_DOWNLOAD_FILE_NAME}.${format}`;
}

function createDownloadMimeType(
  format: TextDownloadFormat,
): string {
  return format === "md"
    ? "text/markdown;charset=utf-8"
    : "text/plain;charset=utf-8";
}

export default function TextOutputPanel({
  value,
  selectedCase,
  status,
  onClear,
  disabled = false,
}: TextOutputPanelProps) {
  const outputId = useId();
  const descriptionId = useId();
  const statusId = useId();

  const actionTimerRef =
    useRef<number | null>(null);

  const [
    actionStatus,
    setActionStatus,
  ] = useState<OutputActionStatus>(
    EMPTY_ACTION_STATUS,
  );

  const selectedOption =
    TEXT_CASE_OPTION_MAP.get(
      selectedCase,
    );

  const hasOutput =
    value.length > 0;

  const outputCharacterCount =
    Array.from(value).length;

  const isSuccessful =
    status === "success";

  const clearActionTimer = () => {
    if (
      actionTimerRef.current !== null
    ) {
      window.clearTimeout(
        actionTimerRef.current,
      );

      actionTimerRef.current = null;
    }
  };

  const showActionStatus = (
    nextStatus: OutputActionStatus,
  ) => {
    clearActionTimer();

    setActionStatus(nextStatus);

    actionTimerRef.current =
      window.setTimeout(() => {
        setActionStatus(
          EMPTY_ACTION_STATUS,
        );

        actionTimerRef.current = null;
      }, ACTION_STATUS_DURATION_MS);
  };

  const handleCopy = async () => {
    if (!hasOutput) {
      return;
    }

    if (
      typeof navigator ===
        "undefined" ||
      !navigator.clipboard ||
      typeof navigator.clipboard
        .writeText !== "function"
    ) {
      showActionStatus({
        message:
          "Clipboard writing is unavailable in this browser.",
        isError: true,
      });

      return;
    }

    try {
      await navigator.clipboard.writeText(
        value,
      );

      showActionStatus({
        message:
          "Converted text copied.",
        isError: false,
      });
    } catch {
      showActionStatus({
        message:
          "Clipboard permission was denied or the text could not be copied.",
        isError: true,
      });
    }
  };

  const handleDownload = (
    format: TextDownloadFormat,
  ) => {
    if (
      !hasOutput ||
      typeof document ===
        "undefined"
    ) {
      return;
    }

    try {
      const blob = new Blob(
        [value],
        {
          type: createDownloadMimeType(
            format,
          ),
        },
      );

      const objectUrl =
        URL.createObjectURL(blob);

      const downloadLink =
        document.createElement("a");

      downloadLink.href =
        objectUrl;

      downloadLink.download =
        createDownloadFileName(
          format,
        );

      document.body.appendChild(
        downloadLink,
      );

      downloadLink.click();
      downloadLink.remove();

      URL.revokeObjectURL(
        objectUrl,
      );

      showActionStatus({
        message: `${createDownloadFileName(
          format,
        )} downloaded.`,
        isError: false,
      });
    } catch {
      showActionStatus({
        message:
          "The converted text could not be downloaded.",
        isError: true,
      });
    }
  };

  const handleClear = () => {
    clearActionTimer();

    setActionStatus(
      EMPTY_ACTION_STATUS,
    );

    onClear();
  };

  return (
    <section
      aria-labelledby={`${outputId}-heading`}
      className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6"
    >
      <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
        <div className="max-w-2xl">
          <h2
            id={`${outputId}-heading`}
            className="text-lg font-semibold text-gray-950"
          >
            Converted text
          </h2>

          <p
            id={descriptionId}
            className="mt-1 text-sm leading-6 text-gray-600"
          >
            Review, copy, or download
            the converted result.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => {
              void handleCopy();
            }}
            disabled={
              disabled || !hasOutput
            }
            className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border border-blue-200 bg-white px-3 py-2 text-sm font-semibold text-blue-700 transition hover:border-blue-300 hover:bg-blue-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden="true"
              className="h-4 w-4"
            >
              <rect
                x="8"
                y="8"
                width="11"
                height="11"
                rx="2"
                stroke="currentColor"
                strokeWidth="1.8"
              />

              <path
                d="M16 8V6C16 4.89543 15.1046 4 14 4H6C4.89543 4 4 4.89543 4 6V14C4 15.1046 4.89543 16 6 16H8"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
              />
            </svg>

            Copy
          </button>

          <button
            type="button"
            onClick={() =>
              handleDownload("txt")
            }
            disabled={
              disabled || !hasOutput
            }
            className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border border-gray-300 bg-white px-3 py-2 text-sm font-semibold text-gray-700 transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <span aria-hidden="true">
              ↓
            </span>

            TXT
          </button>

          <button
            type="button"
            onClick={() =>
              handleDownload("md")
            }
            disabled={
              disabled || !hasOutput
            }
            className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border border-gray-300 bg-white px-3 py-2 text-sm font-semibold text-gray-700 transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <span aria-hidden="true">
              ↓
            </span>

            MD
          </button>

          <button
            type="button"
            onClick={handleClear}
            disabled={
              disabled || !hasOutput
            }
            className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border border-red-200 bg-white px-3 py-2 text-sm font-semibold text-red-700 transition hover:border-red-300 hover:bg-red-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <span aria-hidden="true">
              🗑️
            </span>

            Clear
          </button>
        </div>
      </div>

      {hasOutput ? (
        <>
          <div className="mt-6 flex flex-col gap-3 rounded-xl border border-blue-100 bg-blue-50 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-blue-700">
                Applied format
              </p>

              <p className="mt-1 text-sm font-semibold text-blue-950">
                {selectedOption?.label ??
                  selectedCase}
              </p>
            </div>

            <p className="text-sm font-medium text-blue-800">
              {outputCharacterCount.toLocaleString()}{" "}
              characters
            </p>
          </div>

          <label
            htmlFor={outputId}
            className="sr-only"
          >
            Converted text output
          </label>

          <textarea
            id={outputId}
            value={value}
            rows={12}
            readOnly
            spellCheck={false}
            aria-describedby={`${descriptionId} ${statusId}`}
            className="mt-4 min-h-72 w-full resize-y rounded-2xl border border-gray-300 bg-gray-50 px-4 py-4 font-mono text-sm leading-7 text-gray-950 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          />
        </>
      ) : (
        <div className="mt-6 rounded-2xl border border-dashed border-gray-300 bg-gray-50 px-5 py-12 text-center">
          <span
            aria-hidden="true"
            className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-white text-2xl shadow-sm"
          >
            {status === "error"
              ? "⚠️"
              : "Aa"}
          </span>

          <h3 className="mt-5 text-base font-semibold text-gray-950">
            {status === "error"
              ? "No converted result"
              : "Your converted text will appear here"}
          </h3>

          <p className="mx-auto mt-2 max-w-lg text-sm leading-6 text-gray-600">
            {status === "error"
              ? "Review the input error, update the text or selected format, and try the conversion again."
              : "Enter some text, choose a format, and select the convert button."}
          </p>
        </div>
      )}

      <p
        id={statusId}
        role="status"
        aria-live="polite"
        className={`mt-4 min-h-5 text-sm font-medium ${
          actionStatus.isError
            ? "text-red-700"
            : "text-green-700"
        }`}
      >
        {actionStatus.message}
      </p>

      {isSuccessful &&
        hasOutput && (
          <div className="mt-4 rounded-xl border border-green-200 bg-green-50 px-4 py-3">
            <div className="flex items-start gap-3">
              <span
                aria-hidden="true"
                className="mt-0.5 text-lg"
              >
                ✓
              </span>

              <div>
                <p className="text-sm font-semibold text-green-950">
                  Conversion completed
                </p>

                <p className="mt-1 text-sm leading-6 text-green-800">
                  The result is ready to
                  copy or download.
                </p>
              </div>
            </div>
          </div>
        )}
    </section>
  );
}