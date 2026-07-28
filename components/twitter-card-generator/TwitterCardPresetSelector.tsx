"use client";

import {
  TWITTER_CARD_PRESETS,
} from "@/lib/seo/twitter-card-generator-constants";

import {
  countTwitterCardAppFields,
  countTwitterCardPlayerFields,
} from "@/lib/seo/twitter-card-generator-utils";

import type {
  TwitterCardPreset,
  TwitterCardPresetId,
} from "@/lib/seo/twitter-card-generator-types";

type TwitterCardPresetSelectorProps = {
  selectedPresetId:
    | TwitterCardPresetId
    | null;

  onPresetSelect: (
    preset: TwitterCardPreset,
  ) => void;

  onClearPreset: () => void;

  disabled?: boolean;
};

function getPresetEstimatedTagCount(
  preset: TwitterCardPreset,
): number {
  const {
    basic,
    image,
  } = preset.values;

  let tagCount = 3;

  if (basic.siteUsername) {
    tagCount += 1;
  }

  if (basic.creatorUsername) {
    tagCount += 1;
  }

  if (image.url) {
    tagCount += 1;
  }

  if (image.alt) {
    tagCount += 1;
  }

  if (
    basic.cardType === "app"
  ) {
    tagCount +=
      countTwitterCardAppFields(
        preset.values,
      );
  }

  if (
    basic.cardType === "player"
  ) {
    tagCount +=
      countTwitterCardPlayerFields(
        preset.values,
      );
  }

  return tagCount;
}

function getCardTypeLabel(
  cardType: TwitterCardPreset["values"]["basic"]["cardType"],
): string {
  switch (cardType) {
    case "summary":
      return "Summary";

    case "summary_large_image":
      return "Large image";

    case "app":
      return "App Card";

    case "player":
      return "Player Card";

    default:
      return cardType;
  }
}

export default function TwitterCardPresetSelector({
  selectedPresetId,
  onPresetSelect,
  onClearPreset,
  disabled = false,
}: TwitterCardPresetSelectorProps) {
  return (
    <section
      aria-labelledby="twitter-card-preset-selector-heading"
      className="rounded-3xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6"
    >
      <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-blue-700">
            Quick presets
          </p>

          <h2
            id="twitter-card-preset-selector-heading"
            className="mt-1 text-lg font-semibold text-gray-950"
          >
            Start with a Twitter Card template
          </h2>

          <p className="mt-1 max-w-3xl text-sm leading-6 text-gray-600">
            Select a preset to replace the
            current form with a complete
            example. You can edit every loaded
            value afterward.
          </p>
        </div>

        <button
          type="button"
          onClick={
            onClearPreset
          }
          disabled={
            disabled ||
            selectedPresetId === null
          }
          className="inline-flex min-h-10 shrink-0 items-center justify-center rounded-xl border border-gray-300 bg-white px-4 py-2 text-sm font-semibold text-gray-700 transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
        >
          Clear selection
        </button>
      </div>

      <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {TWITTER_CARD_PRESETS.map(
          (preset) => {
            const isSelected =
              selectedPresetId ===
              preset.id;

            const estimatedTagCount =
              getPresetEstimatedTagCount(
                preset,
              );

            const hasImage =
              preset.values.image.url
                .trim().length > 0;

            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => {
                  onPresetSelect(
                    preset,
                  );
                }}
                disabled={disabled}
                aria-pressed={
                  isSelected
                }
                className={`group flex min-h-72 flex-col rounded-2xl border p-5 text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60 ${
                  isSelected
                    ? "border-blue-500 bg-blue-50 shadow-md ring-1 ring-blue-500"
                    : "border-gray-200 bg-white hover:-translate-y-0.5 hover:border-blue-300 hover:shadow-md"
                }`}
              >
                <div className="flex items-start justify-between gap-4">
                  <div
                    className={`flex h-12 w-12 items-center justify-center rounded-2xl text-2xl ${
                      isSelected
                        ? "bg-blue-600 text-white"
                        : "bg-gray-100 text-gray-900 group-hover:bg-blue-50"
                    }`}
                  >
                    <span aria-hidden="true">
                      {preset.icon}
                    </span>
                  </div>

                  <span
                    className={`inline-flex min-h-8 items-center rounded-full border px-3 py-1 text-xs font-semibold ${
                      isSelected
                        ? "border-blue-300 bg-white text-blue-700"
                        : "border-gray-200 bg-gray-50 text-gray-600"
                    }`}
                  >
                    {isSelected
                      ? "Selected"
                      : getCardTypeLabel(
                          preset.values
                            .basic
                            .cardType,
                        )}
                  </span>
                </div>

                <h3 className="mt-5 text-lg font-semibold text-gray-950">
                  {preset.name}
                </h3>

                <p className="mt-2 text-sm leading-6 text-gray-600">
                  {preset.description}
                </p>

                <div className="mt-5 flex flex-wrap gap-2">
                  <span className="rounded-full border border-gray-200 bg-gray-50 px-3 py-1 text-xs font-medium text-gray-600">
                    {
                      preset.values.basic
                        .cardType
                    }
                  </span>

                  <span className="rounded-full border border-gray-200 bg-gray-50 px-3 py-1 text-xs font-medium text-gray-600">
                    {hasImage
                      ? "Image included"
                      : "No image"}
                  </span>

                  <span className="rounded-full border border-gray-200 bg-gray-50 px-3 py-1 text-xs font-medium text-gray-600">
                    About{" "}
                    {estimatedTagCount.toLocaleString()}{" "}
                    tags
                  </span>
                </div>

                {preset.warning && (
                  <div className="mt-5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3">
                    <p className="text-xs font-semibold uppercase tracking-wide text-amber-700">
                      Preset note
                    </p>

                    <p className="mt-1 text-xs leading-5 text-amber-800">
                      {preset.warning}
                    </p>
                  </div>
                )}

                <div className="mt-auto pt-5">
                  <span
                    className={`inline-flex min-h-10 w-full items-center justify-center rounded-xl px-4 py-2 text-sm font-semibold transition ${
                      isSelected
                        ? "bg-blue-600 text-white"
                        : "border border-blue-200 bg-white text-blue-700 group-hover:bg-blue-600 group-hover:text-white"
                    }`}
                  >
                    {isSelected
                      ? "Preset loaded"
                      : "Use this preset"}
                  </span>
                </div>
              </button>
            );
          },
        )}
      </div>

      <div className="mt-6 rounded-2xl border border-blue-200 bg-blue-50 p-4">
        <div className="flex items-start gap-3">
          <span
            aria-hidden="true"
            className="mt-0.5 text-lg"
          >
            ℹ️
          </span>

          <p className="text-sm leading-6 text-blue-800">
            Loading a preset replaces all
            current form values and clears
            previous validation, statistics and
            generated output. Editing any loaded
            field later will clear the selected
            preset highlight.
          </p>
        </div>
      </div>
    </section>
  );
}