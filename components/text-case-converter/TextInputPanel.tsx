"use client";

import {
  useId,
  useState,
} from "react";

import {
  TEXT_CASE_INPUT_PLACEHOLDER,
  TEXT_CASE_MAX_LENGTH,
} from "@/lib/text/text-case-constants";

import type {
  TextCaseError,
} from "@/lib/text/text-case-types";

type TextInputPanelProps = {
  value: string;
  error?: TextCaseError | null;
  onChange: (value: string) => void;
  onClear: () => void;
  disabled?: boolean;
};

type PasteStatus = {
  message: string;
  isError: boolean;
};

const EMPTY_PASTE_STATUS: PasteStatus = {
  message: "",
  isError: false,
};

const SAMPLE_TEXT =
  "welcome to am converter tools. this online tool helps you change text into different formats. try title case, sentence case, camelCase, snake_case, and more!";

function formatCharacterCount(
  value: number,
): string {
  return value.toLocaleString();
}

export default function TextInputPanel({
  value,
  error = null,
  onChange,
  onClear,
  disabled = false,
}: TextInputPanelProps) {
  const textareaId = useId();
  const descriptionId = useId();
  const countId = useId();
  const errorId = useId();
  const statusId = useId();

  const [pasteStatus, setPasteStatus] =
    useState<PasteStatus>(
      EMPTY_PASTE_STATUS,
    );

  const characterCount =
    Array.from(value).length;

  const remainingCharacters =
    Math.max(
      0,
      TEXT_CASE_MAX_LENGTH -
        characterCount,
    );

  const isNearLimit =
    remainingCharacters <= 5_000;

  const isAtLimit =
    remainingCharacters === 0;

  const describedBy = [
    descriptionId,
    countId,
    error ? errorId : null,
    pasteStatus.message
      ? statusId
      : null,
  ]
    .filter(Boolean)
    .join(" ");

  const updateText = (
    nextValue: string,
  ) => {
    const limitedValue =
      Array.from(nextValue)
        .slice(
          0,
          TEXT_CASE_MAX_LENGTH,
        )
        .join("");

    onChange(limitedValue);

    if (pasteStatus.message) {
      setPasteStatus(
        EMPTY_PASTE_STATUS,
      );
    }
  };

  const handleTextChange = (
    event: React.ChangeEvent<HTMLTextAreaElement>,
  ) => {
    updateText(event.target.value);
  };

  const handlePasteFromClipboard =
    async () => {
      if (
        typeof navigator ===
          "undefined" ||
        !navigator.clipboard ||
        typeof navigator.clipboard
          .readText !== "function"
      ) {
        setPasteStatus({
          message:
            "Clipboard reading is unavailable in this browser.",
          isError: true,
        });

        return;
      }

      try {
        const clipboardText =
          await navigator.clipboard.readText();

        if (!clipboardText) {
          setPasteStatus({
            message:
              "The clipboard does not contain any text.",
            isError: true,
          });

          return;
        }

        const combinedText = value
          ? `${value}${value.endsWith("\n") ? "" : "\n"}${clipboardText}`
          : clipboardText;

        updateText(combinedText);

        setPasteStatus({
          message:
            combinedText.length >
            TEXT_CASE_MAX_LENGTH
              ? `Clipboard text was pasted and limited to ${TEXT_CASE_MAX_LENGTH.toLocaleString()} characters.`
              : "Clipboard text pasted.",
          isError: false,
        });
      } catch {
        setPasteStatus({
          message:
            "Clipboard permission was denied or the text could not be read.",
          isError: true,
        });
      }
    };

  const handleUseSample = () => {
    updateText(SAMPLE_TEXT);

    setPasteStatus({
      message:
        "Sample text added.",
      isError: false,
    });
  };

  const handleClear = () => {
    setPasteStatus(
      EMPTY_PASTE_STATUS,
    );

    onClear();
  };

  return (
    <section
      aria-labelledby={`${textareaId}-heading`}
      className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="max-w-2xl">
          <h2
            id={`${textareaId}-heading`}
            className="text-lg font-semibold text-gray-950"
          >
            Input text
          </h2>

          <p
            id={descriptionId}
            className="mt-1 text-sm leading-6 text-gray-600"
          >
            Type or paste the text that
            you want to convert. Text
            processing happens locally in
            your browser.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => {
              void handlePasteFromClipboard();
            }}
            disabled={disabled}
            className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border border-gray-300 bg-white px-3 py-2 text-sm font-semibold text-gray-700 transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <span aria-hidden="true">
              📋
            </span>

            Paste
          </button>

          <button
            type="button"
            onClick={handleUseSample}
            disabled={disabled}
            className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border border-gray-300 bg-white px-3 py-2 text-sm font-semibold text-gray-700 transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <span aria-hidden="true">
              ✨
            </span>

            Sample
          </button>

          <button
            type="button"
            onClick={handleClear}
            disabled={
              disabled || !value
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

      <div className="mt-6">
        <label
          htmlFor={textareaId}
          className="sr-only"
        >
          Text to convert
        </label>

        <textarea
          id={textareaId}
          value={value}
          rows={12}
          maxLength={
            TEXT_CASE_MAX_LENGTH
          }
          disabled={disabled}
          placeholder={
            TEXT_CASE_INPUT_PLACEHOLDER
          }
          aria-invalid={
            Boolean(error)
          }
          aria-describedby={
            describedBy
          }
          onChange={
            handleTextChange
          }
          className={`min-h-72 w-full resize-y rounded-2xl border bg-white px-4 py-4 text-base leading-7 text-gray-950 outline-none transition placeholder:text-gray-400 focus:ring-2 disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-500 ${
            error
              ? "border-red-300 focus:border-red-500 focus:ring-red-100"
              : "border-gray-300 focus:border-blue-500 focus:ring-blue-100"
          }`}
        />
      </div>

      <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <p
          id={countId}
          className={`text-sm font-medium ${
            isAtLimit
              ? "text-red-700"
              : isNearLimit
                ? "text-amber-700"
                : "text-gray-600"
          }`}
        >
          {formatCharacterCount(
            characterCount,
          )}{" "}
          /{" "}
          {formatCharacterCount(
            TEXT_CASE_MAX_LENGTH,
          )}{" "}
          characters
        </p>

        <p
          aria-live="polite"
          className={`text-sm ${
            isAtLimit
              ? "font-semibold text-red-700"
              : isNearLimit
                ? "font-medium text-amber-700"
                : "text-gray-500"
          }`}
        >
          {isAtLimit
            ? "Character limit reached"
            : `${formatCharacterCount(
                remainingCharacters,
              )} remaining`}
        </p>
      </div>

      {error && (
        <div
          id={errorId}
          role="alert"
          className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3"
        >
          <div className="flex items-start gap-3">
            <span
              aria-hidden="true"
              className="mt-0.5 text-lg"
            >
              ⚠️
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
            </div>
          </div>
        </div>
      )}

      <p
        id={statusId}
        role="status"
        aria-live="polite"
        className={`mt-3 min-h-5 text-sm font-medium ${
          pasteStatus.isError
            ? "text-red-700"
            : "text-green-700"
        }`}
      >
        {pasteStatus.message}
      </p>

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
              Local text processing
            </p>

            <p className="mt-1 text-sm leading-6 text-blue-900">
              Input text will be processed
              by the Text Case Converter
              inside the browser and does
              not require an external API
              request.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
