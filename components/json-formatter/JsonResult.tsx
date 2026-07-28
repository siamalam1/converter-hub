"use client";

import {
  useEffect,
  useId,
  useMemo,
  useState,
} from "react";

import {
  JSON_FORMATTER_FORMATTED_FILENAME,
  JSON_FORMATTER_MINIFIED_FILENAME,
  JSON_FORMATTER_TEXT_FILENAME,
} from "@/lib/json/json-formatter-constants";

import type {
  JsonFormattingMode,
} from "@/lib/json/json-formatter-types";

type JsonResultProps = {
  resultText: string;

  formattedText: string;

  minifiedText: string;

  mode: JsonFormattingMode;

  onResultTextChange: (
    value: string,
  ) => void;

  onClear: () => void;

  disabled?: boolean;
};

type ResultActionStatus =
  | "idle"
  | "copied"
  | "copy-error"
  | "downloaded";

function normalizeLineEndings(
  value: string,
): string {
  return value.replace(
    /\r\n?|\u2028|\u2029/gu,
    "\n",
  );
}

function countUnicodeCharacters(
  value: string,
): number {
  return Array.from(value).length;
}

function countLines(
  value: string,
): number {
  if (value.length === 0) {
    return 0;
  }

  return normalizeLineEndings(
    value,
  ).split("\n").length;
}

async function copyTextToClipboard(
  value: string,
): Promise<void> {
  if (
    typeof navigator !== "undefined" &&
    navigator.clipboard &&
    typeof navigator.clipboard.writeText ===
      "function"
  ) {
    await navigator.clipboard.writeText(
      value,
    );

    return;
  }

  if (
    typeof document === "undefined"
  ) {
    throw new Error(
      "Clipboard access is unavailable.",
    );
  }

  const temporaryTextarea =
    document.createElement(
      "textarea",
    );

  temporaryTextarea.value = value;
  temporaryTextarea.setAttribute(
    "readonly",
    "",
  );

  temporaryTextarea.style.position =
    "fixed";
  temporaryTextarea.style.opacity =
    "0";
  temporaryTextarea.style.pointerEvents =
    "none";

  document.body.appendChild(
    temporaryTextarea,
  );

  temporaryTextarea.select();

  const wasCopied =
    document.execCommand("copy");

  document.body.removeChild(
    temporaryTextarea,
  );

  if (!wasCopied) {
    throw new Error(
      "The browser could not copy the result.",
    );
  }
}

function downloadTextFile({
  content,
  filename,
  mimeType,
}: {
  content: string;
  filename: string;
  mimeType: string;
}): void {
  const blob =
    new Blob(
      [content],
      {
        type: mimeType,
      },
    );

  const objectUrl =
    URL.createObjectURL(blob);

  const downloadLink =
    document.createElement("a");

  downloadLink.href = objectUrl;
  downloadLink.download = filename;
  downloadLink.style.display =
    "none";

  document.body.appendChild(
    downloadLink,
  );

  downloadLink.click();

  document.body.removeChild(
    downloadLink,
  );

  window.setTimeout(() => {
    URL.revokeObjectURL(
      objectUrl,
    );
  }, 0);
}

export default function JsonResult({
  resultText,
  formattedText,
  minifiedText,
  mode,
  onResultTextChange,
  onClear,
  disabled = false,
}: JsonResultProps) {
  const textareaId = useId();
  const statusId = useId();

  const [
    actionStatus,
    setActionStatus,
  ] =
    useState<ResultActionStatus>(
      "idle",
    );

  const hasResult =
    resultText.length > 0;

  const characterCount =
    useMemo(
      () =>
        countUnicodeCharacters(
          resultText,
        ),
      [resultText],
    );

  const lineCount =
    useMemo(
      () =>
        countLines(
          resultText,
        ),
      [resultText],
    );

  useEffect(() => {
    if (
      actionStatus === "idle"
    ) {
      return;
    }

    const timeoutId =
      window.setTimeout(() => {
        setActionStatus(
          "idle",
        );
      }, 3000);

    return () => {
      window.clearTimeout(
        timeoutId,
      );
    };
  }, [actionStatus]);

  const handleCopy =
    async () => {
      if (
        disabled ||
        !hasResult
      ) {
        return;
      }

      try {
        await copyTextToClipboard(
          resultText,
        );

        setActionStatus(
          "copied",
        );
      } catch {
        setActionStatus(
          "copy-error",
        );
      }
    };

  const handleDownloadJson =
    () => {
      if (
        disabled ||
        !hasResult
      ) {
        return;
      }

      downloadTextFile({
        content:
          resultText,

        filename:
          mode === "minified"
            ? JSON_FORMATTER_MINIFIED_FILENAME
            : JSON_FORMATTER_FORMATTED_FILENAME,

        mimeType:
          "application/json;charset=utf-8",
      });

      setActionStatus(
        "downloaded",
      );
    };

  const handleDownloadText =
    () => {
      if (
        disabled ||
        !hasResult
      ) {
        return;
      }

      downloadTextFile({
        content:
          resultText,

        filename:
          JSON_FORMATTER_TEXT_FILENAME,

        mimeType:
          "text/plain;charset=utf-8",
      });

      setActionStatus(
        "downloaded",
      );
    };

  const handleUseFormatted =
    () => {
      if (
        disabled ||
        formattedText.length === 0
      ) {
        return;
      }

      onResultTextChange(
        formattedText,
      );
    };

  const handleUseMinified =
    () => {
      if (
        disabled ||
        minifiedText.length === 0
      ) {
        return;
      }

      onResultTextChange(
        minifiedText,
      );
    };

  const handleClear = () => {
    if (
      disabled ||
      !hasResult
    ) {
      return;
    }

    onClear();
    setActionStatus(
      "idle",
    );
  };

  return (
    <section
      aria-labelledby="json-result-heading"
      className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6"
    >
      <div className="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-blue-600">
            JSON output
          </p>

          <h2
            id="json-result-heading"
            className="mt-1 text-lg font-semibold text-gray-950"
          >
            Formatted result
          </h2>

          <p className="mt-1 max-w-3xl text-sm leading-6 text-gray-600">
            Review and edit the generated JSON before copying or
            downloading it.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={
              handleUseFormatted
            }
            disabled={
              disabled ||
              formattedText.length === 0
            }
            className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2 text-sm font-semibold text-gray-700 transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <span aria-hidden="true">
              ✨
            </span>

            Pretty
          </button>

          <button
            type="button"
            onClick={
              handleUseMinified
            }
            disabled={
              disabled ||
              minifiedText.length === 0
            }
            className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2 text-sm font-semibold text-gray-700 transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <span aria-hidden="true">
              📦
            </span>

            Minified
          </button>

          <button
            type="button"
            onClick={
              handleCopy
            }
            disabled={
              disabled ||
              !hasResult
            }
            className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <span aria-hidden="true">
              {actionStatus ===
              "copied"
                ? "✅"
                : "📋"}
            </span>

            {actionStatus ===
            "copied"
              ? "Copied"
              : "Copy"}
          </button>

          <button
            type="button"
            onClick={
              handleClear
            }
            disabled={
              disabled ||
              !hasResult
            }
            className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border border-red-200 bg-white px-4 py-2 text-sm font-semibold text-red-700 transition hover:border-red-300 hover:bg-red-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <span aria-hidden="true">
              🧹
            </span>

            Clear
          </button>
        </div>
      </div>

      <label
        htmlFor={textareaId}
        className="sr-only"
      >
        Generated JSON result
      </label>

      <textarea
        id={textareaId}
        value={resultText}
        onChange={(event) =>
          onResultTextChange(
            event.target.value,
          )
        }
        disabled={disabled}
        placeholder="Processed JSON output will appear here."
        spellCheck={false}
        autoCapitalize="off"
        autoCorrect="off"
        aria-describedby={
          statusId
        }
        className="mt-6 min-h-[32rem] w-full resize-y rounded-2xl border border-gray-300 bg-gray-950 px-4 py-4 font-mono text-sm leading-7 text-gray-100 outline-none transition placeholder:text-gray-500 focus:border-blue-500 focus:ring-4 focus:ring-blue-100 disabled:cursor-not-allowed disabled:bg-gray-800 disabled:text-gray-500"
      />

      <div
        id={statusId}
        className="mt-3 flex flex-col gap-3 text-sm sm:flex-row sm:items-center sm:justify-between"
      >
        <p className="text-gray-600">
          The result editor is editable. Manual changes do not
          automatically update the parsed statistics or tree view.
        </p>

        <div className="flex flex-wrap items-center gap-3">
          <p className="font-semibold text-gray-800">
            {lineCount.toLocaleString()}{" "}
            line
            {lineCount === 1
              ? ""
              : "s"}
          </p>

          <span
            aria-hidden="true"
            className="hidden text-gray-300 sm:inline"
          >
            •
          </span>

          <p className="font-semibold text-gray-800">
            {characterCount.toLocaleString()}{" "}
            character
            {characterCount === 1
              ? ""
              : "s"}
          </p>
        </div>
      </div>

      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        <button
          type="button"
          onClick={
            handleDownloadJson
          }
          disabled={
            disabled ||
            !hasResult
          }
          className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-gray-950 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-gray-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gray-700 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <span aria-hidden="true">
            ⬇️
          </span>

          Download JSON
        </button>

        <button
          type="button"
          onClick={
            handleDownloadText
          }
          disabled={
            disabled ||
            !hasResult
          }
          className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-gray-300 bg-white px-5 py-3 text-sm font-semibold text-gray-800 transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <span aria-hidden="true">
            📄
          </span>

          Download TXT
        </button>
      </div>

      {actionStatus ===
        "copy-error" && (
        <div
          role="alert"
          className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3"
        >
          <p className="text-sm font-semibold text-red-950">
            Result could not be copied
          </p>

          <p className="mt-1 text-sm leading-6 text-red-800">
            Select the result manually and use your device&apos;s copy
            command.
          </p>
        </div>
      )}

      {actionStatus ===
        "downloaded" && (
        <div
          role="status"
          className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3"
        >
          <p className="text-sm font-semibold text-emerald-950">
            Download started
          </p>

          <p className="mt-1 text-sm leading-6 text-emerald-800">
            The browser has started downloading the current result.
          </p>
        </div>
      )}

      {!hasResult && (
        <div className="mt-5 rounded-xl border border-gray-200 bg-gray-50 px-4 py-4">
          <div className="flex items-start gap-3">
            <span
              aria-hidden="true"
              className="mt-0.5 text-lg"
            >
              📝
            </span>

            <div>
              <p className="text-sm font-semibold text-gray-950">
                No JSON result yet
              </p>

              <p className="mt-1 text-sm leading-6 text-gray-600">
                Enter or upload JSON and run the formatter to generate
                output.
              </p>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}