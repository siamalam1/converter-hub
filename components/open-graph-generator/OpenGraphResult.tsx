"use client";

import {
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  OPEN_GRAPH_DOWNLOAD_FILENAME,
} from "@/lib/seo/open-graph-generator-constants";

import {
  countOpenGraphLines,
} from "@/lib/seo/open-graph-generator-utils";

type OpenGraphResultProps = {
  resultHtml: string;
  generatedHtml: string;
  onResultHtmlChange: (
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
  | "download-error"
  | "restore-success";

async function copyTextToClipboard(
  value: string,
): Promise<void> {
  if (
    typeof navigator !==
      "undefined" &&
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
    typeof document ===
    "undefined"
  ) {
    throw new Error(
      "Clipboard access is unavailable.",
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

  temporaryTextarea.style.left =
    "-9999px";

  temporaryTextarea.style.top =
    "0";

  temporaryTextarea.style.opacity =
    "0";

  temporaryTextarea.style.pointerEvents =
    "none";

  document.body.appendChild(
    temporaryTextarea,
  );

  temporaryTextarea.focus();
  temporaryTextarea.select();

  const copied =
    document.execCommand(
      "copy",
    );

  document.body.removeChild(
    temporaryTextarea,
  );

  if (!copied) {
    throw new Error(
      "The generated Open Graph metadata could not be copied.",
    );
  }
}

function downloadOpenGraphHtml(
  value: string,
): void {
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

  const completeHtmlDocument = [
    "<!doctype html>",
    '<html lang="en">',
    "<head>",
    '  <meta charset="utf-8" />',
    "  <title>Open Graph Meta Tags</title>",
    "",
    value
      .split(/\r?\n/u)
      .map(
        (line) =>
          `  ${line}`,
      )
      .join("\n"),
    "</head>",
    "<body>",
    "  <!-- Generated Open Graph metadata is inside the head element. -->",
    "</body>",
    "</html>",
    "",
  ].join("\n");

  const fileBlob =
    new Blob(
      [
        completeHtmlDocument,
      ],
      {
        type:
          "text/html;charset=utf-8",
      },
    );

  const objectUrl =
    URL.createObjectURL(
      fileBlob,
    );

  const downloadLink =
    document.createElement(
      "a",
    );

  downloadLink.href =
    objectUrl;

  downloadLink.download =
    OPEN_GRAPH_DOWNLOAD_FILENAME;

  downloadLink.style.display =
    "none";

  document.body.appendChild(
    downloadLink,
  );

  downloadLink.click();

  document.body.removeChild(
    downloadLink,
  );

  window.setTimeout(
    () => {
      URL.revokeObjectURL(
        objectUrl,
      );
    },
    0,
  );
}

function getActionMessage(
  status: ActionStatus,
): string {
  switch (status) {
    case "copy-success":
      return "Open Graph meta tags copied successfully.";

    case "copy-error":
      return "The meta tags could not be copied. Check browser clipboard permission and try again.";

    case "download-success":
      return `${OPEN_GRAPH_DOWNLOAD_FILENAME} download started successfully.`;

    case "download-error":
      return "The HTML file could not be downloaded. Check browser download permission and try again.";

    case "restore-success":
      return "The original generated metadata has been restored.";

    case "idle":
    default:
      return "";
  }
}

export default function OpenGraphResult({
  resultHtml,
  generatedHtml,
  onResultHtmlChange,
  onClear,
  disabled = false,
}: OpenGraphResultProps) {
  const [
    actionStatus,
    setActionStatus,
  ] =
    useState<ActionStatus>(
      "idle",
    );

  const lineCount =
    useMemo(
      () =>
        countOpenGraphLines(
          resultHtml,
        ),
      [
        resultHtml,
      ],
    );

  const generatedLineCount =
    useMemo(
      () =>
        countOpenGraphLines(
          generatedHtml,
        ),
      [
        generatedHtml,
      ],
    );

  const hasResult =
    resultHtml.length > 0;

  const hasGeneratedVersion =
    generatedHtml.length > 0;

  const isEdited =
    hasGeneratedVersion &&
    resultHtml !==
      generatedHtml;

  const actionMessage =
    getActionMessage(
      actionStatus,
    );

  const hasActionError =
    actionStatus ===
      "copy-error" ||
    actionStatus ===
      "download-error";

  useEffect(
    () => {
      if (
        actionStatus ===
        "idle"
      ) {
        return;
      }

      const timeoutId =
        window.setTimeout(
          () => {
            setActionStatus(
              "idle",
            );
          },
          hasActionError
            ? 4_000
            : 2_500,
        );

      return () => {
        window.clearTimeout(
          timeoutId,
        );
      };
    },
    [
      actionStatus,
      hasActionError,
    ],
  );

  const handleCopy =
    async () => {
      if (
        disabled ||
        !resultHtml
      ) {
        return;
      }

      try {
        await copyTextToClipboard(
          resultHtml,
        );

        setActionStatus(
          "copy-success",
        );
      } catch {
        setActionStatus(
          "copy-error",
        );
      }
    };

  const handleDownload = () => {
    if (
      disabled ||
      !resultHtml
    ) {
      return;
    }

    try {
      downloadOpenGraphHtml(
        resultHtml,
      );

      setActionStatus(
        "download-success",
      );
    } catch {
      setActionStatus(
        "download-error",
      );
    }
  };

  const handleRestore = () => {
    if (
      disabled ||
      !hasGeneratedVersion ||
      !isEdited
    ) {
      return;
    }

    onResultHtmlChange(
      generatedHtml,
    );

    setActionStatus(
      "restore-success",
    );
  };

  const handleClear = () => {
    if (
      disabled ||
      !hasResult
    ) {
      return;
    }

    onClear();

    setActionStatus(
      "idle",
    );
  };

  if (!hasResult) {
    return (
      <section
        aria-labelledby="open-graph-result-heading"
        className="rounded-3xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6"
      >
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-blue-700">
            Generated output
          </p>

          <h2
            id="open-graph-result-heading"
            className="mt-1 text-lg font-semibold text-gray-950"
          >
            Open Graph meta tags
          </h2>

          <p className="mt-1 max-w-3xl text-sm leading-6 text-gray-600">
            The editable final HTML output will
            appear here after successful
            metadata generation.
          </p>
        </div>

        <div className="mt-6 rounded-2xl border border-dashed border-gray-300 bg-gray-50 px-6 py-12 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-gray-200 text-3xl">
            <span aria-hidden="true">
              &lt;/&gt;
            </span>
          </div>

          <h3 className="mt-5 text-lg font-semibold text-gray-950">
            No generated metadata
          </h3>

          <p className="mx-auto mt-2 max-w-2xl text-sm leading-7 text-gray-600">
            Complete the required fields,
            correct blocking validation errors
            and generate the Open Graph metadata
            to unlock editing, copying and
            downloading.
          </p>
        </div>

        <div className="mt-5 rounded-2xl border border-blue-200 bg-blue-50 p-4">
          <p className="text-sm font-semibold text-blue-950">
            Required before generation
          </p>

          <div className="mt-3 flex flex-wrap gap-2">
            <span className="rounded-full border border-blue-200 bg-white px-3 py-1.5 text-xs font-semibold text-blue-800">
              og:title
            </span>

            <span className="rounded-full border border-blue-200 bg-white px-3 py-1.5 text-xs font-semibold text-blue-800">
              og:description
            </span>

            <span className="rounded-full border border-blue-200 bg-white px-3 py-1.5 text-xs font-semibold text-blue-800">
              og:url
            </span>

            <span className="rounded-full border border-blue-200 bg-white px-3 py-1.5 text-xs font-semibold text-blue-800">
              og:type
            </span>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      aria-labelledby="open-graph-result-heading"
      className="overflow-hidden rounded-3xl border border-gray-200 bg-white shadow-sm"
    >
      <div className="border-b border-gray-200 p-5 sm:p-6">
        <div className="flex flex-col gap-5 xl:flex-row xl:items-start xl:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-blue-700">
              Generated output
            </p>

            <h2
              id="open-graph-result-heading"
              className="mt-1 text-lg font-semibold text-gray-950"
            >
              Open Graph meta tags
            </h2>

            <p className="mt-1 max-w-3xl text-sm leading-6 text-gray-600">
              Review or edit the final metadata,
              restore the generated version,
              copy the current tags or download
              a complete HTML snippet.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <span
              className={`inline-flex min-h-9 items-center rounded-full border px-3 py-1.5 text-xs font-semibold ${
                isEdited
                  ? "border-amber-200 bg-amber-50 text-amber-700"
                  : "border-emerald-200 bg-emerald-50 text-emerald-700"
              }`}
            >
              {isEdited
                ? "Manually edited"
                : "Generated version"}
            </span>

            <span className="inline-flex min-h-9 items-center rounded-full border border-gray-200 bg-gray-50 px-3 py-1.5 text-xs font-semibold text-gray-600">
              {
                OPEN_GRAPH_DOWNLOAD_FILENAME
              }
            </span>
          </div>
        </div>

        {actionStatus !==
          "idle" && (
          <p
            role={
              hasActionError
                ? "alert"
                : "status"
            }
            aria-live="polite"
            className={`mt-5 rounded-xl border px-4 py-3 text-sm font-medium ${
              hasActionError
                ? "border-red-200 bg-red-50 text-red-800"
                : "border-emerald-200 bg-emerald-50 text-emerald-800"
            }`}
          >
            {actionMessage}
          </p>
        )}
      </div>

      <div className="bg-gray-950">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-800 px-4 py-3 sm:px-5">
          <div className="flex items-center gap-2">
            <span
              aria-hidden="true"
              className="h-3 w-3 rounded-full bg-red-400"
            />

            <span
              aria-hidden="true"
              className="h-3 w-3 rounded-full bg-amber-400"
            />

            <span
              aria-hidden="true"
              className="h-3 w-3 rounded-full bg-emerald-400"
            />

            <span className="ml-2 font-mono text-xs font-medium text-gray-400">
              Open Graph HTML editor
            </span>
          </div>

          <span className="font-mono text-xs text-gray-500">
            Editable
          </span>
        </div>

        <label
          htmlFor="open-graph-result-editor"
          className="sr-only"
        >
          Generated Open Graph meta tags
        </label>

        <textarea
          id="open-graph-result-editor"
          value={resultHtml}
          onChange={(event) => {
            onResultHtmlChange(
              event.target.value,
            );

            setActionStatus(
              "idle",
            );
          }}
          disabled={disabled}
          spellCheck={false}
          autoCapitalize="none"
          autoCorrect="off"
          aria-describedby="open-graph-result-editor-description"
          className="h-128 w-full resize-y border-0 bg-gray-950 p-5 font-mono text-sm leading-7 text-gray-100 outline-none placeholder:text-gray-600 focus:ring-2 focus:ring-inset focus:ring-blue-500 disabled:cursor-not-allowed disabled:text-gray-500 sm:p-6"
        />
      </div>

      <div className="grid grid-cols-2 gap-px border-t border-gray-200 bg-gray-200 sm:grid-cols-4">
        <div className="bg-white px-4 py-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
            Current lines
          </p>

          <p className="mt-1 text-lg font-bold tabular-nums text-gray-950">
            {lineCount.toLocaleString()}
          </p>
        </div>

        <div className="bg-white px-4 py-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
            Current characters
          </p>

          <p className="mt-1 text-lg font-bold tabular-nums text-gray-950">
            {resultHtml.length.toLocaleString()}
          </p>
        </div>

        <div className="bg-white px-4 py-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
            Generated lines
          </p>

          <p className="mt-1 text-lg font-bold tabular-nums text-gray-950">
            {generatedLineCount.toLocaleString()}
          </p>
        </div>

        <div className="bg-white px-4 py-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
            Editor status
          </p>

          <p
            className={`mt-1 text-sm font-semibold ${
              isEdited
                ? "text-amber-700"
                : "text-emerald-700"
            }`}
          >
            {isEdited
              ? "Modified"
              : "Original"}
          </p>
        </div>
      </div>

      <div className="border-t border-gray-200 p-5 sm:p-6">
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <button
            type="button"
            onClick={
              handleRestore
            }
            disabled={
              disabled ||
              !hasGeneratedVersion ||
              !isEdited
            }
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-amber-300 bg-white px-5 py-3 text-sm font-semibold text-amber-800 transition hover:bg-amber-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <span aria-hidden="true">
              ↻
            </span>

            Restore generated
          </button>

          <button
            type="button"
            onClick={() => {
              void handleCopy();
            }}
            disabled={
              disabled ||
              !resultHtml
            }
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-blue-200 bg-white px-5 py-3 text-sm font-semibold text-blue-700 transition hover:border-blue-300 hover:bg-blue-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <span aria-hidden="true">
              ⧉
            </span>

            Copy meta tags
          </button>

          <button
            type="button"
            onClick={
              handleDownload
            }
            disabled={
              disabled ||
              !resultHtml
            }
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <span aria-hidden="true">
              ↓
            </span>

            Download HTML
          </button>

          <button
            type="button"
            onClick={
              handleClear
            }
            disabled={
              disabled ||
              !resultHtml
            }
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-red-200 bg-white px-5 py-3 text-sm font-semibold text-red-700 transition hover:border-red-300 hover:bg-red-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <span aria-hidden="true">
              ×
            </span>

            Clear result
          </button>
        </div>

        <p
          id="open-graph-result-editor-description"
          className="mt-5 text-sm leading-6 text-gray-600"
        >
          Copy only the meta elements when
          inserting them into an existing page.
          The downloaded file includes a basic
          HTML document so the generated tags
          can be reviewed inside its{" "}
          <code className="rounded bg-gray-100 px-1.5 py-0.5 font-mono text-xs text-gray-800">
            &lt;head&gt;
          </code>{" "}
          section.
        </p>
      </div>

      <div className="border-t border-amber-200 bg-amber-50 px-5 py-4 sm:px-6">
        <div className="flex items-start gap-3">
          <span
            aria-hidden="true"
            className="mt-0.5 text-xl"
          >
            ⚠️
          </span>

          <div>
            <p className="text-sm font-semibold text-amber-950">
              Validate manual changes
            </p>

            <p className="mt-1 text-sm leading-6 text-amber-800">
              Editing the generated HTML does
              not automatically rerun form
              validation or statistics. Review
              property names, quotes, HTML
              escaping and duplicate tags before
              publishing a manually edited
              result.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}