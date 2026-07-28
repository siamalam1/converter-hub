"use client";

import {
  useEffect,
  useId,
  useMemo,
  useState,
} from "react";

import {
  REMOVE_DUPLICATE_LINES_MAX_TEXT_LENGTH,
} from "@/lib/text/remove-duplicate-lines-constants";

type DuplicateLinesExtractedTextProps = {
  text: string;

  onTextChange: (
    value: string,
  ) => void;

  warnings?: string[];

  disabled?: boolean;

  isProcessing?: boolean;

  sourceLabel?: string;
};

type CopyStatus =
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
      "Clipboard API is unavailable.",
    );
  }

  const temporaryTextarea =
    document.createElement(
      "textarea",
    );

  temporaryTextarea.value =
    value;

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

  const copied =
    document.execCommand("copy");

  document.body.removeChild(
    temporaryTextarea,
  );

  if (!copied) {
    throw new Error(
      "The extracted text could not be copied.",
    );
  }
}

export default function DuplicateLinesExtractedText({
  text,
  onTextChange,
  warnings = [],
  disabled = false,
  isProcessing = false,
  sourceLabel = "uploaded file",
}: DuplicateLinesExtractedTextProps) {
  const textareaId = useId();
  const helpId = useId();
  const statusId = useId();

  const [
    copyStatus,
    setCopyStatus,
  ] = useState<CopyStatus>(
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

  const remainingCharacters =
    Math.max(
      0,
      REMOVE_DUPLICATE_LINES_MAX_TEXT_LENGTH -
        characterCount,
    );

  const hasText =
    normalizedText.trim().length > 0;

  const isInteractionDisabled =
    disabled || isProcessing;

  const isAtLimit =
    remainingCharacters === 0;

  const isNearLimit =
    remainingCharacters <=
    10_000;

  useEffect(() => {
    if (copyStatus === "idle") {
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
      onTextChange(nextValue);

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

  const handleClear = () => {
    if (
      !hasText ||
      isInteractionDisabled
    ) {
      return;
    }

    onTextChange("");
    setCopyStatus("idle");
  };

  return (
    <section
      aria-labelledby="duplicate-lines-extracted-text-heading"
      className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-blue-600">
            Extracted content
          </p>

          <h2
            id="duplicate-lines-extracted-text-heading"
            className="mt-1 text-lg font-semibold text-gray-950"
          >
            Review extracted lines
          </h2>

          <p
            id={helpId}
            className="mt-1 max-w-3xl text-sm leading-6 text-gray-600"
          >
            Review and edit the text
            extracted from the{" "}
            {sourceLabel}. Duplicate
            detection will use the edited
            version shown below.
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
              : "Copy text"}
          </button>

          <button
            type="button"
            onClick={handleClear}
            disabled={
              !hasText ||
              isInteractionDisabled
            }
            className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border border-red-200 bg-white px-4 py-2 text-sm font-semibold text-red-700 transition hover:border-red-300 hover:bg-red-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <span aria-hidden="true">
              🧹
            </span>

            Clear text
          </button>
        </div>
      </div>

      {isProcessing ? (
        <div
          role="status"
          aria-live="polite"
          className="mt-6 rounded-2xl border border-blue-200 bg-blue-50 px-5 py-12 text-center"
        >
          <span
            aria-hidden="true"
            className="mx-auto flex h-14 w-14 animate-pulse items-center justify-center rounded-full bg-white text-2xl shadow-sm"
          >
            ⚙️
          </span>

          <p className="mt-4 text-sm font-semibold text-blue-950">
            Extracting text…
          </p>

          <p className="mt-1 text-sm leading-6 text-blue-800">
            The editable line preview
            will appear after the file
            has been processed.
          </p>
        </div>
      ) : (
        <>
          <label
            htmlFor={textareaId}
            className="sr-only"
          >
            Extracted text containing
            possible duplicate lines
          </label>

          <div className="relative mt-6">
            <textarea
              id={textareaId}
              value={normalizedText}
              onChange={
                handleTextChange
              }
              disabled={disabled}
              placeholder="Extracted text will appear here."
              spellCheck={false}
              aria-describedby={`${helpId} ${statusId}`}
              className="min-h-96 w-full resize-y rounded-2xl border border-gray-300 bg-gray-50 px-4 py-4 font-mono text-sm leading-7 text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-100 disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-500"
            />

            {!hasText && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 flex items-center justify-center px-6"
              >
                <div className="max-w-md text-center">
                  <span className="text-4xl">
                    📝
                  </span>

                  <p className="mt-3 text-sm font-semibold text-gray-700">
                    No extracted text yet
                  </p>

                  <p className="mt-1 text-sm leading-6 text-gray-500">
                    Select a supported
                    document or image to
                    extract line-based
                    content.
                  </p>
                </div>
              </div>
            )}
          </div>
        </>
      )}

      <div
        id={statusId}
        className="mt-3 flex flex-col gap-3 text-sm sm:flex-row sm:items-center sm:justify-between"
      >
        <p className="text-gray-600">
          Corrections made here are used
          in the duplicate-line result.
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

          <span
            aria-hidden="true"
            className="hidden text-gray-300 sm:inline"
          >
            •
          </span>

          <p
            aria-live="polite"
            className={`font-semibold ${
              isAtLimit
                ? "text-red-700"
                : isNearLimit
                  ? "text-amber-700"
                  : "text-gray-600"
            }`}
          >
            {remainingCharacters.toLocaleString()}{" "}
            remaining
          </p>
        </div>
      </div>

      {copyStatus === "error" && (
        <div
          role="alert"
          className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3"
        >
          <p className="text-sm font-semibold text-red-950">
            The extracted text could not
            be copied.
          </p>

          <p className="mt-1 text-sm leading-6 text-red-800">
            Select the text manually and
            use your device&apos;s copy
            command.
          </p>
        </div>
      )}

      {warnings.length > 0 && (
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
                Review the extracted text
              </p>

              <ul className="mt-2 space-y-2 text-sm leading-6 text-amber-900">
                {warnings.map(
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

      {isAtLimit && (
        <div
          role="alert"
          className="mt-5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3"
        >
          <p className="text-sm font-semibold text-amber-950">
            Maximum text length reached
          </p>

          <p className="mt-1 text-sm leading-6 text-amber-900">
            Extracted text is limited to{" "}
            {REMOVE_DUPLICATE_LINES_MAX_TEXT_LENGTH.toLocaleString()}{" "}
            Unicode characters.
          </p>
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

          <div>
            <p className="text-sm font-semibold text-blue-950">
              Line structure may need review
            </p>

            <p className="mt-1 text-sm leading-6 text-blue-900">
              PDF, DOCX, spreadsheet, and
              OCR extraction can create
              line breaks differently from
              the original visual layout.
              Adjust the preview before
              removing duplicates when
              needed.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}