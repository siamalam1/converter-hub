"use client";

import {
  useRef,
  useState,
} from "react";

import type {
  ChangeEvent,
  KeyboardEvent,
} from "react";

import {
  XML_FORMATTER_MAX_INPUT_LENGTH,
  XML_FORMATTER_SAMPLE_XML,
} from "@/lib/xml/xml-formatter-constants";

type XmlInputProps = {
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

function countLines(
  value: string,
): number {
  if (value.length === 0) {
    return 0;
  }

  return value.split(/\r\n?|\n/u)
    .length;
}

function getLineStartIndex(
  value: string,
  index: number,
): number {
  return (
    value.lastIndexOf(
      "\n",
      Math.max(index - 1, 0),
    ) + 1
  );
}

function getLineEndIndex(
  value: string,
  index: number,
): number {
  const nextLineBreakIndex =
    value.indexOf("\n", index);

  return nextLineBreakIndex === -1
    ? value.length
    : nextLineBreakIndex;
}

function indentSelectedLines({
  value,
  selectionStart,
  selectionEnd,
}: {
  value: string;
  selectionStart: number;
  selectionEnd: number;
}): {
  nextValue: string;
  nextSelectionStart: number;
  nextSelectionEnd: number;
} {
  const lineStart =
    getLineStartIndex(
      value,
      selectionStart,
    );

  const lineEnd =
    getLineEndIndex(
      value,
      selectionEnd,
    );

  const selectedBlock =
    value.slice(
      lineStart,
      lineEnd,
    );

  const lines =
    selectedBlock.split("\n");

  const indentedBlock =
    lines
      .map(
        (line) =>
          `  ${line}`,
      )
      .join("\n");

  const nextValue =
    `${value.slice(
      0,
      lineStart,
    )}${indentedBlock}${value.slice(
      lineEnd,
    )}`;

  const addedCharacterCount =
    lines.length * 2;

  return {
    nextValue,

    nextSelectionStart:
      selectionStart + 2,

    nextSelectionEnd:
      selectionEnd +
      addedCharacterCount,
  };
}

function outdentSelectedLines({
  value,
  selectionStart,
  selectionEnd,
}: {
  value: string;
  selectionStart: number;
  selectionEnd: number;
}): {
  nextValue: string;
  nextSelectionStart: number;
  nextSelectionEnd: number;
} {
  const lineStart =
    getLineStartIndex(
      value,
      selectionStart,
    );

  const lineEnd =
    getLineEndIndex(
      value,
      selectionEnd,
    );

  const selectedBlock =
    value.slice(
      lineStart,
      lineEnd,
    );

  const lines =
    selectedBlock.split("\n");

  let removedBeforeStart = 0;
  let totalRemoved = 0;

  const outdentedLines =
    lines.map(
      (line, lineIndex) => {
        let removeCount = 0;

        if (
          line.startsWith("  ")
        ) {
          removeCount = 2;
        } else if (
          line.startsWith("\t") ||
          line.startsWith(" ")
        ) {
          removeCount = 1;
        }

        if (lineIndex === 0) {
          const selectionOffset =
            selectionStart -
            lineStart;

          removedBeforeStart =
            Math.min(
              removeCount,
              selectionOffset,
            );
        }

        totalRemoved +=
          removeCount;

        return line.slice(
          removeCount,
        );
      },
    );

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
    nextValue,

    nextSelectionStart:
      Math.max(
        lineStart,
        selectionStart -
          removedBeforeStart,
      ),

    nextSelectionEnd:
      Math.max(
        lineStart,
        selectionEnd -
          totalRemoved,
      ),
  };
}

export default function XmlInput({
  text,
  onTextChange,
  disabled = false,
  placeholder =
    "Enter or paste XML here...",
}: XmlInputProps) {
  const textareaRef =
    useRef<HTMLTextAreaElement>(
      null,
    );

  const [
    clipboardStatus,
    setClipboardStatus,
  ] =
    useState<ClipboardStatus>(
      "idle",
    );

  const [
    inputMessage,
    setInputMessage,
  ] = useState("");

  const characterCount =
    text.length;

  const lineCount =
    countLines(text);

  const remainingCharacters =
    Math.max(
      XML_FORMATTER_MAX_INPUT_LENGTH -
        characterCount,
      0,
    );

  const isNearLimit =
    remainingCharacters <=
    Math.min(
      10_000,
      XML_FORMATTER_MAX_INPUT_LENGTH *
        0.05,
    );

  const updateInput = (
    value: string,
  ) => {
    if (
      value.length >
      XML_FORMATTER_MAX_INPUT_LENGTH
    ) {
      onTextChange(
        value.slice(
          0,
          XML_FORMATTER_MAX_INPUT_LENGTH,
        ),
      );

      setInputMessage(
        `The input was limited to ${XML_FORMATTER_MAX_INPUT_LENGTH.toLocaleString()} characters.`,
      );

      return;
    }

    onTextChange(value);
    setInputMessage("");
  };

  const handleTextChange = (
    event: ChangeEvent<HTMLTextAreaElement>,
  ) => {
    updateInput(
      event.target.value,
    );

    setClipboardStatus("idle");
  };

  const handleUseSample = () => {
    if (disabled) {
      return;
    }

    updateInput(
      XML_FORMATTER_SAMPLE_XML,
    );

    setClipboardStatus("idle");

    window.setTimeout(() => {
      textareaRef.current?.focus();
    }, 0);
  };

  const handleClear = () => {
    if (disabled) {
      return;
    }

    onTextChange("");
    setInputMessage("");
    setClipboardStatus("idle");

    window.setTimeout(() => {
      textareaRef.current?.focus();
    }, 0);
  };

  const handlePaste =
    async () => {
      if (disabled) {
        return;
      }

      if (
        typeof navigator ===
          "undefined" ||
        !navigator.clipboard ||
        typeof navigator.clipboard
          .readText !== "function"
      ) {
        setClipboardStatus(
          "error",
        );

        return;
      }

      try {
        const clipboardText =
          await navigator.clipboard.readText();

        const textarea =
          textareaRef.current;

        if (!textarea) {
          updateInput(
            clipboardText,
          );

          setClipboardStatus(
            "success",
          );

          return;
        }

        const {
          selectionStart,
          selectionEnd,
        } = textarea;

        const nextValue =
          `${text.slice(
            0,
            selectionStart,
          )}${clipboardText}${text.slice(
            selectionEnd,
          )}`;

        updateInput(nextValue);

        const nextCursorPosition =
          Math.min(
            selectionStart +
              clipboardText.length,

            XML_FORMATTER_MAX_INPUT_LENGTH,
          );

        setClipboardStatus(
          "success",
        );

        window.setTimeout(() => {
          textarea.focus();

          textarea.setSelectionRange(
            nextCursorPosition,
            nextCursorPosition,
          );
        }, 0);
      } catch {
        setClipboardStatus(
          "error",
        );
      }
    };

  const handleKeyDown = (
    event: KeyboardEvent<HTMLTextAreaElement>,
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

    const {
      selectionStart,
      selectionEnd,
    } = textarea;

    /*
     * কোনো text selected না থাকলে
     * cursor position-এ দুইটি space
     * insert করা হবে।
     */
    if (
      selectionStart ===
        selectionEnd &&
      !event.shiftKey
    ) {
      const indentation =
        "  ";

      const nextValue =
        `${text.slice(
          0,
          selectionStart,
        )}${indentation}${text.slice(
          selectionEnd,
        )}`;

      if (
        nextValue.length >
        XML_FORMATTER_MAX_INPUT_LENGTH
      ) {
        setInputMessage(
          "No more characters can be added because the input limit has been reached.",
        );

        return;
      }

      onTextChange(nextValue);
      setInputMessage("");

      const nextCursorPosition =
        selectionStart +
        indentation.length;

      window.setTimeout(() => {
        textarea.focus();

        textarea.setSelectionRange(
          nextCursorPosition,
          nextCursorPosition,
        );
      }, 0);

      return;
    }

    const indentationResult =
      event.shiftKey
        ? outdentSelectedLines({
            value: text,
            selectionStart,
            selectionEnd,
          })
        : indentSelectedLines({
            value: text,
            selectionStart,
            selectionEnd,
          });

    if (
      indentationResult.nextValue
        .length >
      XML_FORMATTER_MAX_INPUT_LENGTH
    ) {
      setInputMessage(
        "The selected lines cannot be indented because the input limit would be exceeded.",
      );

      return;
    }

    onTextChange(
      indentationResult.nextValue,
    );

    setInputMessage("");

    window.setTimeout(() => {
      textarea.focus();

      textarea.setSelectionRange(
        indentationResult.nextSelectionStart,
        indentationResult.nextSelectionEnd,
      );
    }, 0);
  };

  return (
    <section
      aria-labelledby="xml-input-heading"
      className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6"
    >
      <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-blue-600">
            XML input
          </p>

          <h2
            id="xml-input-heading"
            className="mt-1 text-lg font-semibold text-gray-950"
          >
            Enter or edit XML content
          </h2>

          <p className="mt-1 max-w-3xl text-sm leading-6 text-gray-600">
            Write XML directly, paste it
            from the clipboard or load the
            sample document. Press Tab to
            indent and Shift + Tab to
            outdent selected lines.
          </p>
        </div>

        <div className="grid shrink-0 grid-cols-2 gap-2 sm:flex sm:flex-wrap">
          <button
            type="button"
            onClick={() => {
              void handlePaste();
            }}
            disabled={disabled}
            className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border border-gray-300 bg-white px-3 py-2 text-sm font-semibold text-gray-800 transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <span aria-hidden="true">
              📋
            </span>

            Paste
          </button>

          <button
            type="button"
            onClick={
              handleUseSample
            }
            disabled={disabled}
            className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border border-gray-300 bg-white px-3 py-2 text-sm font-semibold text-gray-800 transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <span aria-hidden="true">
              ✨
            </span>

            Use sample
          </button>

          <button
            type="button"
            onClick={
              handleClear
            }
            disabled={
              disabled ||
              text.length === 0
            }
            className="col-span-2 inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border border-red-200 bg-white px-3 py-2 text-sm font-semibold text-red-700 transition hover:border-red-300 hover:bg-red-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 sm:col-span-1"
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
          htmlFor="xml-formatter-input"
          className="sr-only"
        >
          XML input
        </label>

        <textarea
          ref={textareaRef}
          id="xml-formatter-input"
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
          wrap="off"
          className="min-h-96 w-full resize-y rounded-2xl border border-gray-300 bg-gray-950 px-4 py-4 font-mono text-sm leading-7 text-gray-100 shadow-inner outline-none transition placeholder:text-gray-500 focus:border-blue-500 focus:ring-4 focus:ring-blue-100 disabled:cursor-not-allowed disabled:opacity-60 sm:min-h-[30rem]"
          aria-describedby="xml-input-description xml-input-counts xml-input-feedback"
        />

        <p
          id="xml-input-description"
          className="mt-3 text-xs leading-5 text-gray-500"
        >
          Maximum input length:{" "}
          {XML_FORMATTER_MAX_INPUT_LENGTH.toLocaleString()}{" "}
          characters. XML processing will
          take place inside the browser.
        </p>
      </div>

      <div
        id="xml-input-counts"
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

        <p
          className={`text-sm font-medium ${
            isNearLimit
              ? "text-amber-700"
              : "text-gray-600"
          }`}
        >
          {remainingCharacters.toLocaleString()}{" "}
          characters remaining
        </p>
      </div>

      <div
        id="xml-input-feedback"
        aria-live="polite"
        className="mt-4 space-y-3"
      >
        {clipboardStatus ===
          "success" && (
          <div
            role="status"
            className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3"
          >
            <p className="text-sm font-semibold text-emerald-950">
              Clipboard text pasted
            </p>

            <p className="mt-1 text-sm leading-6 text-emerald-800">
              The clipboard content was
              inserted at the current cursor
              position.
            </p>
          </div>
        )}

        {clipboardStatus ===
          "error" && (
          <div
            role="alert"
            className="rounded-xl border border-red-200 bg-red-50 px-4 py-3"
          >
            <p className="text-sm font-semibold text-red-950">
              Clipboard could not be read
            </p>

            <p className="mt-1 text-sm leading-6 text-red-800">
              Give the browser clipboard
              permission, or paste manually
              with Ctrl + V.
            </p>
          </div>
        )}

        {inputMessage.length >
          0 && (
          <div
            role="alert"
            className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3"
          >
            <p className="text-sm font-semibold text-amber-950">
              Input limit notice
            </p>

            <p className="mt-1 text-sm leading-6 text-amber-800">
              {inputMessage}
            </p>
          </div>
        )}
      </div>
    </section>
  );
}