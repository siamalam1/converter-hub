"use client";

import {
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  createTwitterCardPreview,
} from "@/lib/seo/twitter-card-generator";

import {
  countTwitterCardLines,
  countTwitterCardTags,
  getTwitterCardHostname,
  parseTwitterCardDimension,
} from "@/lib/seo/twitter-card-generator-utils";

import type {
  TwitterCardFormData,
  TwitterCardType,
} from "@/lib/seo/twitter-card-generator-types";

type TwitterCardPreviewProps = {
  formData: TwitterCardFormData;
  disabled?: boolean;
};

type CopyStatus =
  | "idle"
  | "success"
  | "error";

async function copyPreviewHtml(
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
      "Preview tags could not be copied.",
    );
  }
}

function getCardTypeLabel(
  cardType: TwitterCardType,
): string {
  switch (cardType) {
    case "summary":
      return "Summary Card";

    case "summary_large_image":
      return "Summary Large Image";

    case "app":
      return "App Card";

    case "player":
      return "Player Card";

    default:
      return cardType;
  }
}

function getPreviewTitle(
  formData: TwitterCardFormData,
): string {
  return (
    formData.basic.title.trim() ||
    "Your Twitter Card title"
  );
}

function getPreviewDescription(
  formData: TwitterCardFormData,
): string {
  return (
    formData.basic.description.trim() ||
    "Your Twitter Card description will appear here when you add page metadata."
  );
}

function SummaryCardPreview({
  formData,
  imagePreviewFailed,
  onImageLoad,
  onImageError,
}: {
  formData: TwitterCardFormData;
  imagePreviewFailed: boolean;
  onImageLoad: () => void;
  onImageError: () => void;
}) {
  const imageUrl =
    formData.image.url.trim();

  const title =
    getPreviewTitle(
      formData,
    );

  const description =
    getPreviewDescription(
      formData,
    );

  const hostname =
    getTwitterCardHostname(
      imageUrl,
    ) ||
    "example.com";

  return (
    <div className="overflow-hidden rounded-2xl border border-gray-300 bg-white shadow-sm">
      <div className="grid min-h-56 sm:grid-cols-[13rem_minmax(0,1fr)]">
        <div className="border-b border-gray-200 bg-gray-100 sm:border-b-0 sm:border-r">
          {imageUrl &&
          !imagePreviewFailed ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              key={imageUrl}
              src={imageUrl}
              alt={
                formData.image.alt.trim() ||
                "Twitter Summary Card image preview"
              }
              onLoad={
                onImageLoad
              }
              onError={
                onImageError
              }
              className="h-52 w-full object-cover sm:h-full"
            />
          ) : (
            <div className="flex h-52 flex-col items-center justify-center bg-linear-to-br from-blue-100 via-white to-cyan-100 px-5 text-center sm:h-full">
              <span
                aria-hidden="true"
                className="text-4xl"
              >
                {imagePreviewFailed
                  ? "⚠️"
                  : "🖼️"}
              </span>

              <p className="mt-3 text-sm font-semibold text-gray-900">
                {imagePreviewFailed
                  ? "Image unavailable"
                  : "Summary image"}
              </p>
            </div>
          )}
        </div>

        <div className="flex min-w-0 flex-col justify-center p-5">
          <p className="truncate text-xs font-medium uppercase tracking-wide text-gray-500">
            {hostname}
          </p>

          <h3 className="mt-2 line-clamp-2 text-xl font-bold leading-7 text-gray-950">
            {title}
          </h3>

          <p className="mt-2 line-clamp-3 text-sm leading-6 text-gray-600">
            {description}
          </p>

          <p className="mt-4 text-xs font-medium text-gray-500">
            Summary Card preview
          </p>
        </div>
      </div>
    </div>
  );
}

function LargeImageCardPreview({
  formData,
  imagePreviewFailed,
  onImageLoad,
  onImageError,
}: {
  formData: TwitterCardFormData;
  imagePreviewFailed: boolean;
  onImageLoad: () => void;
  onImageError: () => void;
}) {
  const imageUrl =
    formData.image.url.trim();

  const title =
    getPreviewTitle(
      formData,
    );

  const description =
    getPreviewDescription(
      formData,
    );

  const hostname =
    getTwitterCardHostname(
      imageUrl,
    ) ||
    "example.com";

  return (
    <div className="overflow-hidden rounded-2xl border border-gray-300 bg-white shadow-sm">
      <div className="aspect-[1.91/1] bg-gray-100">
        {imageUrl &&
        !imagePreviewFailed ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            key={imageUrl}
            src={imageUrl}
            alt={
              formData.image.alt.trim() ||
              "Twitter large-image Card preview"
            }
            onLoad={
              onImageLoad
            }
            onError={
              onImageError
            }
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full min-h-64 flex-col items-center justify-center bg-linear-to-br from-blue-100 via-white to-cyan-100 px-6 text-center">
            <span
              aria-hidden="true"
              className="text-5xl"
            >
              {imagePreviewFailed
                ? "⚠️"
                : "🌄"}
            </span>

            <p className="mt-4 font-semibold text-gray-900">
              {imagePreviewFailed
                ? "Image preview unavailable"
                : "Large Twitter Card image"}
            </p>
          </div>
        )}
      </div>

      <div className="p-5">
        <p className="truncate text-xs font-medium uppercase tracking-wide text-gray-500">
          {hostname}
        </p>

        <h3 className="mt-2 line-clamp-2 text-xl font-bold leading-7 text-gray-950">
          {title}
        </h3>

        <p className="mt-2 line-clamp-3 text-sm leading-6 text-gray-600">
          {description}
        </p>
      </div>
    </div>
  );
}

function AppCardPreview({
  formData,
}: {
  formData: TwitterCardFormData;
}) {
  const title =
    getPreviewTitle(
      formData,
    );

  const description =
    getPreviewDescription(
      formData,
    );

  const appName =
    formData.app.iphone.name.trim() ||
    formData.app.ipad.name.trim() ||
    formData.app.googlePlay.name.trim() ||
    title;

  const availablePlatforms = [
    formData.app.iphone.id.trim()
      ? "iPhone"
      : "",

    formData.app.ipad.id.trim()
      ? "iPad"
      : "",

    formData.app.googlePlay.id.trim()
      ? "Google Play"
      : "",
  ].filter(Boolean);

  return (
    <div className="overflow-hidden rounded-2xl border border-gray-300 bg-white shadow-sm">
      <div className="bg-linear-to-br from-gray-950 via-gray-900 to-blue-950 p-6 text-white">
        <div className="flex items-start gap-5">
          <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl border border-white/20 bg-white/10 text-4xl shadow-lg">
            <span aria-hidden="true">
              📱
            </span>
          </div>

          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-blue-200">
              App Card
            </p>

            <h3 className="mt-2 line-clamp-2 text-2xl font-bold leading-8">
              {appName}
            </h3>

            <p className="mt-2 line-clamp-3 text-sm leading-6 text-gray-300">
              {description}
            </p>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap gap-2">
          {availablePlatforms.length >
          0 ? (
            availablePlatforms.map(
              (platform) => (
                <span
                  key={platform}
                  className="rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-semibold text-white"
                >
                  {platform}
                </span>
              ),
            )
          ) : (
            <span className="rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-semibold text-gray-200">
              Add application IDs
            </span>
          )}

          {formData.app.country && (
            <span className="rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-semibold text-white">
              {
                formData.app
                  .country
              }
            </span>
          )}
        </div>
      </div>

      <div className="flex items-center justify-between gap-4 p-5">
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-gray-950">
            {title}
          </p>

          <p className="mt-1 text-xs text-gray-500">
            Application-install preview
          </p>
        </div>

        <span className="inline-flex min-h-10 shrink-0 items-center rounded-full bg-gray-950 px-5 py-2 text-sm font-semibold text-white">
          View app
        </span>
      </div>
    </div>
  );
}

function PlayerCardPreview({
  formData,
  imagePreviewFailed,
  onImageLoad,
  onImageError,
}: {
  formData: TwitterCardFormData;
  imagePreviewFailed: boolean;
  onImageLoad: () => void;
  onImageError: () => void;
}) {
  const imageUrl =
    formData.image.url.trim();

  const title =
    getPreviewTitle(
      formData,
    );

  const description =
    getPreviewDescription(
      formData,
    );

  const playerWidth =
    parseTwitterCardDimension(
      formData.player.width,
    );

  const playerHeight =
    parseTwitterCardDimension(
      formData.player.height,
    );

  return (
    <div className="overflow-hidden rounded-2xl border border-gray-300 bg-white shadow-sm">
      <div className="relative aspect-video overflow-hidden bg-gray-950">
        {imageUrl &&
        !imagePreviewFailed ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            key={imageUrl}
            src={imageUrl}
            alt={
              formData.image.alt.trim() ||
              "Twitter Player Card preview"
            }
            onLoad={
              onImageLoad
            }
            onError={
              onImageError
            }
            className="h-full w-full object-cover opacity-70"
          />
        ) : (
          <div className="absolute inset-0 bg-linear-to-br from-gray-950 via-blue-950 to-gray-900" />
        )}

        <div className="absolute inset-0 flex flex-col items-center justify-center px-6 text-center">
          <div className="flex h-20 w-20 items-center justify-center rounded-full border border-white/30 bg-black/50 text-4xl text-white shadow-xl backdrop-blur-sm">
            <span aria-hidden="true">
              ▶
            </span>
          </div>

          <p className="mt-4 text-sm font-semibold text-white">
            Embedded player
          </p>

          <p className="mt-1 text-xs text-gray-300">
            {playerWidth !== null &&
            playerHeight !== null
              ? `${playerWidth.toLocaleString()} × ${playerHeight.toLocaleString()}`
              : "Add valid player dimensions"}
          </p>
        </div>
      </div>

      <div className="p-5">
        <h3 className="line-clamp-2 text-xl font-bold leading-7 text-gray-950">
          {title}
        </h3>

        <p className="mt-2 line-clamp-3 text-sm leading-6 text-gray-600">
          {description}
        </p>

        <div className="mt-4 flex flex-wrap gap-2">
          <span className="rounded-full border border-gray-200 bg-gray-50 px-3 py-1 text-xs font-medium text-gray-600">
            Player Card
          </span>

          {formData.player
            .streamContentType && (
            <span className="rounded-full border border-gray-200 bg-gray-50 px-3 py-1 font-mono text-xs font-medium text-gray-600">
              {
                formData.player
                  .streamContentType
              }
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

export default function TwitterCardPreview({
  formData,
  disabled = false,
}: TwitterCardPreviewProps) {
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

  const imageUrl =
    formData.image.url.trim();

  const hasImageUrl =
    imageUrl.length > 0;

  const imagePreviewFailed =
    hasImageUrl &&
    failedImageUrl === imageUrl;

  const previewHtml =
    useMemo(
      () =>
        createTwitterCardPreview(
          formData,
        ),
      [
        formData,
      ],
    );

  const tagCount =
    useMemo(
      () =>
        countTwitterCardTags(
          previewHtml,
        ),
      [
        previewHtml,
      ],
    );

  const lineCount =
    useMemo(
      () =>
        countTwitterCardLines(
          previewHtml,
        ),
      [
        previewHtml,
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

  const handleImageLoad =
    () => {
      setFailedImageUrl(
        (currentValue) =>
          currentValue === imageUrl
            ? null
            : currentValue,
      );
    };

  const handleImageError =
    () => {
      setFailedImageUrl(
        imageUrl,
      );
    };

  const handleCopy =
    async () => {
      if (
        disabled ||
        !previewHtml
      ) {
        return;
      }

      try {
        await copyPreviewHtml(
          previewHtml,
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

  const renderCardPreview =
    () => {
      switch (
        formData.basic.cardType
      ) {
        case "summary":
          return (
            <SummaryCardPreview
              formData={formData}
              imagePreviewFailed={
                imagePreviewFailed
              }
              onImageLoad={
                handleImageLoad
              }
              onImageError={
                handleImageError
              }
            />
          );

        case "app":
          return (
            <AppCardPreview
              formData={formData}
            />
          );

        case "player":
          return (
            <PlayerCardPreview
              formData={formData}
              imagePreviewFailed={
                imagePreviewFailed
              }
              onImageLoad={
                handleImageLoad
              }
              onImageError={
                handleImageError
              }
            />
          );

        case "summary_large_image":
        default:
          return (
            <LargeImageCardPreview
              formData={formData}
              imagePreviewFailed={
                imagePreviewFailed
              }
              onImageLoad={
                handleImageLoad
              }
              onImageError={
                handleImageError
              }
            />
          );
      }
    };

  return (
    <section
      aria-labelledby="twitter-card-preview-heading"
      className="overflow-hidden rounded-3xl border border-gray-200 bg-white shadow-sm"
    >
      <div className="border-b border-gray-200 p-5 sm:p-6">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-blue-700">
              Live preview
            </p>

            <h2
              id="twitter-card-preview-heading"
              className="mt-1 text-lg font-semibold text-gray-950"
            >
              Twitter/X Card preview
            </h2>

            <p className="mt-1 max-w-3xl text-sm leading-6 text-gray-600">
              Review an approximate social card
              and the metadata currently produced
              by the form. Actual platform
              rendering may differ.
            </p>
          </div>

          <span className="inline-flex min-h-9 shrink-0 items-center rounded-full border border-blue-200 bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700">
            {getCardTypeLabel(
              formData.basic
                .cardType,
            )}
          </span>
        </div>
      </div>

      <div className="grid xl:grid-cols-2">
        <div className="border-b border-gray-200 bg-gray-50 p-5 sm:p-6 xl:border-b-0 xl:border-r">
          <div className="mx-auto max-w-2xl">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                Approximate card layout
              </p>

              <span className="rounded-full border border-gray-200 bg-white px-3 py-1 text-xs font-medium text-gray-600">
                Preview only
              </span>
            </div>

            {renderCardPreview()}

            <div className="mt-5 rounded-2xl border border-amber-200 bg-amber-50 p-4">
              <p className="text-sm font-semibold text-amber-950">
                Rendering limitation
              </p>

              <p className="mt-1 text-sm leading-6 text-amber-800">
                Twitter/X can crop images,
                truncate text, omit metadata,
                use cached values or select a
                different layout. Test the final
                public page after deployment.
              </p>
            </div>
          </div>
        </div>

        <div className="min-w-0 bg-gray-950">
          <div className="flex flex-col gap-4 border-b border-gray-800 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-blue-300">
                Live metadata
              </p>

              <p className="mt-1 text-sm font-semibold text-white">
                Generated preview tags
              </p>
            </div>

            <button
              type="button"
              onClick={() => {
                void handleCopy();
              }}
              disabled={
                disabled ||
                !previewHtml
              }
              className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border border-gray-700 bg-gray-900 px-4 py-2 text-sm font-semibold text-white transition hover:border-blue-500 hover:bg-gray-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 focus-visible:ring-offset-gray-950 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <span aria-hidden="true">
                ⧉
              </span>

              Copy preview tags
            </button>
          </div>

          {copyStatus !==
            "idle" && (
            <p
              role={
                copyStatus ===
                "error"
                  ? "alert"
                  : "status"
              }
              aria-live="polite"
              className={`mx-5 mt-5 rounded-xl border px-4 py-3 text-sm font-medium ${
                copyStatus ===
                "error"
                  ? "border-red-800 bg-red-950/50 text-red-200"
                  : "border-emerald-800 bg-emerald-950/50 text-emerald-200"
              }`}
            >
              {copyStatus ===
              "success"
                ? "Preview tags copied successfully."
                : "Preview tags could not be copied. Check clipboard permission and try again."}
            </p>
          )}

          <div className="max-h-128 overflow-auto p-5 sm:p-6">
            <pre className="min-w-max whitespace-pre-wrap break-words font-mono text-sm leading-7 text-gray-200">
              <code>
                {previewHtml}
              </code>
            </pre>
          </div>

          <div className="grid grid-cols-2 gap-px border-t border-gray-800 bg-gray-800 sm:grid-cols-4">
            <div className="bg-gray-950 px-4 py-4">
              <p className="text-xs uppercase tracking-wide text-gray-500">
                Tags
              </p>

              <p className="mt-1 text-lg font-bold tabular-nums text-white">
                {tagCount.toLocaleString()}
              </p>
            </div>

            <div className="bg-gray-950 px-4 py-4">
              <p className="text-xs uppercase tracking-wide text-gray-500">
                Lines
              </p>

              <p className="mt-1 text-lg font-bold tabular-nums text-white">
                {lineCount.toLocaleString()}
              </p>
            </div>

            <div className="bg-gray-950 px-4 py-4">
              <p className="text-xs uppercase tracking-wide text-gray-500">
                Characters
              </p>

              <p className="mt-1 text-lg font-bold tabular-nums text-white">
                {previewHtml.length.toLocaleString()}
              </p>
            </div>

            <div className="bg-gray-950 px-4 py-4">
              <p className="text-xs uppercase tracking-wide text-gray-500">
                Card type
              </p>

              <p className="mt-1 break-words font-mono text-xs font-semibold text-blue-300">
                {
                  formData.basic
                    .cardType
                }
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}