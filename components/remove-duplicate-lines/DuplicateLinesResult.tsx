"use client";

import {
  useEffect,
  useId,
  useMemo,
  useState,
} from "react";

import {
  REMOVE_DUPLICATE_LINES_DOWNLOAD_FILENAME,
  REMOVE_DUPLICATE_LINES_MAX_TEXT_LENGTH,
} from "@/lib/text/remove-duplicate-lines-constants";

type DuplicateLinesResultProps = {
  text: string;

  onTextChange: (
    value: string,
  ) => void;

  onClear: () => void;

  disabled?: boolean;

  isProcessing?: boolean;

  hasProcessedResult?: boolean;
};

type CopyStatus =
  | "idle"
  | "success"
  | "error";

type DownloadStatus =
  | "idle"
  | "success"
  | "error";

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

function truncateUnicodeText(
  value: string,
  maximumLength: number,
): string {
  return Array.from(value)
    .slice(0, maximumLength)
    .join("");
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
      "Clipboard API is unavailable.",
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

  temporaryTextarea.style.left =
    "-9999px";

  temporaryTextarea.style.opacity =
    "0";

  document.body.appendChild(
    temporaryTextarea,
  );

  temporaryTextarea.select();

  const copied =
    document.execCommand("copy");

  document.body.removeChild(
    temporaryTextarea,
  );

  if (!copied) {
    throw new Error(
      "The result could not be copied.",
    );
  }
}

function downloadTextFile(
  value: string,
  filename: string,
): void {
  if (
    typeof window === "undefined" ||
    typeof document === "undefined"
  ) {
    throw new Error(
      "File downloading is unavailable.",
    );
  }

  const blob = new Blob(
    [value],
    {
      type: "text/plain;charset=utf-8",
    },
  );

  const objectUrl =
    URL.createObjectURL(blob);

  const downloadLink =
    document.createElement("a");

  downloadLink.href =
    objectUrl;

  downloadLink.download =
    filename;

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

export default function DuplicateLinesResult({
  text,
  onTextChange,
  onClear,
  disabled = false,
  isProcessing = false,
  hasProcessedResult = false,
}: DuplicateLinesResultProps) {
  const textareaId = useId();
  const helpId = useId();
  const statusId = useId();

  const [
    copyStatus,
    setCopyStatus,
  ] = useState<CopyStatus>(
    "idle",
  );

  const [
    downloadStatus,
    setDownloadStatus,
  ] = useState<DownloadStatus>(
    "idle",
  );

  const normalizedText =
    useMemo(
      () =>
        normalizeLineEndings(
          text,
        ),
      [text],
    );

  const characterCount =
    useMemo(
      () =>
        countUnicodeCharacters(
          normalizedText,
        ),
      [normalizedText],
    );

  const lineCount =
    useMemo(
      () =>
        countLines(
          normalizedText,
        ),
      [normalizedText],
    );

  const hasText =
    normalizedText.length > 0;

  const isInteractionDisabled =
    disabled || isProcessing;

  useEffect(() => {
    if (
      copyStatus === "idle"
    ) {
      return;
    }

    const timeoutId =
      window.setTimeout(() => {
        setCopyStatus("idle");
      }, 2500);

    return () => {
      window.clearTimeout(
        timeoutId,
      );
    };
  }, [copyStatus]);

  useEffect(() => {
    if (
      downloadStatus === "idle"
    ) {
      return;
    }

    const timeoutId =
      window.setTimeout(() => {
        setDownloadStatus(
          "idle",
        );
      }, 2500);

    return () => {
      window.clearTimeout(
        timeoutId,
      );
    };
  }, [downloadStatus]);

  const handleTextChange = (
    event: React.ChangeEvent<HTMLTextAreaElement>,
  ) => {
    const nextValue =
      normalizeLineEndings(
        event.target.value,
      );

    if (
      countUnicodeCharacters(
        nextValue,
      ) <=
      REMOVE_DUPLICATE_LINES_MAX_TEXT_LENGTH
    ) {
      onTextChange(
        nextValue,
      );

      return;
    }

    onTextChange(
      truncateUnicodeText(
        nextValue,
        REMOVE_DUPLICATE_LINES_MAX_TEXT_LENGTH,
      ),
    );
  };

  const handleCopy = async () => {
    if (
      !hasText ||
      isInteractionDisabled
    ) {
      return;
    }

    try {
      await copyTextToClipboard(
        normalizedText,
      );

      setCopyStatus(
        "success",
      );
    } catch {
      setCopyStatus(
        "error",
      );
    }
  };

  const handleDownload = () => {
    if (
      !hasText ||
      isInteractionDisabled
    ) {
      return;
    }

    try {
      downloadTextFile(
        normalizedText,
        REMOVE_DUPLICATE_LINES_DOWNLOAD_FILENAME,
      );

      setDownloadStatus(
        "success",
      );
    } catch {
      setDownloadStatus(
        "error",
      );
    }
  };

  const handleClear = () => {
    if (
      isInteractionDisabled ||
      (!hasText &&
        !hasProcessedResult)
    ) {
      return;
    }

    onClear();

    setCopyStatus("idle");
    setDownloadStatus("idle");
  };

  return (
    <section
      aria-labelledby="duplicate-lines-result-heading"
      className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-blue-600">
            Processed output
          </p>

          <h2
            id="duplicate-lines-result-heading"
            className="mt-1 text-lg font-semibold text-gray-950"
          >
            Unique line result
          </h2>

          <p
            id={helpId}
            className="mt-1 max-w-3xl text-sm leading-6 text-gray-600"
          >
            Review, edit, copy, or
            download the final text after
            duplicate and empty-line
            settings have been applied.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleCopy}
            disabled={
              !hasText ||
              isInteractionDisabled
            }
            className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2 text-sm font-semibold text-gray-700 transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <span aria-hidden="true">
              {copyStatus ===
              "success"
                ? "✅"
                : "📋"}
            </span>

            {copyStatus ===
            "success"
              ? "Copied"
              : "Copy result"}
          </button>

          <button
            type="button"
            onClick={
              handleDownload
            }
            disabled={
              !hasText ||
              isInteractionDisabled
            }
            className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:bg-blue-300"
          >
            <span aria-hidden="true">
              {downloadStatus ===
              "success"
                ? "✅"
                : "⬇️"}
            </span>

            {downloadStatus ===
            "success"
              ? "Downloaded"
              : "Download TXT"}
          </button>

          <button
            type="button"
            onClick={handleClear}
            disabled={
              isInteractionDisabled ||
              (!hasText &&
                !hasProcessedResult)
            }
            className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border border-red-200 bg-white px-4 py-2 text-sm font-semibold text-red-700 transition hover:border-red-300 hover:bg-red-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <span aria-hidden="true">
              🧹
            </span>

            Clear result
          </button>
        </div>
      </div>

      {isProcessing ? (
        <div
          role="status"
          aria-live="polite"
          className="mt-6 rounded-2xl border border-blue-200 bg-blue-50 px-5 py-14 text-center"
        >
          <span
            aria-hidden="true"
            className="mx-auto flex h-14 w-14 animate-pulse items-center justify-center rounded-full bg-white text-2xl shadow-sm"
          >
            ⚙️
          </span>

          <p className="mt-4 text-sm font-semibold text-blue-950">
            Building the unique-line result…
          </p>

          <p className="mx-auto mt-1 max-w-lg text-sm leading-6 text-blue-800">
            Duplicate groups, preserved
            occurrences, output order, and
            summary statistics are being
            calculated.
          </p>
        </div>
      ) : hasProcessedResult ? (
        <>
          <label
            htmlFor={textareaId}
            className="sr-only"
          >
            Processed unique-line result
          </label>

          <textarea
            id={textareaId}
            value={normalizedText}
            onChange={
              handleTextChange
            }
            disabled={disabled}
            placeholder="The processed result is empty."
            spellCheck={false}
            aria-describedby={`${helpId} ${statusId}`}
            className="mt-6 min-h-96 w-full resize-y rounded-2xl border border-gray-300 bg-gray-50 px-4 py-4 font-mono text-sm leading-7 text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-100 disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-500"
          />

          {!hasText && (
            <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-4">
              <div className="flex items-start gap-3">
                <span
                  aria-hidden="true"
                  className="mt-0.5 text-lg"
                >
                  ℹ️
                </span>

                <div>
                  <p className="text-sm font-semibold text-amber-950">
                    The final result is
                    empty
                  </p>

                  <p className="mt-1 text-sm leading-6 text-amber-900">
                    All lines may have
                    been empty, or the
                    result was manually
                    cleared after
                    processing.
                  </p>
                </div>
              </div>
            </div>
          )}
        </>
      ) : (
        <div className="mt-6 rounded-2xl border border-dashed border-gray-300 bg-gray-50 px-5 py-14 text-center">
          <span
            aria-hidden="true"
            className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-white text-2xl shadow-sm"
          >
            📝
          </span>

          <p className="mt-4 text-sm font-semibold text-gray-800">
            No processed result yet
          </p>

          <p className="mx-auto mt-1 max-w-lg text-sm leading-6 text-gray-600">
            Enter text or extract it from
            a file, choose your comparison
            options, and run duplicate-line
            processing.
          </p>
        </div>
      )}

      <div
        id={statusId}
        className="mt-3 flex flex-col gap-3 text-sm sm:flex-row sm:items-center sm:justify-between"
      >
        <p className="text-gray-600">
          Manual edits affect copied and
          downloaded output only.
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

      {copyStatus === "error" && (
        <div
          role="alert"
          className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3"
        >
          <p className="text-sm font-semibold text-red-950">
            The result could not be copied.
          </p>

          <p className="mt-1 text-sm leading-6 text-red-800">
            Select the result manually and
            use your device&apos;s copy
            command.
          </p>
        </div>
      )}

      {downloadStatus ===
        "error" && (
        <div
          role="alert"
          className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3"
        >
          <p className="text-sm font-semibold text-red-950">
            The text file could not be
            downloaded.
          </p>

          <p className="mt-1 text-sm leading-6 text-red-800">
            Copy the result and save it
            manually in a text editor.
          </p>
        </div>
      )}

      {hasProcessedResult &&
        hasText && (
          <div className="mt-5 rounded-xl border border-green-100 bg-green-50 px-4 py-4">
            <div className="flex items-start gap-3">
              <span
                aria-hidden="true"
                className="mt-0.5 text-lg"
              >
                ✅
              </span>

              <div>
                <p className="text-sm font-semibold text-green-950">
                  Result ready
                </p>

                <p className="mt-1 text-sm leading-6 text-green-900">
                  The current output can
                  be copied or downloaded
                  as{" "}
                  <span className="font-semibold">
                    {
                      REMOVE_DUPLICATE_LINES_DOWNLOAD_FILENAME
                    }
                  </span>
                  .
                </p>
              </div>
            </div>
          </div>
        )}
    </section>
  );
}