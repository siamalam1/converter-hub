"use client";

import {
  useEffect,
  useId,
  useState,
} from "react";

type ExtractedTextPreviewProps = {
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

function getCharacterCount(
  value: string,
): number {
  return Array.from(value).length;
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
      "The text could not be copied.",
    );
  }
}

export default function ExtractedTextPreview({
  text,
  onTextChange,
  warnings = [],
  disabled = false,
  isProcessing = false,
  sourceLabel = "uploaded file",
}: ExtractedTextPreviewProps) {
  const textareaId = useId();
  const helpId = useId();
  const statusId = useId();

  const [
    copyStatus,
    setCopyStatus,
  ] = useState<CopyStatus>("idle");

  const characterCount =
    getCharacterCount(text);

  const hasText =
    text.trim().length > 0;

  const isInteractionDisabled =
    disabled || isProcessing;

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

  const handleCopy = async () => {
    if (
      !hasText ||
      isInteractionDisabled
    ) {
      return;
    }

    try {
      await copyTextToClipboard(
        text,
      );

      setCopyStatus("success");
    } catch {
      setCopyStatus("error");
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
      aria-labelledby="extracted-text-preview-heading"
      className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-blue-600">
            Extracted content
          </p>

          <h2
            id="extracted-text-preview-heading"
            className="mt-1 text-lg font-semibold text-gray-950"
          >
            Extracted text preview
          </h2>

          <p
            id={helpId}
            className="mt-1 text-sm leading-6 text-gray-600"
          >
            Review and edit the text
            extracted from the{" "}
            {sourceLabel}. Changes are
            included in the word-count
            analysis.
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
          className="mt-6 rounded-2xl border border-blue-200 bg-blue-50 px-5 py-10 text-center"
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
            The preview will appear
            after the file has been
            processed.
          </p>
        </div>
      ) : (
        <>
          <label
            htmlFor={textareaId}
            className="sr-only"
          >
            Extracted text
          </label>

          <div className="relative mt-6">
            <textarea
              id={textareaId}
              value={text}
              onChange={(event) =>
                onTextChange(
                  event.target.value,
                )
              }
              disabled={disabled}
              aria-describedby={`${helpId} ${statusId}`}
              placeholder="Extracted text will appear here."
              spellCheck
              className="min-h-80 w-full resize-y rounded-2xl border border-gray-300 bg-gray-50 px-4 py-4 font-mono text-sm leading-7 text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-100 disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-500 sm:min-h-96"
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
                    Select and process a
                    supported document or
                    image to display its
                    text here.
                  </p>
                </div>
              </div>
            )}
          </div>
        </>
      )}

      <div
        id={statusId}
        className="mt-3 flex flex-col gap-2 text-sm text-gray-600 sm:flex-row sm:items-center sm:justify-between"
      >
        <p>
          You can edit the extracted
          content before analysis.
        </p>

        <p
          aria-live="polite"
          className="font-semibold text-gray-800"
        >
          {characterCount.toLocaleString()}{" "}
          character
          {characterCount === 1
            ? ""
            : "s"}
        </p>
      </div>

      {copyStatus === "error" && (
        <div
          role="alert"
          className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3"
        >
          <p className="text-sm font-semibold text-red-950">
            The text could not be copied.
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
              Editing affects the results
            </p>

            <p className="mt-1 text-sm leading-6 text-blue-900">
              Any correction, deletion, or
              addition made in this preview
              will automatically be used by
              the Word Counter analysis.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}