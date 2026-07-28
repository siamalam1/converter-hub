"use client";

import {
  useId,
  useMemo,
  useState,
} from "react";

import {
  OPEN_GRAPH_IMAGE_ALT_MAX_LENGTH,
  OPEN_GRAPH_IMAGE_TYPE_OPTIONS,
  OPEN_GRAPH_MIN_IMAGE_HEIGHT,
  OPEN_GRAPH_MIN_IMAGE_WIDTH,
  OPEN_GRAPH_RECOMMENDED_IMAGE_HEIGHT,
  OPEN_GRAPH_RECOMMENDED_IMAGE_WIDTH,
} from "@/lib/seo/open-graph-generator-constants";

import {
  analyzeOpenGraphImage,
} from "@/lib/seo/open-graph-generator-utils";

import type {
  OpenGraphFormData,
  OpenGraphImageData,
  OpenGraphImageType,
} from "@/lib/seo/open-graph-generator-types";

type OpenGraphImageFieldsProps = {
  imageData: OpenGraphImageData;
  onImageDataChange: (
    nextImageData: OpenGraphImageData,
  ) => void;
  disabled?: boolean;
};

export default function OpenGraphImageFields({
  imageData,
  onImageDataChange,
  disabled = false,
}: OpenGraphImageFieldsProps) {
  const componentId =
    useId();

  const imageUrlId =
    `${componentId}-image-url`;

  const secureImageUrlId =
    `${componentId}-secure-image-url`;

  const imageTypeId =
    `${componentId}-image-type`;

  const imageWidthId =
    `${componentId}-image-width`;

  const imageHeightId =
    `${componentId}-image-height`;

  const imageAltId =
    `${componentId}-image-alt`;

  const [
    imagePreviewFailed,
    setImagePreviewFailed,
  ] =
    useState(false);

  const imageAnalysis =
    useMemo(
      () =>
        analyzeOpenGraphImage({
          basic: {
            title: "",
            description: "",
            pageUrl: "",
            type: "website",
            siteName: "",
          },

          image:
            imageData,

          advanced: {
            locale: "",
            alternateLocales: [],
            determiner: "",
            audioUrl: "",
            videoUrl: "",
          },

          article: {
            publishedTime: "",
            modifiedTime: "",
            expirationTime: "",
            authorUrls: [],
            section: "",
            tags: [],
          },

          profile: {
            firstName: "",
            lastName: "",
            username: "",
            gender: "",
          },
        } satisfies OpenGraphFormData),
      [
        imageData,
      ],
    );

  const updateImageData = (
    partialData: Partial<OpenGraphImageData>,
  ) => {
    onImageDataChange({
      ...imageData,
      ...partialData,
    });
  };

  const hasImageUrl =
    imageData.url.trim().length >
    0;

  const hasValidDimensions =
    imageAnalysis.width !== null &&
    imageAnalysis.height !== null;

  const hasRecommendedRatio =
    imageAnalysis.aspectRatio !==
      null &&
    Math.abs(
      imageAnalysis.aspectRatio -
        OPEN_GRAPH_RECOMMENDED_IMAGE_WIDTH /
          OPEN_GRAPH_RECOMMENDED_IMAGE_HEIGHT,
    ) <= 0.05;

  return (
    <section
      aria-labelledby="open-graph-image-fields-heading"
      className="rounded-3xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6"
    >
      <div>
        <p className="text-xs font-semibold uppercase tracking-wide text-blue-700">
          Social preview media
        </p>

        <h2
          id="open-graph-image-fields-heading"
          className="mt-1 text-lg font-semibold text-gray-950"
        >
          Open Graph image
        </h2>

        <p className="mt-1 max-w-3xl text-sm leading-6 text-gray-600">
          Add a publicly accessible image and
          describe its format, dimensions and
          alternative text for social-sharing
          cards.
        </p>
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="space-y-6">
          <div>
            <label
              htmlFor={imageUrlId}
              className="text-sm font-semibold text-gray-900"
            >
              Primary image URL
            </label>

            <input
              id={imageUrlId}
              type="url"
              value={imageData.url}
              onChange={(event) => {
                updateImageData({
                  url:
                    event.target.value,
                });

                setImagePreviewFailed(
                  false,
                );
              }}
              disabled={disabled}
              inputMode="url"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              placeholder="https://example.com/images/social-preview.jpg"
              className="mt-2 min-h-12 w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm text-gray-950 shadow-sm outline-none transition placeholder:text-gray-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-100 disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-500"
            />

            <p className="mt-2 text-xs leading-5 text-gray-500">
              The URL must be publicly
              accessible to social-platform
              crawlers.
            </p>
          </div>

          <div>
            <label
              htmlFor={secureImageUrlId}
              className="text-sm font-semibold text-gray-900"
            >
              Secure image URL
            </label>

            <input
              id={secureImageUrlId}
              type="url"
              value={
                imageData.secureUrl
              }
              onChange={(event) => {
                updateImageData({
                  secureUrl:
                    event.target.value,
                });
              }}
              disabled={disabled}
              inputMode="url"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              placeholder="https://example.com/images/social-preview.jpg"
              className="mt-2 min-h-12 w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm text-gray-950 shadow-sm outline-none transition placeholder:text-gray-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-100 disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-500"
            />

            <p className="mt-2 text-xs leading-5 text-gray-500">
              This optional value generates
              `og:image:secure_url` and should
              normally use HTTPS.
            </p>
          </div>

          <div className="grid gap-5 sm:grid-cols-3">
            <div>
              <label
                htmlFor={imageTypeId}
                className="text-sm font-semibold text-gray-900"
              >
                Image type
              </label>

              <select
                id={imageTypeId}
                value={imageData.type}
                onChange={(event) => {
                  updateImageData({
                    type:
                      event.target
                        .value as OpenGraphImageType,
                  });
                }}
                disabled={disabled}
                className="mt-2 min-h-12 w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm text-gray-950 shadow-sm outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100 disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-500"
              >
                {OPEN_GRAPH_IMAGE_TYPE_OPTIONS.map(
                  (option) => (
                    <option
                      key={
                        option.value ||
                        "not-specified"
                      }
                      value={
                        option.value
                      }
                    >
                      {option.label}
                      {option.extension
                        ? ` — ${option.extension}`
                        : ""}
                    </option>
                  ),
                )}
              </select>
            </div>

            <div>
              <label
                htmlFor={imageWidthId}
                className="text-sm font-semibold text-gray-900"
              >
                Width
              </label>

              <div className="relative mt-2">
                <input
                  id={imageWidthId}
                  type="number"
                  min="1"
                  step="1"
                  value={
                    imageData.width
                  }
                  onChange={(event) => {
                    updateImageData({
                      width:
                        event.target.value,
                    });
                  }}
                  disabled={disabled}
                  inputMode="numeric"
                  placeholder="1200"
                  className="min-h-12 w-full rounded-xl border border-gray-300 bg-white px-4 py-3 pr-12 text-sm text-gray-950 shadow-sm outline-none transition placeholder:text-gray-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-100 disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-500"
                />

                <span className="pointer-events-none absolute inset-y-0 right-4 flex items-center text-xs font-semibold text-gray-500">
                  px
                </span>
              </div>
            </div>

            <div>
              <label
                htmlFor={imageHeightId}
                className="text-sm font-semibold text-gray-900"
              >
                Height
              </label>

              <div className="relative mt-2">
                <input
                  id={imageHeightId}
                  type="number"
                  min="1"
                  step="1"
                  value={
                    imageData.height
                  }
                  onChange={(event) => {
                    updateImageData({
                      height:
                        event.target.value,
                    });
                  }}
                  disabled={disabled}
                  inputMode="numeric"
                  placeholder="630"
                  className="min-h-12 w-full rounded-xl border border-gray-300 bg-white px-4 py-3 pr-12 text-sm text-gray-950 shadow-sm outline-none transition placeholder:text-gray-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-100 disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-500"
                />

                <span className="pointer-events-none absolute inset-y-0 right-4 flex items-center text-xs font-semibold text-gray-500">
                  px
                </span>
              </div>
            </div>
          </div>

          <div>
            <label
              htmlFor={imageAltId}
              className="text-sm font-semibold text-gray-900"
            >
              Image alternative text
            </label>

            <textarea
              id={imageAltId}
              value={imageData.alt}
              onChange={(event) => {
                updateImageData({
                  alt:
                    event.target.value,
                });
              }}
              maxLength={
                OPEN_GRAPH_IMAGE_ALT_MAX_LENGTH
              }
              disabled={disabled}
              rows={4}
              placeholder="Describe the important visual content of the social preview image."
              className="mt-2 w-full resize-y rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm leading-6 text-gray-950 shadow-sm outline-none transition placeholder:text-gray-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-100 disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-500"
            />

            <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs">
              <span
                className={
                  imageData.alt.length > 0
                    ? "text-emerald-700"
                    : "text-gray-500"
                }
              >
                {imageData.alt.length.toLocaleString()}{" "}
                /{" "}
                {OPEN_GRAPH_IMAGE_ALT_MAX_LENGTH.toLocaleString()}{" "}
                characters
              </span>

              <span className="text-gray-500">
                Generates og:image:alt
              </span>
            </div>
          </div>
        </div>

        <aside className="self-start overflow-hidden rounded-2xl border border-gray-200 bg-gray-50">
          <div className="border-b border-gray-200 bg-white px-4 py-4">
            <p className="text-sm font-semibold text-gray-950">
              Image preview
            </p>

            <p className="mt-1 text-xs leading-5 text-gray-500">
              Browser loading does not confirm
              that every social crawler can
              access the image.
            </p>
          </div>

          <div className="aspect-[1.91/1] overflow-hidden bg-gray-200">
            {hasImageUrl &&
            !imagePreviewFailed ? (
              // A standard img element is used because
              // users may enter arbitrary remote hosts
              // that are not configured in next/image.
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={imageData.url}
                alt={
                  imageData.alt ||
                  "Open Graph preview"
                }
                onLoad={() => {
                  setImagePreviewFailed(
                    false,
                  );
                }}
                onError={() => {
                  setImagePreviewFailed(
                    true,
                  );
                }}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full min-h-44 flex-col items-center justify-center px-6 text-center">
                <span
                  aria-hidden="true"
                  className="text-4xl"
                >
                  🖼️
                </span>

                <p className="mt-3 text-sm font-semibold text-gray-700">
                  {imagePreviewFailed
                    ? "Image preview unavailable"
                    : "Add an image URL"}
                </p>

                <p className="mt-1 text-xs leading-5 text-gray-500">
                  {imagePreviewFailed
                    ? "The remote image could not be loaded by this browser."
                    : "The social preview image will appear here."}
                </p>
              </div>
            )}
          </div>

          <div className="space-y-3 p-4">
            <div className="flex items-center justify-between gap-4">
              <span className="text-xs font-medium text-gray-600">
                Dimensions
              </span>

              <span className="text-xs font-semibold text-gray-950">
                {hasValidDimensions
                  ? `${imageAnalysis.width} × ${imageAnalysis.height} px`
                  : "Not available"}
              </span>
            </div>

            <div className="flex items-center justify-between gap-4">
              <span className="text-xs font-medium text-gray-600">
                Aspect ratio
              </span>

              <span className="text-xs font-semibold text-gray-950">
                {
                  imageAnalysis.aspectRatioLabel
                }
              </span>
            </div>

            <div className="flex items-center justify-between gap-4">
              <span className="text-xs font-medium text-gray-600">
                Recommended size
              </span>

              <span
                className={`text-xs font-semibold ${
                  imageAnalysis.isRecommendedSize
                    ? "text-emerald-700"
                    : "text-gray-700"
                }`}
              >
                {
                  OPEN_GRAPH_RECOMMENDED_IMAGE_WIDTH
                }{" "}
                ×{" "}
                {
                  OPEN_GRAPH_RECOMMENDED_IMAGE_HEIGHT
                }
              </span>
            </div>

            <div className="flex items-center justify-between gap-4">
              <span className="text-xs font-medium text-gray-600">
                Ratio status
              </span>

              <span
                className={`text-xs font-semibold ${
                  hasRecommendedRatio
                    ? "text-emerald-700"
                    : "text-amber-700"
                }`}
              >
                {hasRecommendedRatio
                  ? "Near 1.91:1"
                  : "Review ratio"}
              </span>
            </div>
          </div>
        </aside>
      </div>

      <div className="mt-6 grid gap-4 md:grid-cols-3">
        <div className="rounded-2xl border border-blue-200 bg-blue-50 p-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-blue-700">
            Recommended
          </p>

          <p className="mt-2 text-xl font-bold text-blue-950">
            {
              OPEN_GRAPH_RECOMMENDED_IMAGE_WIDTH
            }{" "}
            ×{" "}
            {
              OPEN_GRAPH_RECOMMENDED_IMAGE_HEIGHT
            }
          </p>

          <p className="mt-1 text-xs leading-5 text-blue-800">
            Common wide social-sharing image
            size.
          </p>
        </div>

        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-amber-700">
            Minimum guidance
          </p>

          <p className="mt-2 text-xl font-bold text-amber-950">
            {
              OPEN_GRAPH_MIN_IMAGE_WIDTH
            }{" "}
            ×{" "}
            {
              OPEN_GRAPH_MIN_IMAGE_HEIGHT
            }
          </p>

          <p className="mt-1 text-xs leading-5 text-amber-800">
            Smaller dimensions trigger a
            validation warning.
          </p>
        </div>

        <div
          className={`rounded-2xl border p-4 ${
            imageAnalysis.isBelowMinimumSize
              ? "border-red-200 bg-red-50"
              : hasValidDimensions
                ? "border-emerald-200 bg-emerald-50"
                : "border-gray-200 bg-gray-50"
          }`}
        >
          <p
            className={`text-xs font-semibold uppercase tracking-wide ${
              imageAnalysis.isBelowMinimumSize
                ? "text-red-700"
                : hasValidDimensions
                  ? "text-emerald-700"
                  : "text-gray-600"
            }`}
          >
            Current status
          </p>

          <p
            className={`mt-2 text-lg font-bold ${
              imageAnalysis.isBelowMinimumSize
                ? "text-red-950"
                : hasValidDimensions
                  ? "text-emerald-950"
                  : "text-gray-950"
            }`}
          >
            {imageAnalysis.isBelowMinimumSize
              ? "Below minimum"
              : hasValidDimensions
                ? "Dimensions available"
                : "Incomplete"}
          </p>

          <p
            className={`mt-1 text-xs leading-5 ${
              imageAnalysis.isBelowMinimumSize
                ? "text-red-800"
                : hasValidDimensions
                  ? "text-emerald-800"
                  : "text-gray-600"
            }`}
          >
            {imageAnalysis.isBelowMinimumSize
              ? "Use a larger social-sharing image."
              : hasValidDimensions
                ? "Final validation will check size and ratio."
                : "Enter positive whole-number dimensions."}
          </p>
        </div>
      </div>

      <div className="mt-6 rounded-2xl border border-amber-200 bg-amber-50 p-4">
        <div className="flex items-start gap-3">
          <span
            aria-hidden="true"
            className="mt-0.5 text-xl"
          >
            ⚠️
          </span>

          <div>
            <p className="text-sm font-semibold text-amber-950">
              Public image access is required
            </p>

            <p className="mt-1 text-sm leading-6 text-amber-800">
              The Tool only generates metadata.
              It does not upload, resize or host
              the image. The final URL must be
              accessible without authentication
              or local-network access.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}