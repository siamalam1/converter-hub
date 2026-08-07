"use client";

import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";

import {
  JSON_FORMATTER_MAX_INPUT_LENGTH,
  JSON_FORMATTER_SAMPLE_JSON,
} from "@/lib/json/json-formatter-constants";

type JsonInputProps = {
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

async function readClipboardText(): Promise<string> {
  if (
    typeof navigator === "undefined" ||
    !navigator.clipboard ||
    typeof navigator.clipboard.readText !==
      "function"
  ) {
    throw new Error(
      "Clipboard reading is unavailable.",
    );
  }

  return navigator.clipboard.readText();
}

function getSelectedLineRange(
  value: string,
  selectionStart: number,
  selectionEnd: number,
): {
  lineStart: number;
  lineEnd: number;
} {
  const lineStart =
    value.lastIndexOf(
      "\n",
      Math.max(
        0,
        selectionStart - 1,
      ),
    ) + 1;

  const nextLineBreak =
    value.indexOf(
      "\n",
      selectionEnd,
    );

  const lineEnd =
    nextLineBreak === -1
      ? value.length
      : nextLineBreak;

  return {
    lineStart,
    lineEnd,
  };
}

function indentSelectedLines({
  value,
  selectionStart,
  selectionEnd,
  indentation,
}: {
  value: string;
  selectionStart: number;
  selectionEnd: number;
  indentation: string;
}): {
  value: string;
  selectionStart: number;
  selectionEnd: number;
} {
  const {
    lineStart,
    lineEnd,
  } = getSelectedLineRange(
    value,
    selectionStart,
    selectionEnd,
  );

  const selectedBlock =
    value.slice(
      lineStart,
      lineEnd,
    );

  const indentedBlock =
    selectedBlock
      .split("\n")
      .map(
        (line) =>
          `${indentation}${line}`,
      )
      .join("\n");

  const lineCount =
    selectedBlock.split(
      "\n",
    ).length;

  const nextValue =
    `${value.slice(
      0,
      lineStart,
    )}${indentedBlock}${value.slice(
      lineEnd,
    )}`;

  return {
    value: nextValue,

    selectionStart:
      selectionStart +
      indentation.length,

    selectionEnd:
      selectionEnd +
      indentation.length *
        lineCount,
  };
}

function outdentSelectedLines({
  value,
  selectionStart,
  selectionEnd,
  indentation,
}: {
  value: string;
  selectionStart: number;
  selectionEnd: number;
  indentation: string;
}): {
  value: string;
  selectionStart: number;
  selectionEnd: number;
} {
  const {
    lineStart,
    lineEnd,
  } = getSelectedLineRange(
    value,
    selectionStart,
    selectionEnd,
  );

  const selectedBlock =
    value.slice(
      lineStart,
      lineEnd,
    );

  let removedBeforeSelection = 0;
  let removedInsideSelection = 0;
  let currentOffset = lineStart;

  const outdentedLines =
    selectedBlock
      .split("\n")
      .map((line) => {
        let removedLength = 0;

        if (
          line.startsWith(
            indentation,
          )
        ) {
          removedLength =
            indentation.length;
        } else if (
          line.startsWith("\t")
        ) {
          removedLength = 1;
        } else {
          const leadingSpaces =
            line.match(/^ +/u)?.[0]
              .length ?? 0;

          removedLength =
            Math.min(
              leadingSpaces,
              indentation.length,
            );
        }

        if (
          currentOffset <
          selectionStart
        ) {
          removedBeforeSelection +=
            removedLength;
        }

        if (
          currentOffset <
          selectionEnd
        ) {
          removedInsideSelection +=
            removedLength;
        }

        currentOffset +=
          line.length + 1;

        return line.slice(
          removedLength,
        );
      });

  const outdentedBlock =
    outdentedLines.join("\n");

  const nextValue =
    `${value.slice(
      0,
      lineStart,
    )}${outdentedBlock}${value.slice(
      lineEnd,
    )}`;

  return {
    value: nextValue,

    selectionStart:
      Math.max(
        lineStart,
        selectionStart -
          removedBeforeSelection,
      ),

    selectionEnd:
      Math.max(
        lineStart,
        selectionEnd -
          removedInsideSelection,
      ),
  };
}

export default function JsonInput({
  text,
  onTextChange,
  disabled = false,
  placeholder =
    'Enter or paste JSON, for example {"name":"AM Converter Tools"}',
}: JsonInputProps) {
  const textareaId = useId();
  const helpId = useId();
  const statusId = useId();

  const textareaRef =
    useRef<HTMLTextAreaElement | null>(
      null,
    );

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
      JSON_FORMATTER_MAX_INPUT_LENGTH -
        characterCount,
    );

  const hasText =
    text.length > 0;

  const isAtLimit =
    remainingCharacters === 0;

  const isNearLimit =
    remainingCharacters <=
    20_000;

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
      JSON_FORMATTER_MAX_INPUT_LENGTH
    ) {
      onTextChange(
        normalizedValue,
      );

      return;
    }

    onTextChange(
      truncateUnicodeText(
        normalizedValue,
        JSON_FORMATTER_MAX_INPUT_LENGTH,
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

        updateTextSafely(
          clipboardText,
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
      JSON_FORMATTER_SAMPLE_JSON,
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

  const handleKeyDown = (
    event: React.KeyboardEvent<HTMLTextAreaElement>,
  ) => {
    if (
      event.key !== "Tab" ||
      disabled
    ) {
      return;
    }

    event.preventDefault();

    const textarea =
      event.currentTarget;

    const selectionStart =
      textarea.selectionStart;

    const selectionEnd =
      textarea.selectionEnd;

    const indentation =
      "  ";

    if (
      selectionStart ===
        selectionEnd &&
      !event.shiftKey
    ) {
      const nextValue =
        `${text.slice(
          0,
          selectionStart,
        )}${indentation}${text.slice(
          selectionEnd,
        )}`;

      updateTextSafely(
        nextValue,
      );

      window.requestAnimationFrame(
        () => {
          textareaRef.current?.setSelectionRange(
            selectionStart +
              indentation.length,
            selectionStart +
              indentation.length,
          );
        },
      );

      return;
    }

    const selectionResult =
      event.shiftKey
        ? outdentSelectedLines({
            value: text,
            selectionStart,
            selectionEnd,
            indentation,
          })
        : indentSelectedLines({
            value: text,
            selectionStart,
            selectionEnd,
            indentation,
          });

    updateTextSafely(
      selectionResult.value,
    );

    window.requestAnimationFrame(
      () => {
        textareaRef.current?.setSelectionRange(
          selectionResult.selectionStart,
          selectionResult.selectionEnd,
        );
      },
    );
  };

  return (
    <section
      aria-labelledby="json-input-heading"
      className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-blue-600">
            JSON input
          </p>

          <h2
            id="json-input-heading"
            className="mt-1 text-lg font-semibold text-gray-950"
          >
            Enter or paste JSON
          </h2>

          <p
            id={helpId}
            className="mt-1 max-w-3xl text-sm leading-6 text-gray-600"
          >
            Add JSON directly in the editor.
            Use Tab to indent selected lines
            and Shift + Tab to remove
            indentation.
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
        JSON source editor
      </label>

      <textarea
        ref={textareaRef}
        id={textareaId}
        value={text}
        onChange={
          handleTextChange
        }
        onKeyDown={
          handleKeyDown
        }
        disabled={disabled}
        placeholder={placeholder}
        spellCheck={false}
        autoCapitalize="off"
        autoCorrect="off"
        aria-describedby={`${helpId} ${statusId}`}
        className="mt-6 min-h-[32rem] w-full resize-y rounded-2xl border border-gray-300 bg-gray-950 px-4 py-4 font-mono text-sm leading-7 text-gray-100 outline-none transition placeholder:text-gray-500 focus:border-blue-500 focus:ring-4 focus:ring-blue-100 disabled:cursor-not-allowed disabled:bg-gray-800 disabled:text-gray-500"
      />

      <div
        id={statusId}
        className="mt-3 flex flex-col gap-3 text-sm sm:flex-row sm:items-center sm:justify-between"
      >
        <p className="text-gray-600">
          JSON validation runs when the
          formatter processes the current
          editor content.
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
        aria-label="JSON input character limit usage"
        aria-valuemin={0}
        aria-valuemax={
          JSON_FORMATTER_MAX_INPUT_LENGTH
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
                JSON_FORMATTER_MAX_INPUT_LENGTH) *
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
            Copy JSON text and press the
            Paste button again.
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
            Clipboard content could not be
            read
          </p>

          <p className="mt-1 text-sm leading-6 text-red-800">
            Paste the JSON manually with
            your device&apos;s paste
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
            Maximum JSON length reached
          </p>

          <p className="mt-1 text-sm leading-6 text-amber-900">
            The editor supports up to{" "}
            {JSON_FORMATTER_MAX_INPUT_LENGTH.toLocaleString()}{" "}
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
              JSON syntax reminder
            </p>

            <p className="mt-1 text-sm leading-6 text-blue-900">
              Property names and string
              values must use double quotes.
              JSON does not allow comments,
              trailing commas, undefined,
              NaN, or Infinity.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
