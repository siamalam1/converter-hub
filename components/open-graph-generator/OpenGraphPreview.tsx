"use client";

import {
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  createOpenGraphPreview,
} from "@/lib/seo/open-graph-generator";

import {
  analyzeOpenGraphImage,
  countOpenGraphLines,
  getOpenGraphHostname,
} from "@/lib/seo/open-graph-generator-utils";

import type {
  OpenGraphFormData,
} from "@/lib/seo/open-graph-generator-types";

type OpenGraphPreviewProps = {
  formData: OpenGraphFormData;
  disabled?: boolean;
};

type CopyStatus =
  | "idle"
  | "copied"
  | "error";

async function copyOpenGraphPreview(
  value: string,
): Promise<void> {
  if (
    typeof navigator !== "undefined" &&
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
    typeof document === "undefined"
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
      "The Open Graph preview could not be copied.",
    );
  }
}

function getPreviewHostname(
  formData: OpenGraphFormData,
): string {
  return (
    getOpenGraphHostname(
      formData.basic.pageUrl,
    ) ||
    getOpenGraphHostname(
      formData.image.url,
    ) ||
    "example.com"
  );
}

export default function OpenGraphPreview({
  formData,
  disabled = false,
}: OpenGraphPreviewProps) {
  const [
    failedImageUrl,
    setFailedImageUrl,
  ] =
    useState<string | null>(
      null,
    );

  const [
    copyStatus,
    setCopyStatus,
  ] =
    useState<CopyStatus>(
      "idle",
    );

  const previewHtml =
    useMemo(
      () =>
        createOpenGraphPreview(
          formData,
        ),
      [
        formData,
      ],
    );

  const previewHostname =
    useMemo(
      () =>
        getPreviewHostname(
          formData,
        ),
      [
        formData,
      ],
    );

  const imageAnalysis =
    useMemo(
      () =>
        analyzeOpenGraphImage(
          formData,
        ),
      [
        formData,
      ],
    );

  const previewLineCount =
    useMemo(
      () =>
        countOpenGraphLines(
          previewHtml,
        ),
      [
        previewHtml,
      ],
    );

  const previewTitle =
    formData.basic.title.trim() ||
    "Untitled page";

  const previewDescription =
    formData.basic.description.trim() ||
    "No Open Graph description has been provided for this page.";

  const previewSiteName =
    formData.basic.siteName.trim() ||
    previewHostname;

  const imageUrl =
    formData.image.url.trim();

  const hasImageUrl =
    imageUrl.length > 0;

  const imagePreviewFailed =
    hasImageUrl &&
    failedImageUrl === imageUrl;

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
      copyStatus,
    ],
  );

  const handleCopyPreview =
    async () => {
      if (
        disabled ||
        !previewHtml
      ) {
        return;
      }

      try {
        await copyOpenGraphPreview(
          previewHtml,
        );

        setCopyStatus(
          "copied",
        );
      } catch {
        setCopyStatus(
          "error",
        );
      }
    };

  return (
    <section
      aria-labelledby="open-graph-preview-heading"
      className="overflow-hidden rounded-3xl border border-gray-200 bg-white shadow-sm"
    >
      <div className="border-b border-gray-200 p-5 sm:p-6">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-blue-700">
              Live sharing card
            </p>

            <h2
              id="open-graph-preview-heading"
              className="mt-1 text-lg font-semibold text-gray-950"
            >
              Social preview
            </h2>

            <p className="mt-1 max-w-3xl text-sm leading-6 text-gray-600">
              Review a generic social-sharing
              card and the current metadata tags
              while editing the form.
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              void handleCopyPreview();
            }}
            disabled={
              disabled ||
              !previewHtml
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
                : "Copy preview tags"}
          </button>
        </div>

        {copyStatus === "copied" && (
          <p
            role="status"
            aria-live="polite"
            className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800"
          >
            Open Graph preview tags copied
            successfully.
          </p>
        )}

        {copyStatus === "error" && (
          <p
            role="alert"
            className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-800"
          >
            The preview tags could not be
            copied. Check browser clipboard
            permission and try again.
          </p>
        )}
      </div>

      <div className="grid gap-0 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <div className="bg-gray-100 p-5 sm:p-6 lg:p-8">
          <div className="mx-auto max-w-2xl overflow-hidden rounded-2xl border border-gray-300 bg-white shadow-xl">
            <div className="aspect-[1.91/1] overflow-hidden bg-gray-200">
              {hasImageUrl &&
              !imagePreviewFailed ? (
                // A regular img element supports arbitrary
                // remote URLs entered by the user.
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  key={imageUrl}
                  src={imageUrl}
                  alt={
                    formData.image.alt.trim() ||
                    "Open Graph social preview"
                  }
                  onLoad={() => {
                    setFailedImageUrl(
                      (currentFailedUrl) =>
                        currentFailedUrl ===
                        imageUrl
                          ? null
                          : currentFailedUrl,
                    );
                  }}
                  onError={() => {
                    setFailedImageUrl(
                      imageUrl,
                    );
                  }}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full min-h-56 flex-col items-center justify-center bg-linear-to-br from-blue-100 via-white to-cyan-100 px-6 text-center">
                  <span
                    aria-hidden="true"
                    className="text-5xl"
                  >
                    {imagePreviewFailed
                      ? "⚠️"
                      : "🖼️"}
                  </span>

                  <p className="mt-4 text-base font-semibold text-gray-800">
                    {imagePreviewFailed
                      ? "Image preview unavailable"
                      : "Social preview image"}
                  </p>

                  <p className="mt-2 max-w-sm text-sm leading-6 text-gray-600">
                    {imagePreviewFailed
                      ? "The browser could not display this remote image. The URL may still require separate crawler testing."
                      : "Add a public image URL to preview the sharing card artwork."}
                  </p>
                </div>
              )}
            </div>

            <div className="border-t border-gray-200 p-5 sm:p-6">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-xs font-semibold uppercase tracking-wide text-gray-500">
                  {previewHostname}
                </span>

                <span
                  aria-hidden="true"
                  className="text-gray-300"
                >
                  ·
                </span>

                <span className="text-xs font-semibold text-gray-500">
                  {previewSiteName}
                </span>
              </div>

              <h3 className="mt-3 line-clamp-2 text-xl font-bold leading-7 text-gray-950 sm:text-2xl">
                {previewTitle}
              </h3>

              <p className="mt-3 line-clamp-3 text-sm leading-6 text-gray-600">
                {previewDescription}
              </p>

              <div className="mt-5 flex flex-wrap gap-2">
                <span className="rounded-full border border-blue-200 bg-blue-50 px-3 py-1.5 font-mono text-xs font-semibold text-blue-800">
                  {formData.basic.type}
                </span>

                <span className="rounded-full border border-gray-200 bg-gray-50 px-3 py-1.5 font-mono text-xs font-semibold text-gray-600">
                  {formData.advanced.locale ||
                    "No locale"}
                </span>

                <span className="rounded-full border border-gray-200 bg-gray-50 px-3 py-1.5 text-xs font-semibold text-gray-600">
                  {imageAnalysis.width !== null &&
                  imageAnalysis.height !== null
                    ? `${imageAnalysis.width} × ${imageAnalysis.height}`
                    : "No dimensions"}
                </span>
              </div>
            </div>
          </div>

          <div className="mx-auto mt-5 max-w-2xl rounded-2xl border border-amber-200 bg-amber-50 p-4">
            <div className="flex items-start gap-3">
              <span
                aria-hidden="true"
                className="mt-0.5 text-lg"
              >
                ℹ️
              </span>

              <p className="text-sm leading-6 text-amber-800">
                This is a generic visual
                approximation. Facebook,
                LinkedIn, Discord, WhatsApp and
                other platforms can crop,
                truncate, cache or arrange the
                metadata differently.
              </p>
            </div>
          </div>
        </div>

        <div className="flex min-w-0 flex-col bg-gray-950">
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
                open-graph-meta-tags.html
              </span>
            </div>

            <span className="font-mono text-xs text-gray-500">
              Live preview
            </span>
          </div>

          <pre
            tabIndex={0}
            aria-label="Live Open Graph metadata preview"
            className="h-128 min-w-0 flex-1 overflow-auto whitespace-pre p-5 font-mono text-sm leading-7 text-gray-100 outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-500 sm:p-6"
          >
            <code>
              {previewHtml}
            </code>
          </pre>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-px border-t border-gray-200 bg-gray-200 sm:grid-cols-4">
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
            {previewHtml.length.toLocaleString()}
          </p>
        </div>

        <div className="bg-white px-4 py-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
            Image ratio
          </p>

          <p className="mt-1 text-sm font-semibold text-gray-950">
            {imageAnalysis.aspectRatioLabel}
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
        <p className="text-sm leading-6 text-blue-800">
          The live HTML preview uses fallback
          title, description and page URL values
          when required form fields are empty.
          Final generation will not use these
          fallbacks and will stop when blocking
          validation errors exist.
        </p>
      </div>
    </section>
  );
}