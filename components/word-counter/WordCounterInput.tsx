"use client";

import {
  useEffect,
  useId,
  useState,
} from "react";

import {
  WORD_COUNTER_MAX_TEXT_LENGTH,
} from "@/lib/text/word-counter-constants";

type WordCounterInputProps = {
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
  | "error";

const SAMPLE_TEXT = `Writing clear and useful content requires more than simply choosing the right words. Strong writing also depends on sentence structure, paragraph flow, vocabulary variety, and readability.

A word counter helps writers understand the length and structure of their content. It can be useful for articles, essays, assignments, reports, social media posts, speeches, and search engine optimisation.

Paste your own text here to analyse words, characters, sentences, paragraphs, keyword density, reading time, and other detailed statistics.`;

function getUnicodeCharacterCount(
  value: string,
): number {
  return Array.from(value).length;
}

function truncateText(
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

export default function WordCounterInput({
  text,
  onTextChange,
  disabled = false,
  placeholder =
    "Type or paste your text here...",
}: WordCounterInputProps) {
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
    getUnicodeCharacterCount(
      text,
    );

  const remainingCharacters =
    Math.max(
      0,
      WORD_COUNTER_MAX_TEXT_LENGTH -
        characterCount,
    );

  const hasText =
    text.length > 0;

  const isNearLimit =
    remainingCharacters <= 1000;

  const isAtLimit =
    remainingCharacters === 0;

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
      }, 2500);

    return () => {
      window.clearTimeout(
        timeoutId,
      );
    };
  }, [clipboardStatus]);

  const handleTextChange = (
    event: React.ChangeEvent<HTMLTextAreaElement>,
  ) => {
    const nextValue =
      event.target.value;

    const nextCharacterCount =
      getUnicodeCharacterCount(
        nextValue,
      );

    if (
      nextCharacterCount <=
      WORD_COUNTER_MAX_TEXT_LENGTH
    ) {
      onTextChange(nextValue);

      return;
    }

    onTextChange(
      truncateText(
        nextValue,
        WORD_COUNTER_MAX_TEXT_LENGTH,
      ),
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

        if (!clipboardText) {
          setClipboardStatus(
            "error",
          );

          return;
        }

        const combinedText =
          text.length > 0
            ? `${text}\n${clipboardText}`
            : clipboardText;

        onTextChange(
          truncateText(
            combinedText,
            WORD_COUNTER_MAX_TEXT_LENGTH,
          ),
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

    onTextChange(
      truncateText(
        SAMPLE_TEXT,
        WORD_COUNTER_MAX_TEXT_LENGTH,
      ),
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
      id="word-counter-panel-text"
      role="tabpanel"
      aria-labelledby="word-counter-tab-text"
      className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-blue-600">
            Text input
          </p>

          <h2 className="mt-1 text-lg font-semibold text-gray-950">
            Write or paste text
          </h2>

          <p
            id={helpId}
            className="mt-1 max-w-2xl text-sm leading-6 text-gray-600"
          >
            Enter text directly to
            calculate words,
            characters, sentences,
            paragraphs, reading time,
            and keyword density.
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
        Text to analyse
      </label>

      <textarea
        id={textareaId}
        value={text}
        onChange={
          handleTextChange
        }
        disabled={disabled}
        maxLength={
          WORD_COUNTER_MAX_TEXT_LENGTH
        }
        placeholder={placeholder}
        spellCheck
        aria-describedby={`${helpId} ${statusId}`}
        className="mt-6 min-h-96 w-full resize-y rounded-2xl border border-gray-300 bg-gray-50 px-4 py-4 text-base leading-7 text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-100 disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-500"
      />

      <div
        id={statusId}
        className="mt-3 flex flex-col gap-2 text-sm sm:flex-row sm:items-center sm:justify-between"
      >
        <p className="text-gray-600">
          Analysis updates
          automatically while you
          type.
        </p>

        <div className="flex flex-wrap items-center gap-3">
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
        aria-label="Text character limit usage"
        aria-valuemin={0}
        aria-valuemax={
          WORD_COUNTER_MAX_TEXT_LENGTH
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
                WORD_COUNTER_MAX_TEXT_LENGTH) *
                100,
            )}%`,
          }}
        />
      </div>

      {clipboardStatus ===
        "error" && (
        <div
          role="alert"
          className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3"
        >
          <p className="text-sm font-semibold text-red-950">
            Clipboard text could not
            be read.
          </p>

          <p className="mt-1 text-sm leading-6 text-red-800">
            Paste text manually inside
            the editor using your
            device&apos;s paste
            command.
          </p>
        </div>
      )}

      {isAtLimit && (
        <div
          role="alert"
          className="mt-5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3"
        >
          <p className="text-sm font-semibold text-amber-950">
            Maximum text length
            reached
          </p>

          <p className="mt-1 text-sm leading-6 text-amber-900">
            The editor supports up to{" "}
            {WORD_COUNTER_MAX_TEXT_LENGTH.toLocaleString()}{" "}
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
            🔒
          </span>

          <div>
            <p className="text-sm font-semibold text-blue-950">
              Local text analysis
            </p>

            <p className="mt-1 text-sm leading-6 text-blue-900">
              The current Word Counter
              analyses text directly in
              the browser and does not
              require a text-upload API.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}