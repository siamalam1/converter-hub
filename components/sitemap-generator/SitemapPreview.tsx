"use client";

import {
  useMemo,
  useState,
} from "react";

import {
  createSitemapPreview,
} from "@/lib/seo/sitemap-generator";

import {
  countSitemapLines,
} from "@/lib/seo/sitemap-generator-utils";

import type {
  SitemapFormData,
} from "@/lib/seo/sitemap-generator-types";

type SitemapPreviewProps = {
  formData: SitemapFormData;
  disabled?: boolean;
};

type CopyStatus =
  | "idle"
  | "copied"
  | "error";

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
      "The preview could not be copied.",
    );
  }
}

export default function SitemapPreview({
  formData,
  disabled = false,
}: SitemapPreviewProps) {
  const [
    copyStatus,
    setCopyStatus,
  ] =
    useState<CopyStatus>(
      "idle",
    );

  const previewXml =
    useMemo(
      () =>
        createSitemapPreview(
          formData,
        ),
      [
        formData,
      ],
    );

  const previewLineCount =
    useMemo(
      () =>
        countSitemapLines(
          previewXml,
        ),
      [
        previewXml,
      ],
    );

  const previewCharacterCount =
    previewXml.length;

  const urlEntryCount =
    formData.urlEntries.length;

  const handleCopyPreview =
    async () => {
      if (
        disabled ||
        !previewXml
      ) {
        return;
      }

      try {
        await copyTextToClipboard(
          previewXml,
        );

        setCopyStatus(
          "copied",
        );

        window.setTimeout(
          () => {
            setCopyStatus(
              "idle",
            );
          },
          2_000,
        );
      } catch {
        setCopyStatus(
          "error",
        );

        window.setTimeout(
          () => {
            setCopyStatus(
              "idle",
            );
          },
          3_000,
        );
      }
    };

  return (
    <section
      aria-labelledby="sitemap-preview-heading"
      className="overflow-hidden rounded-3xl border border-gray-200 bg-white shadow-sm"
    >
      <div className="border-b border-gray-200 p-5 sm:p-6">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-blue-700">
              Live XML output
            </p>

            <h2
              id="sitemap-preview-heading"
              className="mt-1 text-lg font-semibold text-gray-950"
            >
              Sitemap preview
            </h2>

            <p className="mt-1 max-w-3xl text-sm leading-6 text-gray-600">
              This normalized preview updates
              automatically while URL entries
              and global settings are edited.
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              void handleCopyPreview();
            }}
            disabled={
              disabled ||
              !previewXml
            }
            className="inline-flex min-h-10 shrink-0 items-center justify-center gap-2 rounded-xl border border-blue-200 bg-white px-4 py-2 text-sm font-semibold text-blue-700 transition hover:border-blue-300 hover:bg-blue-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <span aria-hidden="true">
              {copyStatus === "copied"
                ? "✓"
                : "⧉"}
            </span>

            {copyStatus === "copied"
              ? "Copied"
              : copyStatus === "error"
                ? "Copy failed"
                : "Copy preview"}
          </button>
        </div>

        {copyStatus === "copied" && (
          <p
            role="status"
            aria-live="polite"
            className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800"
          >
            Sitemap XML preview copied
            successfully.
          </p>
        )}

        {copyStatus === "error" && (
          <p
            role="alert"
            className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-800"
          >
            The preview could not be copied.
            Check browser clipboard permissions
            and try again.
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

          <span className="font-mono text-xs text-gray-500">
            XML 1.0 · UTF-8
          </span>
        </div>

        <pre
          tabIndex={0}
          aria-label="Generated Sitemap XML preview"
          className="h-128 overflow-auto whitespace-pre p-5 font-mono text-sm leading-7 text-gray-100 outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-500 sm:p-6"
        >
          <code>
            {previewXml}
          </code>
        </pre>
      </div>

      <div className="grid grid-cols-2 gap-px border-t border-gray-200 bg-gray-200 sm:grid-cols-4">
        <div className="bg-white px-4 py-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
            Form entries
          </p>

          <p className="mt-1 text-lg font-bold tabular-nums text-gray-950">
            {urlEntryCount.toLocaleString()}
          </p>
        </div>

        <div className="bg-white px-4 py-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
            Preview lines
          </p>

          <p className="mt-1 text-lg font-bold tabular-nums text-gray-950">
            {previewLineCount.toLocaleString()}
          </p>
        </div>

        <div className="bg-white px-4 py-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
            Characters
          </p>

          <p className="mt-1 text-lg font-bold tabular-nums text-gray-950">
            {previewCharacterCount.toLocaleString()}
          </p>
        </div>

        <div className="bg-white px-4 py-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
            Preview mode
          </p>

          <p className="mt-1 text-sm font-semibold text-emerald-700">
            Live
          </p>
        </div>
      </div>

      <div className="border-t border-blue-200 bg-blue-50 px-5 py-4 sm:px-6">
        <div className="flex items-start gap-3">
          <span
            aria-hidden="true"
            className="mt-0.5 text-lg"
          >
            ℹ️
          </span>

          <p className="text-sm leading-6 text-blue-800">
            The live preview excludes invalid
            and empty URLs so the XML structure
            remains readable. Final generation
            will stop when blocking validation
            errors are present.
          </p>
        </div>
      </div>
    </section>
  );
}