"use client";

import {
  useState,
} from "react";

import type {
  ChangeEvent,
} from "react";

import {
  XML_FORMATTER_FORMATTED_FILENAME,
  XML_FORMATTER_MINIFIED_FILENAME,
  XML_FORMATTER_TEXT_FILENAME,
} from "@/lib/xml/xml-formatter-constants";

import type {
  XmlFormattingMode,
} from "@/lib/xml/xml-formatter-types";

type XmlResultProps = {
  resultText: string;
  formattedText: string;
  minifiedText: string;
  mode: XmlFormattingMode;

  onResultTextChange: (
    value: string,
  ) => void;

  onClear: () => void;

  disabled?: boolean;
};

type ActionStatus =
  | "idle"
  | "copy-success"
  | "copy-error"
  | "download-success"
  | "download-error";

function countLines(
  value: string,
): number {
  if (value.length === 0) {
    return 0;
  }

  return value.split(/\r\n?|\n/u)
    .length;
}

async function copyText(
  value: string,
): Promise<void> {
  if (
    typeof navigator !==
      "undefined" &&
    navigator.clipboard &&
    typeof navigator.clipboard
      .writeText === "function"
  ) {
    await navigator.clipboard.writeText(
      value,
    );

    return;
  }

  if (
    typeof document ===
    "undefined"
  ) {
    throw new Error(
      "Clipboard access is unavailable.",
    );
  }

  const textarea =
    document.createElement(
      "textarea",
    );

  textarea.value = value;

  textarea.setAttribute(
    "readonly",
    "",
  );

  textarea.style.position =
    "fixed";

  textarea.style.opacity =
    "0";

  textarea.style.pointerEvents =
    "none";

  document.body.appendChild(
    textarea,
  );

  textarea.select();

  const wasCopied =
    document.execCommand(
      "copy",
    );

  document.body.removeChild(
    textarea,
  );

  if (!wasCopied) {
    throw new Error(
      "The browser copy command failed.",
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
  if (
    typeof document ===
      "undefined" ||
    typeof URL ===
      "undefined"
  ) {
    throw new Error(
      "File download is unavailable.",
    );
  }

  const blob =
    new Blob(
      [content],
      {
        type:
          `${mimeType};charset=utf-8`,
      },
    );

  const objectUrl =
    URL.createObjectURL(
      blob,
    );

  const anchor =
    document.createElement(
      "a",
    );

  anchor.href =
    objectUrl;

  anchor.download =
    filename;

  anchor.style.display =
    "none";

  document.body.appendChild(
    anchor,
  );

  anchor.click();

  document.body.removeChild(
    anchor,
  );

  window.setTimeout(() => {
    URL.revokeObjectURL(
      objectUrl,
    );
  }, 0);
}

export default function XmlResult({
  resultText,
  formattedText,
  minifiedText,
  mode,
  onResultTextChange,
  onClear,
  disabled = false,
}: XmlResultProps) {
  const [
    selectedMode,
    setSelectedMode,
  ] =
    useState<XmlFormattingMode>(
      mode,
    );

  const [
    actionStatus,
    setActionStatus,
  ] =
    useState<ActionStatus>(
      "idle",
    );

  const hasResult =
    resultText.length > 0;

  const characterCount =
    resultText.length;

  const lineCount =
    countLines(resultText);

  const generatedText =
    selectedMode === "minified"
      ? minifiedText
      : formattedText;

  const setTemporaryStatus = (
    status: ActionStatus,
  ) => {
    setActionStatus(status);

    window.setTimeout(() => {
      setActionStatus("idle");
    }, 2500);
  };

  const handleResultChange = (
    event: ChangeEvent<HTMLTextAreaElement>,
  ) => {
    onResultTextChange(
      event.target.value,
    );

    setActionStatus("idle");
  };

  const handleSelectMode = (
    nextMode: XmlFormattingMode,
  ) => {
    if (disabled) {
      return;
    }

    const nextResult =
      nextMode === "minified"
        ? minifiedText
        : formattedText;

    if (nextResult.length === 0) {
      return;
    }

    setSelectedMode(nextMode);

    onResultTextChange(
      nextResult,
    );

    setActionStatus("idle");
  };

  const handleRestoreGeneratedResult =
    () => {
      if (
        disabled ||
        generatedText.length === 0
      ) {
        return;
      }

      onResultTextChange(
        generatedText,
      );

      setActionStatus("idle");
    };

  const handleCopy =
    async () => {
      if (
        disabled ||
        !hasResult
      ) {
        return;
      }

      try {
        await copyText(
          resultText,
        );

        setTemporaryStatus(
          "copy-success",
        );
      } catch {
        setTemporaryStatus(
          "copy-error",
        );
      }
    };

  const handleDownloadXml =
    () => {
      if (
        disabled ||
        !hasResult
      ) {
        return;
      }

      try {
        downloadTextFile({
          content:
            resultText,

          filename:
            selectedMode ===
            "minified"
              ? XML_FORMATTER_MINIFIED_FILENAME
              : XML_FORMATTER_FORMATTED_FILENAME,

          mimeType:
            "application/xml",
        });

        setTemporaryStatus(
          "download-success",
        );
      } catch {
        setTemporaryStatus(
          "download-error",
        );
      }
    };

  const handleDownloadText =
    () => {
      if (
        disabled ||
        !hasResult
      ) {
        return;
      }

      try {
        downloadTextFile({
          content:
            resultText,

          filename:
            XML_FORMATTER_TEXT_FILENAME,

          mimeType:
            "text/plain",
        });

        setTemporaryStatus(
          "download-success",
        );
      } catch {
        setTemporaryStatus(
          "download-error",
        );
      }
    };

  const handleClear = () => {
    if (
      disabled ||
      !hasResult
    ) {
      return;
    }

    onClear();

    setActionStatus("idle");
  };

  return (
    <section
      aria-labelledby="xml-result-heading"
      className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6"
    >
      <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-blue-600">
            XML result
          </p>

          <h2
            id="xml-result-heading"
            className="mt-1 text-lg font-semibold text-gray-950"
          >
            Review and export XML
          </h2>

          <p className="mt-1 max-w-3xl text-sm leading-6 text-gray-600">
            Switch between generated pretty
            and minified versions, edit the
            result manually, copy it or
            download it as XML or plain
            text.
          </p>
        </div>

        <button
          type="button"
          onClick={
            handleClear
          }
          disabled={
            disabled ||
            !hasResult
          }
          className="inline-flex min-h-10 shrink-0 items-center justify-center gap-2 rounded-xl border border-red-200 bg-white px-4 py-2 text-sm font-semibold text-red-700 transition hover:border-red-300 hover:bg-red-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <span aria-hidden="true">
            🗑️
          </span>

          Clear result
        </button>
      </div>

      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        <button
          type="button"
          onClick={() =>
            handleSelectMode(
              "pretty",
            )
          }
          disabled={
            disabled ||
            formattedText.length === 0
          }
          aria-pressed={
            selectedMode === "pretty"
          }
          className={`min-h-12 rounded-xl border px-4 py-3 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 ${
            selectedMode === "pretty"
              ? "border-blue-500 bg-blue-50 text-blue-800 ring-2 ring-blue-100"
              : "border-gray-300 bg-white text-gray-800 hover:border-blue-300 hover:bg-blue-50"
          }`}
        >
          ✨ Pretty result
        </button>

        <button
          type="button"
          onClick={() =>
            handleSelectMode(
              "minified",
            )
          }
          disabled={
            disabled ||
            minifiedText.length === 0
          }
          aria-pressed={
            selectedMode ===
            "minified"
          }
          className={`min-h-12 rounded-xl border px-4 py-3 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 ${
            selectedMode ===
            "minified"
              ? "border-blue-500 bg-blue-50 text-blue-800 ring-2 ring-blue-100"
              : "border-gray-300 bg-white text-gray-800 hover:border-blue-300 hover:bg-blue-50"
          }`}
        >
          📦 Minified result
        </button>
      </div>

      <div className="mt-5">
        <label
          htmlFor="xml-formatter-result"
          className="sr-only"
        >
          XML result
        </label>

        <textarea
          id="xml-formatter-result"
          value={resultText}
          onChange={
            handleResultChange
          }
          disabled={disabled}
          placeholder="Processed XML will appear here..."
          spellCheck={false}
          autoCapitalize="off"
          autoCorrect="off"
          wrap="off"
          className="min-h-96 w-full resize-y rounded-2xl border border-gray-300 bg-gray-950 px-4 py-4 font-mono text-sm leading-7 text-gray-100 shadow-inner outline-none transition placeholder:text-gray-500 focus:border-blue-500 focus:ring-4 focus:ring-blue-100 disabled:cursor-not-allowed disabled:opacity-60 sm:min-h-[30rem]"
          aria-describedby="xml-result-counts xml-result-feedback"
        />
      </div>

      <div
        id="xml-result-counts"
        className="mt-4 flex flex-col gap-3 rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between"
      >
        <div className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-gray-600">
          <p>
            <span className="font-semibold text-gray-950">
              {characterCount.toLocaleString()}
            </span>{" "}
            characters
          </p>

          <p>
            <span className="font-semibold text-gray-950">
              {lineCount.toLocaleString()}
            </span>{" "}
            lines
          </p>
        </div>

        <p className="text-sm font-medium text-gray-600">
          Current view:{" "}
          <span className="font-semibold text-gray-950">
            {selectedMode === "pretty"
              ? "Pretty"
              : "Minified"}
          </span>
        </p>
      </div>

      <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
        <button
          type="button"
          onClick={() => {
            void handleCopy();
          }}
          disabled={
            disabled ||
            !hasResult
          }
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <span aria-hidden="true">
            {actionStatus ===
            "copy-success"
              ? "✅"
              : "📋"}
          </span>

          {actionStatus ===
          "copy-success"
            ? "Copied"
            : "Copy result"}
        </button>

        <button
          type="button"
          onClick={
            handleDownloadXml
          }
          disabled={
            disabled ||
            !hasResult
          }
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-gray-300 bg-white px-4 py-2.5 text-sm font-semibold text-gray-800 transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <span aria-hidden="true">
            ⬇️
          </span>

          Download XML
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
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-gray-300 bg-white px-4 py-2.5 text-sm font-semibold text-gray-800 transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <span aria-hidden="true">
            📄
          </span>

          Download TXT
        </button>

        <button
          type="button"
          onClick={
            handleRestoreGeneratedResult
          }
          disabled={
            disabled ||
            generatedText.length === 0 ||
            resultText === generatedText
          }
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-amber-300 bg-white px-4 py-2.5 text-sm font-semibold text-amber-800 transition hover:bg-amber-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <span aria-hidden="true">
            ↺
          </span>

          Restore generated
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
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-red-200 bg-white px-4 py-2.5 text-sm font-semibold text-red-700 transition hover:border-red-300 hover:bg-red-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <span aria-hidden="true">
            🗑️
          </span>

          Clear
        </button>
      </div>

      <div
        id="xml-result-feedback"
        aria-live="polite"
        className="mt-4 space-y-3"
      >
        {actionStatus ===
          "copy-success" && (
          <div
            role="status"
            className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3"
          >
            <p className="text-sm font-semibold text-emerald-950">
              XML copied successfully
            </p>

            <p className="mt-1 text-sm leading-6 text-emerald-800">
              The current edited result was
              copied to the clipboard.
            </p>
          </div>
        )}

        {actionStatus ===
          "copy-error" && (
          <div
            role="alert"
            className="rounded-xl border border-red-200 bg-red-50 px-4 py-3"
          >
            <p className="text-sm font-semibold text-red-950">
              XML could not be copied
            </p>

            <p className="mt-1 text-sm leading-6 text-red-800">
              Select the result manually
              and use Ctrl + C.
            </p>
          </div>
        )}

        {actionStatus ===
          "download-success" && (
          <div
            role="status"
            className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3"
          >
            <p className="text-sm font-semibold text-emerald-950">
              Download started
            </p>

            <p className="mt-1 text-sm leading-6 text-emerald-800">
              The current edited XML result
              is being downloaded.
            </p>
          </div>
        )}

        {actionStatus ===
          "download-error" && (
          <div
            role="alert"
            className="rounded-xl border border-red-200 bg-red-50 px-4 py-3"
          >
            <p className="text-sm font-semibold text-red-950">
              Download could not start
            </p>

            <p className="mt-1 text-sm leading-6 text-red-800">
              Check browser download
              permissions and try again.
            </p>
          </div>
        )}
      </div>

      <div className="mt-5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-4">
        <p className="text-sm font-semibold text-amber-950">
          Statistics and tree view use the
          last processed XML
        </p>

        <p className="mt-1 text-sm leading-6 text-amber-800">
          Manual edits in this result editor
          are used for copy and download
          actions. Process edited XML again
          to refresh validation, statistics
          and tree data.
        </p>
      </div>
    </section>
  );
}