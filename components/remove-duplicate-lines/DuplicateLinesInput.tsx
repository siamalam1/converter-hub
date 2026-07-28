"use client";

import {
  useEffect,
  useId,
  useMemo,
  useState,
} from "react";

import {
  REMOVE_DUPLICATE_LINES_MAX_TEXT_LENGTH,
  REMOVE_DUPLICATE_LINES_SAMPLE_TEXT,
} from "@/lib/text/remove-duplicate-lines-constants";

type DuplicateLinesInputProps = {
  text: string;

  onTextChange: (
    value: string,
  ) => void;

  disabled?: boolean;

  placeholder?: string;
};

type ClipboardStatus =
  | "idle"
  | "success"
  | "empty"
  | "error";

function countUnicodeCharacters(
  value: string,
): number {
  return Array.from(value).length;
}

function normalizeLineEndings(
  value: string,
): string {
  return value.replace(
    /\r\n?|\u2028|\u2029/gu,
    "\n",
  );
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

async function readClipboardText(): Promise<string> {
  if (
    typeof navigator ===
      "undefined" ||
    !navigator.clipboard ||
    typeof navigator.clipboard
      .readText !== "function"
  ) {
    throw new Error(
      "Clipboard reading is unavailable.",
    );
  }

  return navigator.clipboard.readText();
}

export default function DuplicateLinesInput({
  text,
  onTextChange,
  disabled = false,
  placeholder =
    "Enter or paste one item per line...",
}: DuplicateLinesInputProps) {
  const textareaId = useId();
  const helpId = useId();
  const statusId = useId();

  const [
    clipboardStatus,
    setClipboardStatus,
  ] = useState<ClipboardStatus>(
    "idle",
  );

  const characterCount =
    useMemo(
      () =>
        countUnicodeCharacters(
          text,
        ),
      [text],
    );

  const lineCount =
    useMemo(
      () =>
        countLines(text),
      [text],
    );

  const remainingCharacters =
    Math.max(
      0,
      REMOVE_DUPLICATE_LINES_MAX_TEXT_LENGTH -
        characterCount,
    );

  const hasText =
    text.length > 0;

  const isAtLimit =
    remainingCharacters === 0;

  const isNearLimit =
    remainingCharacters <=
    10_000;

  useEffect(() => {
    if (
      clipboardStatus === "idle"
    ) {
      return;
    }

    const timeoutId =
      window.setTimeout(() => {
        setClipboardStatus(
          "idle",
        );
      }, 3000);

    return () => {
      window.clearTimeout(
        timeoutId,
      );
    };
  }, [clipboardStatus]);

  const updateTextSafely = (
    value: string,
  ) => {
    const normalizedValue =
      normalizeLineEndings(
        value,
      );

    const nextCharacterCount =
      countUnicodeCharacters(
        normalizedValue,
      );

    if (
      nextCharacterCount <=
      REMOVE_DUPLICATE_LINES_MAX_TEXT_LENGTH
    ) {
      onTextChange(
        normalizedValue,
      );

      return;
    }

    onTextChange(
      truncateUnicodeText(
        normalizedValue,
        REMOVE_DUPLICATE_LINES_MAX_TEXT_LENGTH,
      ),
    );
  };

  const handleTextChange = (
    event: React.ChangeEvent<HTMLTextAreaElement>,
  ) => {
    updateTextSafely(
      event.target.value,
    );
  };

  const handlePasteFromClipboard =
    async () => {
      if (disabled) {
        return;
      }

      try {
        const clipboardText =
          await readClipboardText();

        if (
          clipboardText.length === 0
        ) {
          setClipboardStatus(
            "empty",
          );

          return;
        }

        const combinedText =
          text.length > 0
            ? `${text}\n${clipboardText}`
            : clipboardText;

        updateTextSafely(
          combinedText,
        );

        setClipboardStatus(
          "success",
        );
      } catch {
        setClipboardStatus(
          "error",
        );
      }
    };

  const handleUseSample = () => {
    if (disabled) {
      return;
    }

    updateTextSafely(
      REMOVE_DUPLICATE_LINES_SAMPLE_TEXT,
    );

    setClipboardStatus(
      "idle",
    );
  };

  const handleClear = () => {
    if (
      disabled ||
      !hasText
    ) {
      return;
    }

    onTextChange("");

    setClipboardStatus(
      "idle",
    );
  };

  return (
    <section
      id="duplicate-lines-panel-text"
      role="tabpanel"
      aria-labelledby="duplicate-lines-tab-text"
      className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-blue-600">
            Text input
          </p>

          <h2 className="mt-1 text-lg font-semibold text-gray-950">
            Enter one value per line
          </h2>

          <p
            id={helpId}
            className="mt-1 max-w-2xl text-sm leading-6 text-gray-600"
          >
            Type or paste a list, document
            section, names, URLs, email
            addresses, keywords, records, or
            any other line-based content.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={
              handlePasteFromClipboard
            }
            disabled={disabled}
            className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2 text-sm font-semibold text-gray-700 transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <span aria-hidden="true">
              {clipboardStatus ===
              "success"
                ? "✅"
                : "📋"}
            </span>

            {clipboardStatus ===
            "success"
              ? "Pasted"
              : "Paste"}
          </button>

          <button
            type="button"
            onClick={
              handleUseSample
            }
            disabled={disabled}
            className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2 text-sm font-semibold text-gray-700 transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <span aria-hidden="true">
              ✨
            </span>

            Use sample
          </button>

          <button
            type="button"
            onClick={handleClear}
            disabled={
              disabled ||
              !hasText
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
        Text containing duplicate lines
      </label>

      <textarea
        id={textareaId}
        value={text}
        onChange={
          handleTextChange
        }
        disabled={disabled}
        placeholder={placeholder}
        spellCheck={false}
        aria-describedby={`${helpId} ${statusId}`}
        className="mt-6 min-h-96 w-full resize-y rounded-2xl border border-gray-300 bg-gray-50 px-4 py-4 font-mono text-sm leading-7 text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-100 disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-500"
      />

      <div
        id={statusId}
        className="mt-3 flex flex-col gap-3 text-sm sm:flex-row sm:items-center sm:justify-between"
      >
        <p className="text-gray-600">
          Each line is analysed as one
          separate item.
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

      <div
        role="progressbar"
        aria-label="Input character limit usage"
        aria-valuemin={0}
        aria-valuemax={
          REMOVE_DUPLICATE_LINES_MAX_TEXT_LENGTH
        }
        aria-valuenow={
          characterCount
        }
        className="mt-3 h-2 overflow-hidden rounded-full bg-gray-100"
      >
        <div
          className={`h-full rounded-full transition-[width] ${
            isAtLimit
              ? "bg-red-600"
              : isNearLimit
                ? "bg-amber-500"
                : "bg-blue-600"
          }`}
          style={{
            width: `${Math.min(
              100,
              (characterCount /
                REMOVE_DUPLICATE_LINES_MAX_TEXT_LENGTH) *
                100,
            )}%`,
          }}
        />
      </div>

      {clipboardStatus ===
        "empty" && (
        <div
          role="status"
          className="mt-5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3"
        >
          <p className="text-sm font-semibold text-amber-950">
            Clipboard is empty
          </p>

          <p className="mt-1 text-sm leading-6 text-amber-900">
            Copy some line-based text and
            press the Paste button again.
          </p>
        </div>
      )}

      {clipboardStatus ===
        "error" && (
        <div
          role="alert"
          className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3"
        >
          <p className="text-sm font-semibold text-red-950">
            Clipboard text could not be
            read
          </p>

          <p className="mt-1 text-sm leading-6 text-red-800">
            Paste the content manually
            inside the editor using your
            device&apos;s paste command.
          </p>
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
            The editor supports up to{" "}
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
              Comparison happens line by
              line
            </p>

            <p className="mt-1 text-sm leading-6 text-blue-900">
              Duplicate detection will use
              the selected case,
              whitespace, empty-line, keep,
              and sorting options. Changing
              those options will update the
              processed result.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}