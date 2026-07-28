"use client";

import {
  useEffect,
  useId,
  useMemo,
  useState,
} from "react";

import {
  SITEMAP_DOWNLOAD_FILENAME,
} from "@/lib/seo/sitemap-generator-constants";

import {
  countSitemapLines,
} from "@/lib/seo/sitemap-generator-utils";

type SitemapResultProps = {
  resultXml: string;
  generatedXml: string;
  onResultXmlChange: (
    value: string,
  ) => void;
  onClear: () => void;
  disabled?: boolean;
};

type ActionStatus =
  | "idle"
  | "copied"
  | "downloaded"
  | "restored"
  | "error";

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

  temporaryTextarea.style.opacity =
    "0";

  temporaryTextarea.style.pointerEvents =
    "none";

  document.body.appendChild(
    temporaryTextarea,
  );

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
      "The Sitemap XML could not be copied.",
    );
  }
}

function downloadSitemapXml(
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

  const sitemapBlob =
    new Blob(
      [
        value,
      ],
      {
        type:
          "application/xml;charset=utf-8",
      },
    );

  const objectUrl =
    URL.createObjectURL(
      sitemapBlob,
    );

  const downloadLink =
    document.createElement(
      "a",
    );

  downloadLink.href =
    objectUrl;

  downloadLink.download =
    SITEMAP_DOWNLOAD_FILENAME;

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

export default function SitemapResult({
  resultXml,
  generatedXml,
  onResultXmlChange,
  onClear,
  disabled = false,
}: SitemapResultProps) {
  const componentId =
    useId();

  const resultTextareaId =
    `${componentId}-result`;

  const [
    actionStatus,
    setActionStatus,
  ] =
    useState<ActionStatus>(
      "idle",
    );

  const hasResult =
    resultXml.length > 0;

  const hasGeneratedVersion =
    generatedXml.length > 0;

  const isManuallyEdited =
    hasGeneratedVersion &&
    resultXml !==
      generatedXml;

  const resultLineCount =
    useMemo(
      () =>
        countSitemapLines(
          resultXml,
        ),
      [
        resultXml,
      ],
    );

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
          actionStatus ===
            "error"
            ? 3_000
            : 2_000,
        );

      return () => {
        window.clearTimeout(
          timeoutId,
        );
      };
    },
    [
      actionStatus,
    ],
  );

  const handleCopy =
    async () => {
      if (
        disabled ||
        !hasResult
      ) {
        return;
      }

      try {
        await copyTextToClipboard(
          resultXml,
        );

        setActionStatus(
          "copied",
        );
      } catch {
        setActionStatus(
          "error",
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
      downloadSitemapXml(
        resultXml,
      );

      setActionStatus(
        "downloaded",
      );
    } catch {
      setActionStatus(
        "error",
      );
    }
  };

  const handleRestore = () => {
    if (
      disabled ||
      !hasGeneratedVersion
    ) {
      return;
    }

    onResultXmlChange(
      generatedXml,
    );

    setActionStatus(
      "restored",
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

  const statusMessage =
    actionStatus === "copied"
      ? "Sitemap XML copied successfully."
      : actionStatus === "downloaded"
        ? `${SITEMAP_DOWNLOAD_FILENAME} downloaded successfully.`
        : actionStatus === "restored"
          ? "The original generated XML was restored."
          : actionStatus === "error"
            ? "The requested result action could not be completed."
            : "";

  return (
    <section
      aria-labelledby="sitemap-result-heading"
      className="overflow-hidden rounded-3xl border border-gray-200 bg-white shadow-sm"
    >
      <div className="border-b border-gray-200 p-5 sm:p-6">
        <div className="flex flex-col gap-5 xl:flex-row xl:items-start xl:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-blue-700">
              Generated file
            </p>

            <h2
              id="sitemap-result-heading"
              className="mt-1 text-lg font-semibold text-gray-950"
            >
              Sitemap XML result
            </h2>

            <p className="mt-1 max-w-3xl text-sm leading-6 text-gray-600">
              Review and edit the generated XML,
              then copy or download the current
              version as sitemap.xml.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={
                handleRestore
              }
              disabled={
                disabled ||
                !hasGeneratedVersion ||
                !isManuallyEdited
              }
              className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border border-gray-300 bg-white px-4 py-2 text-sm font-semibold text-gray-700 transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <span aria-hidden="true">
                ↺
              </span>

              Restore generated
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
              className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border border-red-200 bg-white px-4 py-2 text-sm font-semibold text-red-700 transition hover:border-red-300 hover:bg-red-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <span aria-hidden="true">
                ×
              </span>

              Clear result
            </button>
          </div>
        </div>

        {statusMessage && (
          <p
            role={
              actionStatus === "error"
                ? "alert"
                : "status"
            }
            aria-live="polite"
            className={`mt-4 rounded-xl border px-4 py-3 text-sm font-medium ${
              actionStatus ===
              "error"
                ? "border-red-200 bg-red-50 text-red-800"
                : "border-emerald-200 bg-emerald-50 text-emerald-800"
            }`}
          >
            {statusMessage}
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
              sitemap.xml
            </span>
          </div>

          <span
            className={`rounded-full border px-3 py-1 text-xs font-semibold ${
              isManuallyEdited
                ? "border-amber-700 bg-amber-950 text-amber-300"
                : hasGeneratedVersion
                  ? "border-emerald-700 bg-emerald-950 text-emerald-300"
                  : "border-gray-700 bg-gray-900 text-gray-400"
            }`}
          >
            {isManuallyEdited
              ? "Manually edited"
              : hasGeneratedVersion
                ? "Generated version"
                : "Waiting for generation"}
          </span>
        </div>

        <label
          htmlFor={
            resultTextareaId
          }
          className="sr-only"
        >
          Editable Sitemap XML result
        </label>

        <textarea
          id={
            resultTextareaId
          }
          value={
            resultXml
          }
          onChange={(event) => {
            onResultXmlChange(
              event.target.value,
            );
          }}
          disabled={disabled}
          rows={24}
          spellCheck={false}
          placeholder="Generate the Sitemap to create an editable XML result."
          className="h-128 w-full resize-y border-0 bg-gray-950 p-5 font-mono text-sm leading-7 text-gray-100 outline-none placeholder:text-gray-600 focus:ring-2 focus:ring-inset focus:ring-blue-500 disabled:cursor-not-allowed disabled:text-gray-500 sm:p-6"
        />
      </div>

      <div className="grid grid-cols-2 gap-px border-t border-gray-200 bg-gray-200 sm:grid-cols-4">
        <div className="bg-white px-4 py-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
            Result lines
          </p>

          <p className="mt-1 text-lg font-bold tabular-nums text-gray-950">
            {resultLineCount.toLocaleString()}
          </p>
        </div>

        <div className="bg-white px-4 py-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
            Characters
          </p>

          <p className="mt-1 text-lg font-bold tabular-nums text-gray-950">
            {resultXml.length.toLocaleString()}
          </p>
        </div>

        <div className="bg-white px-4 py-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
            File type
          </p>

          <p className="mt-1 text-sm font-semibold text-gray-950">
            XML
          </p>
        </div>

        <div className="bg-white px-4 py-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
            Filename
          </p>

          <p className="mt-1 break-all font-mono text-sm font-semibold text-gray-950">
            {SITEMAP_DOWNLOAD_FILENAME}
          </p>
        </div>
      </div>

      <div className="border-t border-gray-200 bg-gray-50 p-5 sm:p-6">
        <div className="grid gap-3 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => {
              void handleCopy();
            }}
            disabled={
              disabled ||
              !hasResult
            }
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-blue-300 bg-white px-5 py-3 text-sm font-semibold text-blue-700 transition hover:bg-blue-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <span aria-hidden="true">
              {actionStatus ===
              "copied"
                ? "✓"
                : "⧉"}
            </span>

            {actionStatus ===
            "copied"
              ? "Copied"
              : "Copy Sitemap XML"}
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
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <span aria-hidden="true">
              ↓
            </span>

            Download sitemap.xml
          </button>
        </div>

        <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3">
          <p className="text-sm font-semibold text-amber-950">
            Review manual changes
          </p>

          <p className="mt-1 text-sm leading-6 text-amber-800">
            The result editor accepts manual
            changes but does not revalidate
            edited XML. Restore the generated
            version when the document structure
            becomes invalid.
          </p>
        </div>
      </div>
    </section>
  );
}