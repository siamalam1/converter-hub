"use client";

import {
  useMemo,
  useState,
} from "react";

import {
  SLUG_DOWNLOAD_FILENAME,
} from "@/lib/seo/slug-generator-constants";

import type {
  SlugCopyStatus,
  SlugDownloadStatus,
  SlugSeparator,
} from "@/lib/seo/slug-generator-types";

type SlugPreviewProps = {
  slug: string;
  separator: SlugSeparator;
  onSlugChange: (
    value: string,
  ) => void;
  onClear: () => void;
  disabled?: boolean;
};

async function copySlug(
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
      "The slug could not be copied.",
    );
  }
}

function downloadSlug(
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

  const blob =
    new Blob(
      [
        value,
        "\n",
      ],
      {
        type:
          "text/plain;charset=utf-8",
      },
    );

  const objectUrl =
    URL.createObjectURL(
      blob,
    );

  const link =
    document.createElement(
      "a",
    );

  link.href =
    objectUrl;

  link.download =
    SLUG_DOWNLOAD_FILENAME;

  document.body.appendChild(
    link,
  );

  link.click();

  document.body.removeChild(
    link,
  );

  URL.revokeObjectURL(
    objectUrl,
  );
}

export default function SlugPreview({
  slug,
  separator,
  onSlugChange,
  onClear,
  disabled = false,
}: SlugPreviewProps) {
  const [
    copyStatus,
    setCopyStatus,
  ] =
    useState<SlugCopyStatus>(
      "idle",
    );

  const [
    downloadStatus,
    setDownloadStatus,
  ] =
    useState<SlugDownloadStatus>(
      "idle",
    );

  const segments =
    useMemo(
      () =>
        slug
          .split(separator)
          .map((segment) =>
            segment.trim(),
          )
          .filter(Boolean),
      [
        separator,
        slug,
      ],
    );

  const hasSlug =
    slug.trim().length > 0;

  const resetActionStatuses = () => {
    setCopyStatus("idle");
    setDownloadStatus("idle");
  };

  const handleSlugChange = (
    value: string,
  ) => {
    resetActionStatuses();

    onSlugChange(value);
  };

  const handleClear = () => {
    resetActionStatuses();

    onClear();
  };

  const handleCopy = async () => {
    if (!hasSlug) {
      return;
    }

    setDownloadStatus(
      "idle",
    );

    try {
      await copySlug(
        slug,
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

  const handleDownload = () => {
    if (!hasSlug) {
      return;
    }

    setCopyStatus(
      "idle",
    );

    try {
      downloadSlug(
        slug,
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

  return (
    <section
      aria-labelledby="slug-preview-heading"
      className="overflow-hidden rounded-3xl border border-gray-200 bg-white shadow-sm"
    >
      <div className="border-b border-gray-200 p-5 sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-blue-700">
              Generated output
            </p>

            <h2
              id="slug-preview-heading"
              className="mt-1 text-lg font-semibold text-gray-950"
            >
              Slug preview
            </h2>

            <p className="mt-1 max-w-2xl text-sm leading-6 text-gray-600">
              Review and edit the generated slug
              before copying, downloading or using
              it in a URL.
            </p>
          </div>

          <span className="inline-flex min-h-9 shrink-0 items-center rounded-full border border-blue-200 bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700">
            {segments.length.toLocaleString()}
            {" "}
            {segments.length === 1
              ? "segment"
              : "segments"}
          </span>
        </div>
      </div>

      <div className="p-5 sm:p-6">
        {!hasSlug ? (
          <div className="rounded-2xl border border-dashed border-gray-300 bg-gray-50 px-5 py-10 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gray-200 text-2xl">
              <span aria-hidden="true">
                🔗
              </span>
            </div>

            <p className="mt-4 text-base font-semibold text-gray-950">
              No slug generated yet
            </p>

            <p className="mx-auto mt-2 max-w-xl text-sm leading-6 text-gray-600">
              Enter source text and select Generate
              Slug to create the output.
            </p>
          </div>
        ) : (
          <>
            <label
              htmlFor="generated-slug"
              className="block text-sm font-semibold text-gray-900"
            >
              Editable slug
            </label>

            <textarea
              id="generated-slug"
              value={slug}
              onChange={(event) => {
                handleSlugChange(
                  event.target.value,
                );
              }}
              disabled={disabled}
              rows={4}
              spellCheck={false}
              autoCapitalize="none"
              autoCorrect="off"
              className="mt-2 w-full resize-y rounded-xl border border-gray-300 bg-gray-950 px-4 py-4 font-mono text-sm leading-7 text-emerald-300 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 disabled:cursor-not-allowed disabled:opacity-60"
            />

            <div className="mt-4 rounded-2xl border border-gray-200 bg-gray-50 p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                Example URL path
              </p>

              <p className="mt-2 break-all font-mono text-sm leading-6 text-blue-700">
                https://example.com/
                {slug}
              </p>
            </div>

            <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <button
                type="button"
                onClick={
                  handleCopy
                }
                disabled={
                  disabled ||
                  !hasSlug
                }
                className="inline-flex min-h-11 items-center justify-center rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:bg-blue-300"
              >
                {copyStatus ===
                "success"
                  ? "Copied"
                  : copyStatus ===
                      "error"
                    ? "Copy failed"
                    : "Copy slug"}
              </button>

              <button
                type="button"
                onClick={
                  handleDownload
                }
                disabled={
                  disabled ||
                  !hasSlug
                }
                className="inline-flex min-h-11 items-center justify-center rounded-xl border border-blue-200 bg-blue-50 px-5 py-2.5 text-sm font-semibold text-blue-700 transition hover:border-blue-300 hover:bg-blue-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {downloadStatus ===
                "success"
                  ? "Downloaded"
                  : downloadStatus ===
                      "error"
                    ? "Download failed"
                    : "Download slug"}
              </button>

              <button
                type="button"
                onClick={
                  handleClear
                }
                disabled={
                  disabled ||
                  !hasSlug
                }
                className="inline-flex min-h-11 items-center justify-center rounded-xl border border-gray-300 bg-white px-5 py-2.5 text-sm font-semibold text-gray-700 transition hover:border-red-300 hover:bg-red-50 hover:text-red-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Clear output
              </button>
            </div>

            <div
              aria-live="polite"
              className="mt-3 min-h-5 text-xs"
            >
              {copyStatus ===
                "success" && (
                <p className="text-emerald-700">
                  The slug was copied to the
                  clipboard.
                </p>
              )}

              {copyStatus ===
                "error" && (
                <p className="text-red-700">
                  The slug could not be copied.
                </p>
              )}

              {downloadStatus ===
                "success" && (
                <p className="text-emerald-700">
                  The slug text file was downloaded.
                </p>
              )}

              {downloadStatus ===
                "error" && (
                <p className="text-red-700">
                  The slug file could not be
                  downloaded.
                </p>
              )}
            </div>
          </>
        )}
      </div>
    </section>
  );
}