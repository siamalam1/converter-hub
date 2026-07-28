"use client";

import {
  useState,
} from "react";

import type {
  ChangeEvent,
} from "react";

import {
  META_TAG_DEFAULT_DOWNLOAD_FILENAME,
} from "@/lib/seo/meta-tag-generator-constants";

type MetaTagResultProps = {
  resultText: string;
  generatedHtml: string;

  onResultTextChange: (
    value: string,
  ) => void;

  onClear: () => void;

  disabled?: boolean;
};

type ResultActionStatus =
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

  return value.split(
    /\r\n?|\n/u,
  ).length;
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

  const copied =
    document.execCommand(
      "copy",
    );

  document.body.removeChild(
    textarea,
  );

  if (!copied) {
    throw new Error(
      "The browser copy command failed.",
    );
  }
}

function downloadHtmlFile({
  content,
  filename,
}: {
  content: string;
  filename: string;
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
          "text/html;charset=utf-8",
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

  anchor.href = objectUrl;
  anchor.download = filename;
  anchor.style.display = "none";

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

function EmptyResultState() {
  return (
    <div className="flex min-h-80 flex-col items-center justify-center rounded-2xl border border-dashed border-gray-300 bg-gray-50 px-6 py-10 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-2xl shadow-sm">
        <span aria-hidden="true">
          🧩
        </span>
      </div>

      <h3 className="mt-4 text-base font-semibold text-gray-950">
        Generated HTML will appear here
      </h3>

      <p className="mt-2 max-w-2xl text-sm leading-6 text-gray-600">
        Complete the required title and
        description fields, then generate
        the tags to create an editable HTML
        document.
      </p>
    </div>
  );
}

export default function MetaTagResult({
  resultText,
  generatedHtml,
  onResultTextChange,
  onClear,
  disabled = false,
}: MetaTagResultProps) {
  const [
    actionStatus,
    setActionStatus,
  ] =
    useState<ResultActionStatus>(
      "idle",
    );

  const hasResult =
    resultText.length > 0;

  const hasGeneratedHtml =
    generatedHtml.length > 0;

  const hasManualChanges =
    hasGeneratedHtml &&
    resultText !== generatedHtml;

  const lineCount =
    countLines(resultText);

  const setTemporaryStatus = (
    status: ResultActionStatus,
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

  const handleDownload = () => {
    if (
      disabled ||
      !hasResult
    ) {
      return;
    }

    try {
      downloadHtmlFile({
        content:
          resultText,

        filename:
          META_TAG_DEFAULT_DOWNLOAD_FILENAME,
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

  const handleRestoreGenerated =
    () => {
      if (
        disabled ||
        !hasGeneratedHtml
      ) {
        return;
      }

      onResultTextChange(
        generatedHtml,
      );

      setActionStatus("idle");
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
      aria-labelledby="meta-tag-result-heading"
      className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6"
    >
      <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-blue-600">
            Generated code
          </p>

          <h2
            id="meta-tag-result-heading"
            className="mt-1 text-lg font-semibold text-gray-950"
          >
            Review and export meta tags
          </h2>

          <p className="mt-1 max-w-3xl text-sm leading-6 text-gray-600">
            Edit the generated HTML,
            restore the original version,
            copy it to the clipboard or
            download it as an HTML file.
          </p>
        </div>

        <button
          type="button"
          onClick={handleClear}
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

      <div className="mt-6">
        {hasResult ? (
          <>
            <label
              htmlFor="meta-tag-generated-result"
              className="sr-only"
            >
              Generated meta-tag HTML
            </label>

            <textarea
              id="meta-tag-generated-result"
              value={resultText}
              onChange={
                handleResultChange
              }
              disabled={disabled}
              spellCheck={false}
              autoCapitalize="off"
              autoCorrect="off"
              wrap="off"
              aria-describedby="meta-tag-result-statistics meta-tag-result-feedback"
              className="min-h-[32rem] w-full resize-y rounded-2xl border border-gray-800 bg-gray-950 px-4 py-4 font-mono text-sm leading-7 text-gray-100 shadow-inner outline-none transition placeholder:text-gray-500 focus:border-blue-500 focus:ring-4 focus:ring-blue-100 disabled:cursor-not-allowed disabled:opacity-60"
            />

            <div
              id="meta-tag-result-statistics"
              className="mt-4 flex flex-col gap-3 rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between"
            >
              <div className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-gray-600">
                <p>
                  <span className="font-semibold text-gray-950">
                    {resultText.length.toLocaleString()}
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
                Status:{" "}
                <span
                  className={
                    hasManualChanges
                      ? "font-semibold text-amber-700"
                      : "font-semibold text-emerald-700"
                  }
                >
                  {hasManualChanges
                    ? "Manually edited"
                    : "Generated version"}
                </span>
              </p>
            </div>
          </>
        ) : (
          <EmptyResultState />
        )}
      </div>

      <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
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
            : "Copy HTML"}
        </button>

        <button
          type="button"
          onClick={
            handleDownload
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

          Download HTML
        </button>

        <button
          type="button"
          onClick={
            handleRestoreGenerated
          }
          disabled={
            disabled ||
            !hasGeneratedHtml ||
            !hasManualChanges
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
          onClick={handleClear}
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
        id="meta-tag-result-feedback"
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
              HTML copied successfully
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
              HTML could not be copied
            </p>

            <p className="mt-1 text-sm leading-6 text-red-800">
              Select the code manually and
              use Ctrl + C.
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
              The current edited HTML is
              being downloaded.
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

      <div className="mt-5 rounded-2xl border border-amber-200 bg-amber-50 p-4">
        <div className="flex items-start gap-3">
          <span
            aria-hidden="true"
            className="text-xl"
          >
            💡
          </span>

          <div>
            <p className="text-sm font-semibold text-amber-950">
              Add generated tags inside the
              document head
            </p>

            <p className="mt-1 text-sm leading-6 text-amber-800">
              The generated document
              includes an example HTML
              structure. In an existing
              website, place the relevant
              title, meta and canonical tags
              inside its{" "}
              <code className="rounded bg-white px-1.5 py-0.5 font-mono text-xs">
                &lt;head&gt;
              </code>{" "}
              element.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}