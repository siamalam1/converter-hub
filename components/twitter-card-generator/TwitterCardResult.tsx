"use client";

import {
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  TWITTER_CARD_DOWNLOAD_FILENAME,
} from "@/lib/seo/twitter-card-generator-constants";

import {
  countTwitterCardLines,
  countTwitterCardTags,
} from "@/lib/seo/twitter-card-generator-utils";

type TwitterCardResultProps = {
  resultHtml: string;
  generatedHtml: string;

  onResultHtmlChange: (
    value: string,
  ) => void;

  onClear: () => void;

  disabled?: boolean;
};

type CopyStatus =
  | "idle"
  | "success"
  | "error";

type DownloadStatus =
  | "idle"
  | "success"
  | "error";

async function copyTwitterCardHtml(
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
      "Twitter Card tags could not be copied.",
    );
  }
}

function createDownloadDocument(
  generatedMetadata: string,
): string {
  return [
    "<!doctype html>",
    '<html lang="en">',
    "<head>",
    '  <meta charset="utf-8" />',
    '  <meta name="viewport" content="width=device-width, initial-scale=1" />',
    "  <title>Twitter Card Meta Tags</title>",
    "",
    "  <!-- Generated Twitter Card meta tags -->",
    ...generatedMetadata
      .split(/\r?\n/u)
      .map(
        (line) =>
          `  ${line}`,
      ),
    "</head>",
    "<body>",
    "  <!-- Generated Twitter Card metadata is inside the head element. -->",
    "</body>",
    "</html>",
    "",
  ].join("\n");
}

function downloadTwitterCardHtml(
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

  const downloadDocument =
    createDownloadDocument(
      value,
    );

  const fileBlob =
    new Blob(
      [
        downloadDocument,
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
    TWITTER_CARD_DOWNLOAD_FILENAME;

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

function StatusMessage({
  copyStatus,
  downloadStatus,
}: {
  copyStatus: CopyStatus;
  downloadStatus: DownloadStatus;
}) {
  if (
    copyStatus === "idle" &&
    downloadStatus === "idle"
  ) {
    return null;
  }

  const hasError =
    copyStatus === "error" ||
    downloadStatus ===
      "error";

  let message =
    "";

  if (
    copyStatus === "success"
  ) {
    message =
      "Twitter Card meta tags copied successfully.";
  } else if (
    copyStatus === "error"
  ) {
    message =
      "Twitter Card meta tags could not be copied. Check clipboard permission and try again.";
  } else if (
    downloadStatus ===
      "success"
  ) {
    message =
      `Downloaded ${TWITTER_CARD_DOWNLOAD_FILENAME}.`;
  } else if (
    downloadStatus ===
      "error"
  ) {
    message =
      "The HTML file could not be downloaded. Check your browser settings and try again.";
  }

  return (
    <p
      role={
        hasError
          ? "alert"
          : "status"
      }
      aria-live="polite"
      className={`rounded-xl border px-4 py-3 text-sm font-medium ${
        hasError
          ? "border-red-200 bg-red-50 text-red-800"
          : "border-emerald-200 bg-emerald-50 text-emerald-800"
      }`}
    >
      {message}
    </p>
  );
}

export default function TwitterCardResult({
  resultHtml,
  generatedHtml,
  onResultHtmlChange,
  onClear,
  disabled = false,
}: TwitterCardResultProps) {
  const [
    copyStatus,
    setCopyStatus,
  ] =
    useState<CopyStatus>(
      "idle",
    );

  const [
    downloadStatus,
    setDownloadStatus,
  ] =
    useState<DownloadStatus>(
      "idle",
    );

  const hasResult =
    resultHtml.length > 0;

  const hasGeneratedVersion =
    generatedHtml.length > 0;

  const isModified =
    hasGeneratedVersion &&
    resultHtml !== generatedHtml;

  const currentTagCount =
    useMemo(
      () =>
        countTwitterCardTags(
          resultHtml,
        ),
      [
        resultHtml,
      ],
    );

  const currentLineCount =
    useMemo(
      () =>
        countTwitterCardLines(
          resultHtml,
        ),
      [
        resultHtml,
      ],
    );

  const generatedTagCount =
    useMemo(
      () =>
        countTwitterCardTags(
          generatedHtml,
        ),
      [
        generatedHtml,
      ],
    );

  const generatedLineCount =
    useMemo(
      () =>
        countTwitterCardLines(
          generatedHtml,
        ),
      [
        generatedHtml,
      ],
    );

  useEffect(
    () => {
      if (
        copyStatus === "idle"
      ) {
        return;
      }

      const timeoutId =
        window.setTimeout(
          () => {
            setCopyStatus(
              "idle",
            );
          },
          copyStatus === "error"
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
      copyStatus,
    ],
  );

  useEffect(
    () => {
      if (
        downloadStatus ===
        "idle"
      ) {
        return;
      }

      const timeoutId =
        window.setTimeout(
          () => {
            setDownloadStatus(
              "idle",
            );
          },
          downloadStatus ===
            "error"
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
      downloadStatus,
    ],
  );

  const handleRestoreGenerated =
    () => {
      if (
        disabled ||
        !hasGeneratedVersion ||
        !isModified
      ) {
        return;
      }

      onResultHtmlChange(
        generatedHtml,
      );

      setCopyStatus(
        "idle",
      );

      setDownloadStatus(
        "idle",
      );
    };

  const handleCopy =
    async () => {
      if (
        disabled ||
        !hasResult
      ) {
        return;
      }

      setDownloadStatus(
        "idle",
      );

      try {
        await copyTwitterCardHtml(
          resultHtml,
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

  const handleDownload =
    () => {
      if (
        disabled ||
        !hasResult
      ) {
        return;
      }

      setCopyStatus(
        "idle",
      );

      try {
        downloadTwitterCardHtml(
          resultHtml,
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

  const handleClear =
    () => {
      if (
        disabled ||
        !hasResult
      ) {
        return;
      }

      setCopyStatus(
        "idle",
      );

      setDownloadStatus(
        "idle",
      );

      onClear();
    };

  return (
    <section
      aria-labelledby="twitter-card-result-heading"
      aria-busy={disabled}
      className="overflow-hidden rounded-3xl border border-gray-200 bg-white shadow-sm"
    >
      <div className="border-b border-gray-200 p-5 sm:p-6">
        <div className="flex flex-col gap-5 xl:flex-row xl:items-start xl:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-blue-700">
              Generated output
            </p>

            <h2
              id="twitter-card-result-heading"
              className="mt-1 text-lg font-semibold text-gray-950"
            >
              Twitter Card meta tags
            </h2>

            <p className="mt-1 max-w-3xl text-sm leading-6 text-gray-600">
              Review and edit the generated
              metadata before copying it or
              downloading a complete HTML
              document.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <span
              className={`inline-flex min-h-9 items-center rounded-full border px-3 py-1.5 text-xs font-semibold ${
                !hasResult
                  ? "border-gray-200 bg-gray-50 text-gray-600"
                  : isModified
                    ? "border-amber-200 bg-amber-50 text-amber-700"
                    : "border-emerald-200 bg-emerald-50 text-emerald-700"
              }`}
            >
              {!hasResult
                ? "No result"
                : isModified
                  ? "Manually edited"
                  : "Generated version"}
            </span>

            <span className="inline-flex min-h-9 items-center rounded-full border border-blue-200 bg-blue-50 px-3 py-1.5 font-mono text-xs font-semibold text-blue-700">
              {currentTagCount.toLocaleString()}
              {" "}
              {currentTagCount === 1
                ? "tag"
                : "tags"}
            </span>
          </div>
        </div>
      </div>

      {!hasResult ? (
        <div className="p-5 sm:p-6">
          <div className="rounded-2xl border border-dashed border-gray-300 bg-gray-50 px-6 py-14 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-gray-200 text-3xl">
              <span aria-hidden="true">
                &lt;/&gt;
              </span>
            </div>

            <h3 className="mt-5 text-lg font-semibold text-gray-950">
              No generated metadata
            </h3>

            <p className="mx-auto mt-2 max-w-2xl text-sm leading-7 text-gray-600">
              Complete the required form
              fields, correct blocking
              validation errors and generate
              the Twitter Card metadata.
            </p>
          </div>
        </div>
      ) : (
        <>
          <div className="border-b border-gray-200 p-5 sm:p-6">
            <StatusMessage
              copyStatus={
                copyStatus
              }
              downloadStatus={
                downloadStatus
              }
            />

            <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <button
                type="button"
                onClick={
                  handleRestoreGenerated
                }
                disabled={
                  disabled ||
                  !hasGeneratedVersion ||
                  !isModified
                }
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-gray-300 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <span aria-hidden="true">
                  ↶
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
                  !hasResult
                }
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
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
                  !hasResult
                }
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-blue-200 bg-blue-50 px-4 py-2.5 text-sm font-semibold text-blue-700 transition hover:border-blue-300 hover:bg-blue-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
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
                  !hasResult
                }
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-red-200 bg-white px-4 py-2.5 text-sm font-semibold text-red-700 transition hover:bg-red-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <span aria-hidden="true">
                  ✕
                </span>

                Clear result
              </button>
            </div>
          </div>

          <div className="grid xl:grid-cols-[minmax(0,1fr)_20rem]">
            <div className="min-w-0 border-b border-gray-200 p-5 sm:p-6 xl:border-b-0 xl:border-r">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <label
                    htmlFor="twitter-card-generated-result"
                    className="block text-sm font-semibold text-gray-950"
                  >
                    Editable metadata
                  </label>

                  <p className="mt-1 text-xs leading-5 text-gray-500">
                    Changes in this editor affect
                    copy and download actions.
                  </p>
                </div>

                <span
                  className={`rounded-full border px-3 py-1 text-xs font-semibold ${
                    isModified
                      ? "border-amber-200 bg-amber-50 text-amber-700"
                      : "border-emerald-200 bg-emerald-50 text-emerald-700"
                  }`}
                >
                  {isModified
                    ? "Modified"
                    : "Original"}
                </span>
              </div>

              <textarea
                id="twitter-card-generated-result"
                value={resultHtml}
                onChange={(event) => {
                  onResultHtmlChange(
                    event.target.value,
                  );
                }}
                disabled={disabled}
                rows={22}
                spellCheck={false}
                autoCapitalize="none"
                autoCorrect="off"
                aria-describedby="twitter-card-result-editor-description"
                className="mt-4 min-h-128 w-full resize-y rounded-2xl border border-gray-800 bg-gray-950 px-4 py-4 font-mono text-sm leading-7 text-gray-100 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/30 disabled:cursor-not-allowed disabled:opacity-70"
              />

              <p
                id="twitter-card-result-editor-description"
                className="mt-3 text-xs leading-5 text-gray-500"
              >
                Paste these meta tags inside the{" "}
                <code className="rounded bg-gray-100 px-1.5 py-0.5 font-mono text-xs text-gray-800">
                  &lt;head&gt;
                </code>{" "}
                element of the relevant page.
              </p>
            </div>

            <aside className="bg-gray-50 p-5 sm:p-6">
              <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                Result summary
              </p>

              <div className="mt-4 space-y-3">
                <div className="rounded-xl border border-gray-200 bg-white p-4">
                  <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                    Current tags
                  </p>

                  <p className="mt-1 text-xl font-bold tabular-nums text-gray-950">
                    {currentTagCount.toLocaleString()}
                  </p>
                </div>

                <div className="rounded-xl border border-gray-200 bg-white p-4">
                  <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                    Current lines
                  </p>

                  <p className="mt-1 text-xl font-bold tabular-nums text-gray-950">
                    {currentLineCount.toLocaleString()}
                  </p>
                </div>

                <div className="rounded-xl border border-gray-200 bg-white p-4">
                  <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                    Current characters
                  </p>

                  <p className="mt-1 text-xl font-bold tabular-nums text-gray-950">
                    {resultHtml.length.toLocaleString()}
                  </p>
                </div>

                <div className="rounded-xl border border-gray-200 bg-white p-4">
                  <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                    Generated version
                  </p>

                  <p className="mt-1 text-sm font-semibold text-gray-950">
                    {generatedTagCount.toLocaleString()}
                    {" tags · "}
                    {generatedLineCount.toLocaleString()}
                    {" lines"}
                  </p>

                  <p className="mt-1 text-xs text-gray-500">
                    {generatedHtml.length.toLocaleString()}
                    {" characters"}
                  </p>
                </div>
              </div>

              <div className="mt-5 rounded-xl border border-blue-200 bg-blue-50 p-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-blue-700">
                  Download filename
                </p>

                <p className="mt-1 break-all font-mono text-sm font-semibold text-blue-950">
                  {
                    TWITTER_CARD_DOWNLOAD_FILENAME
                  }
                </p>
              </div>

              <div className="mt-3 rounded-xl border border-amber-200 bg-amber-50 p-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-amber-700">
                  Editing notice
                </p>

                <p className="mt-1 text-sm leading-6 text-amber-800">
                  Manual changes are not
                  revalidated automatically.
                  Review edited metadata before
                  publishing or downloading it.
                </p>
              </div>

              <div className="mt-3 rounded-xl border border-gray-200 bg-white p-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                  Output format
                </p>

                <p className="mt-1 text-sm leading-6 text-gray-700">
                  The editor contains only the
                  Twitter Card meta elements.
                  The downloaded file wraps them
                  inside a complete HTML
                  document.
                </p>
              </div>
            </aside>
          </div>
        </>
      )}
    </section>
  );
}