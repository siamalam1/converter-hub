"use client";

import {
  OPEN_GRAPH_PRESETS,
} from "@/lib/seo/open-graph-generator-constants";

import type {
  OpenGraphPreset,
  OpenGraphPresetId,
} from "@/lib/seo/open-graph-generator-types";

type OpenGraphPresetSelectorProps = {
  selectedPresetId: OpenGraphPresetId | null;
  onPresetSelect: (
    preset: OpenGraphPreset,
  ) => void;
  onClearPreset: () => void;
  disabled?: boolean;
};

function getPresetPropertyCount(
  preset: OpenGraphPreset,
): number {
  const {
    basic,
    image,
    advanced,
    article,
    profile,
  } = preset.values;

  let propertyCount = 4;

  if (basic.siteName) {
    propertyCount += 1;
  }

  if (advanced.locale) {
    propertyCount += 1;
  }

  propertyCount +=
    advanced.alternateLocales.length;

  if (advanced.determiner) {
    propertyCount += 1;
  }

  if (image.url) {
    propertyCount += 1;
  }

  if (image.secureUrl) {
    propertyCount += 1;
  }

  if (image.type) {
    propertyCount += 1;
  }

  if (image.width) {
    propertyCount += 1;
  }

  if (image.height) {
    propertyCount += 1;
  }

  if (image.alt) {
    propertyCount += 1;
  }

  if (advanced.audioUrl) {
    propertyCount += 1;
  }

  if (advanced.videoUrl) {
    propertyCount += 1;
  }

  if (basic.type === "article") {
    if (article.publishedTime) {
      propertyCount += 1;
    }

    if (article.modifiedTime) {
      propertyCount += 1;
    }

    if (article.expirationTime) {
      propertyCount += 1;
    }

    propertyCount +=
      article.authorUrls.length;

    if (article.section) {
      propertyCount += 1;
    }

    propertyCount +=
      article.tags.length;
  }

  if (basic.type === "profile") {
    if (profile.firstName) {
      propertyCount += 1;
    }

    if (profile.lastName) {
      propertyCount += 1;
    }

    if (profile.username) {
      propertyCount += 1;
    }

    if (profile.gender) {
      propertyCount += 1;
    }
  }

  return propertyCount;
}

export default function OpenGraphPresetSelector({
  selectedPresetId,
  onPresetSelect,
  onClearPreset,
  disabled = false,
}: OpenGraphPresetSelectorProps) {
  const selectedPreset =
    OPEN_GRAPH_PRESETS.find(
      (preset) =>
        preset.id ===
        selectedPresetId,
    ) ?? null;

  return (
    <section
      aria-labelledby="open-graph-preset-heading"
      className="rounded-3xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6"
    >
      <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-blue-700">
            Quick start
          </p>

          <h2
            id="open-graph-preset-heading"
            className="mt-1 text-lg font-semibold text-gray-950"
          >
            Open Graph presets
          </h2>

          <p className="mt-1 max-w-3xl text-sm leading-6 text-gray-600">
            Load a complete starter
            configuration for a website,
            article, product, profile or video
            page and then replace the example
            values.
          </p>
        </div>

        <button
          type="button"
          onClick={onClearPreset}
          disabled={
            disabled ||
            selectedPresetId === null
          }
          className="inline-flex min-h-10 shrink-0 items-center justify-center gap-2 rounded-xl border border-gray-300 bg-white px-4 py-2 text-sm font-semibold text-gray-700 transition hover:border-red-300 hover:bg-red-50 hover:text-red-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <span aria-hidden="true">
            ×
          </span>

          Clear selection
        </button>
      </div>

      <div
        role="list"
        aria-label="Open Graph metadata presets"
        className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3"
      >
        {OPEN_GRAPH_PRESETS.map(
          (preset) => {
            const isSelected =
              preset.id ===
              selectedPresetId;

            const propertyCount =
              getPresetPropertyCount(
                preset,
              );

            return (
              <button
                key={preset.id}
                type="button"
                role="listitem"
                aria-pressed={
                  isSelected
                }
                onClick={() => {
                  onPresetSelect(
                    preset,
                  );
                }}
                disabled={disabled}
                className={`group flex min-h-72 flex-col rounded-2xl border p-5 text-left shadow-sm transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 ${
                  isSelected
                    ? "border-blue-500 bg-blue-50 ring-2 ring-blue-100"
                    : "border-gray-200 bg-white hover:-translate-y-0.5 hover:border-blue-300 hover:shadow-md"
                }`}
              >
                <div className="flex items-start justify-between gap-4">
                  <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-100 text-2xl transition group-hover:scale-105">
                    <span aria-hidden="true">
                      {preset.icon}
                    </span>
                  </span>

                  <span
                    className={`inline-flex min-h-8 items-center justify-center rounded-full px-3 py-1 text-xs font-semibold ${
                      isSelected
                        ? "bg-blue-600 text-white"
                        : "border border-gray-200 bg-gray-50 text-gray-600"
                    }`}
                  >
                    {isSelected
                      ? "Selected"
                      : `${propertyCount.toLocaleString()} tags`}
                  </span>
                </div>

                <h3 className="mt-5 text-lg font-semibold text-gray-950">
                  {preset.name}
                </h3>

                <p className="mt-2 text-sm leading-6 text-gray-600">
                  {preset.description}
                </p>

                {preset.warning && (
                  <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 px-3 py-3">
                    <p className="text-xs leading-5 text-amber-800">
                      <span className="font-semibold">
                        Note:
                      </span>{" "}
                      {preset.warning}
                    </p>
                  </div>
                )}

                <div className="mt-auto pt-5">
                  <div className="flex flex-wrap gap-2">
                    <span className="rounded-full border border-gray-200 bg-gray-50 px-2.5 py-1 font-mono text-xs font-medium text-gray-600">
                      {preset.values.basic.type}
                    </span>

                    <span className="rounded-full border border-gray-200 bg-gray-50 px-2.5 py-1 font-mono text-xs font-medium text-gray-600">
                      {preset.values.advanced.locale ||
                        "No locale"}
                    </span>

                    <span className="rounded-full border border-gray-200 bg-gray-50 px-2.5 py-1 text-xs font-medium text-gray-600">
                      {preset.values.image.url
                        ? "Image included"
                        : "No image"}
                    </span>
                  </div>
                </div>
              </button>
            );
          },
        )}
      </div>

      {selectedPreset && (
        <div
          role="status"
          aria-live="polite"
          className="mt-5 rounded-2xl border border-emerald-200 bg-emerald-50 p-4"
        >
          <div className="flex items-start gap-3">
            <span
              aria-hidden="true"
              className="mt-0.5 text-xl"
            >
              ✅
            </span>

            <div>
              <p className="text-sm font-semibold text-emerald-950">
                {selectedPreset.name} selected
              </p>

              <p className="mt-1 text-sm leading-6 text-emerald-800">
                The preset configuration has
                been loaded. Replace all
                example.com URLs, example text
                and sample media before
                publishing the generated tags.
              </p>
            </div>
          </div>
        </div>
      )}

      <div className="mt-5 rounded-2xl border border-amber-200 bg-amber-50 p-4">
        <div className="flex items-start gap-3">
          <span
            aria-hidden="true"
            className="mt-0.5 text-xl"
          >
            ⚠️
          </span>

          <div>
            <p className="text-sm font-semibold text-amber-950">
              Presets replace current form data
            </p>

            <p className="mt-1 text-sm leading-6 text-amber-800">
              Selecting a preset replaces every
              basic, image, advanced, article
              and profile field. Clearing the
              selection later removes only the
              visual highlight and keeps the
              loaded values.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}