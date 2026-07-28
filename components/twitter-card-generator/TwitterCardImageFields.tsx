"use client";

import {
  TWITTER_CARD_DEFAULT_FORM_DATA,
  TWITTER_CARD_IMAGE_ALT_MAX_LENGTH,
  TWITTER_CARD_MAX_URL_LENGTH,
  TWITTER_CARD_RECOMMENDED_LARGE_IMAGE_HEIGHT,
  TWITTER_CARD_RECOMMENDED_LARGE_IMAGE_WIDTH,
  TWITTER_CARD_RECOMMENDED_SUMMARY_IMAGE_HEIGHT,
  TWITTER_CARD_RECOMMENDED_SUMMARY_IMAGE_WIDTH,
} from "@/lib/seo/twitter-card-generator-constants";

import {
  analyzeTwitterCardImage,
} from "@/lib/seo/twitter-card-generator-utils";

import type {
  TwitterCardImageData,
  TwitterCardType,
} from "@/lib/seo/twitter-card-generator-types";

type TwitterCardImageFieldsProps = {
  cardType: TwitterCardType;
  imageData: TwitterCardImageData;
  onImageDataChange: (
    value: TwitterCardImageData,
  ) => void;
  disabled?: boolean;
};

type ImageDimensionPreset = {
  label: string;
  description: string;
  width: number;
  height: number;
};

const IMAGE_DIMENSION_PRESETS: readonly ImageDimensionPreset[] =
  [
    {
      label: "Summary square",
      description:
        "Recommended for compact Summary Cards.",
      width:
        TWITTER_CARD_RECOMMENDED_SUMMARY_IMAGE_WIDTH,
      height:
        TWITTER_CARD_RECOMMENDED_SUMMARY_IMAGE_HEIGHT,
    },
    {
      label: "Large landscape",
      description:
        "Recommended for large-image Twitter Cards.",
      width:
        TWITTER_CARD_RECOMMENDED_LARGE_IMAGE_WIDTH,
      height:
        TWITTER_CARD_RECOMMENDED_LARGE_IMAGE_HEIGHT,
    },
  ];

function getCardImageGuidance(
  cardType: TwitterCardType,
): string {
  switch (cardType) {
    case "summary":
      return "A square image works best with the Summary Card layout.";

    case "summary_large_image":
      return "Use a wide landscape image for the Summary Large Image layout.";

    case "app":
      return "App Cards primarily use application metadata, but an image can provide fallback sharing metadata.";

    case "player":
      return "The image acts as a fallback preview before the embedded player loads.";

    default:
      return "";
  }
}

export default function TwitterCardImageFields({
  cardType,
  imageData,
  onImageDataChange,
  disabled = false,
}: TwitterCardImageFieldsProps) {
  const updateImageData = <
    TField extends keyof TwitterCardImageData,
  >(
    field: TField,
    value: TwitterCardImageData[TField],
  ) => {
    onImageDataChange({
      ...imageData,
      [field]: value,
    });
  };

  const applyDimensionPreset = (
    preset: ImageDimensionPreset,
  ) => {
    onImageDataChange({
      ...imageData,
      width: String(preset.width),
      height: String(preset.height),
    });
  };

  const clearImageData = () => {
    onImageDataChange({
      url: "",
      alt: "",
      width: "",
      height: "",
    });
  };

  const imageAnalysis =
    analyzeTwitterCardImage({
      ...TWITTER_CARD_DEFAULT_FORM_DATA,

      basic: {
        ...TWITTER_CARD_DEFAULT_FORM_DATA.basic,
        cardType,
      },

      image: imageData,
    });

  const imageGuidance =
    getCardImageGuidance(cardType);

  const hasImageData = [
    imageData.url,
    imageData.alt,
    imageData.width,
    imageData.height,
  ].some(
    (value) =>
      value.trim().length > 0,
  );

  return (
    <section
      aria-labelledby="twitter-card-image-fields-heading"
      className="overflow-hidden rounded-3xl border border-gray-200 bg-white shadow-sm"
    >
      <div className="border-b border-gray-200 p-5 sm:p-6">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-blue-700">
              Visual metadata
            </p>

            <h2
              id="twitter-card-image-fields-heading"
              className="mt-1 text-lg font-semibold text-gray-950"
            >
              Twitter Card image
            </h2>

            <p className="mt-1 max-w-3xl text-sm leading-6 text-gray-600">
              Add the public image URL, accessible
              alternative text and the original image
              dimensions.
            </p>
          </div>

          <button
            type="button"
            onClick={clearImageData}
            disabled={
              disabled ||
              !hasImageData
            }
            className="inline-flex min-h-10 shrink-0 items-center justify-center rounded-xl border border-gray-300 bg-white px-4 py-2 text-sm font-semibold text-gray-700 transition hover:border-red-300 hover:bg-red-50 hover:text-red-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Clear image
          </button>
        </div>

        {imageGuidance && (
          <div className="mt-4 rounded-2xl border border-blue-200 bg-blue-50 px-4 py-3 text-sm leading-6 text-blue-800">
            {imageGuidance}
          </div>
        )}
      </div>

      <div className="space-y-6 p-5 sm:p-6">
        <div>
          <label
            htmlFor="twitter-image-url"
            className="block text-sm font-semibold text-gray-900"
          >
            Image URL
          </label>

          <input
            id="twitter-image-url"
            type="url"
            value={imageData.url}
            onChange={(event) => {
              updateImageData(
                "url",
                event.target.value,
              );
            }}
            disabled={disabled}
            maxLength={
              TWITTER_CARD_MAX_URL_LENGTH
            }
            placeholder="https://example.com/images/social-preview.jpg"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            inputMode="url"
            className="mt-2 min-h-12 w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm text-gray-950 outline-none transition placeholder:text-gray-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-500"
          />

          <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-gray-500">
            <span>
              Use an absolute HTTP or HTTPS image URL.
            </span>

            <span>
              {imageData.url.length.toLocaleString()}
              {" / "}
              {TWITTER_CARD_MAX_URL_LENGTH.toLocaleString()}
            </span>
          </div>
        </div>

        <div>
          <label
            htmlFor="twitter-image-alt"
            className="block text-sm font-semibold text-gray-900"
          >
            Image alternative text
          </label>

          <textarea
            id="twitter-image-alt"
            value={imageData.alt}
            onChange={(event) => {
              updateImageData(
                "alt",
                event.target.value,
              );
            }}
            disabled={disabled}
            maxLength={
              TWITTER_CARD_IMAGE_ALT_MAX_LENGTH
            }
            rows={4}
            placeholder="Describe the important visual content of the image."
            className="mt-2 w-full resize-y rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm leading-6 text-gray-950 outline-none transition placeholder:text-gray-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-500"
          />

          <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-gray-500">
            <span>
              Keep the description concise and meaningful.
            </span>

            <span
              className={
                imageData.alt.length >=
                TWITTER_CARD_IMAGE_ALT_MAX_LENGTH
                  ? "font-semibold text-red-700"
                  : ""
              }
            >
              {imageData.alt.length.toLocaleString()}
              {" / "}
              {TWITTER_CARD_IMAGE_ALT_MAX_LENGTH.toLocaleString()}
              {" characters"}
            </span>
          </div>
        </div>

        <div>
          <div>
            <h3 className="text-sm font-semibold text-gray-900">
              Image dimensions
            </h3>

            <p className="mt-1 text-sm leading-6 text-gray-600">
              Enter the original image width and
              height in pixels.
            </p>
          </div>

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="twitter-image-width"
                className="block text-sm font-medium text-gray-800"
              >
                Width
              </label>

              <div className="relative mt-2">
                <input
                  id="twitter-image-width"
                  type="number"
                  min="1"
                  step="1"
                  value={imageData.width}
                  onChange={(event) => {
                    updateImageData(
                      "width",
                      event.target.value,
                    );
                  }}
                  disabled={disabled}
                  placeholder="1200"
                  inputMode="numeric"
                  className="min-h-12 w-full rounded-xl border border-gray-300 bg-white px-4 py-3 pr-14 text-sm text-gray-950 outline-none transition placeholder:text-gray-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-500"
                />

                <span className="pointer-events-none absolute inset-y-0 right-4 flex items-center text-xs font-medium text-gray-500">
                  px
                </span>
              </div>
            </div>

            <div>
              <label
                htmlFor="twitter-image-height"
                className="block text-sm font-medium text-gray-800"
              >
                Height
              </label>

              <div className="relative mt-2">
                <input
                  id="twitter-image-height"
                  type="number"
                  min="1"
                  step="1"
                  value={imageData.height}
                  onChange={(event) => {
                    updateImageData(
                      "height",
                      event.target.value,
                    );
                  }}
                  disabled={disabled}
                  placeholder="628"
                  inputMode="numeric"
                  className="min-h-12 w-full rounded-xl border border-gray-300 bg-white px-4 py-3 pr-14 text-sm text-gray-950 outline-none transition placeholder:text-gray-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-500"
                />

                <span className="pointer-events-none absolute inset-y-0 right-4 flex items-center text-xs font-medium text-gray-500">
                  px
                </span>
              </div>
            </div>
          </div>

          <div className="mt-4 grid gap-3 md:grid-cols-2">
            {IMAGE_DIMENSION_PRESETS.map(
              (preset) => {
                const isSelected =
                  imageData.width ===
                    String(preset.width) &&
                  imageData.height ===
                    String(preset.height);

                return (
                  <button
                    key={`${preset.width}-${preset.height}`}
                    type="button"
                    onClick={() => {
                      applyDimensionPreset(
                        preset,
                      );
                    }}
                    disabled={disabled}
                    aria-pressed={
                      isSelected
                    }
                    className={`rounded-2xl border p-4 text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 ${
                      isSelected
                        ? "border-blue-500 bg-blue-50"
                        : "border-gray-200 bg-gray-50 hover:border-blue-300 hover:bg-blue-50/60"
                    }`}
                  >
                    <span className="block text-sm font-semibold text-gray-950">
                      {preset.label}
                    </span>

                    <span className="mt-1 block text-xs font-medium text-blue-700">
                      {preset.width.toLocaleString()}
                      {" × "}
                      {preset.height.toLocaleString()}
                      {" px"}
                    </span>

                    <span className="mt-2 block text-xs leading-5 text-gray-600">
                      {preset.description}
                    </span>
                  </button>
                );
              },
            )}
          </div>
        </div>

        {imageAnalysis.width !== null &&
          imageAnalysis.height !== null && (
            <div className="rounded-2xl border border-gray-200 bg-gray-50 p-4">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <p className="text-sm font-semibold text-gray-950">
                    Image analysis
                  </p>

                  <p className="mt-1 text-sm leading-6 text-gray-600">
                    {imageAnalysis.width.toLocaleString()}
                    {" × "}
                    {imageAnalysis.height.toLocaleString()}
                    {" px"}
                  </p>
                </div>

                <span className="inline-flex min-h-9 items-center rounded-full border border-blue-200 bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700">
                  {
                    imageAnalysis.aspectRatioLabel
                  }
                </span>
              </div>

              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <div
                  className={`rounded-xl border px-4 py-3 text-sm ${
                    imageAnalysis.isValidWidth &&
                    imageAnalysis.isValidHeight
                      ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                      : "border-red-200 bg-red-50 text-red-800"
                  }`}
                >
                  {imageAnalysis.isValidWidth &&
                  imageAnalysis.isValidHeight
                    ? "The image dimensions are valid."
                    : "Enter valid positive image dimensions."}
                </div>

                <div
                  className={`rounded-xl border px-4 py-3 text-sm ${
                    imageAnalysis.isBelowRecommendedSize
                      ? "border-amber-200 bg-amber-50 text-amber-800"
                      : "border-emerald-200 bg-emerald-50 text-emerald-800"
                  }`}
                >
                  {imageAnalysis.isBelowRecommendedSize
                    ? "The image is below the recommended size."
                    : "The image meets the recommended size."}
                </div>
              </div>
            </div>
          )}
      </div>
    </section>
  );
}