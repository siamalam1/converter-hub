"use client";

import {
  META_TAG_PRESETS,
} from "@/lib/seo/meta-tag-generator-constants";

import type {
  MetaTagPreset,
  MetaTagPresetId,
} from "@/lib/seo/meta-tag-generator-types";

type MetaTagPresetSelectorProps = {
  selectedPresetId:
    | MetaTagPresetId
    | null;

  onPresetSelect: (
    preset: MetaTagPreset,
  ) => void;

  onClearPreset: () => void;

  disabled?: boolean;
};

function PresetCard({
  preset,
  isSelected,
  onSelect,
  disabled,
}: {
  preset: MetaTagPreset;
  isSelected: boolean;

  onSelect: (
    preset: MetaTagPreset,
  ) => void;

  disabled: boolean;
}) {
  return (
    <button
      type="button"
      onClick={() => {
        onSelect(preset);
      }}
      disabled={disabled}
      aria-pressed={isSelected}
      className={`flex min-h-40 flex-col rounded-2xl border p-5 text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60 ${
        isSelected
          ? "border-blue-500 bg-blue-50 ring-2 ring-blue-100"
          : "border-gray-200 bg-white hover:-translate-y-0.5 hover:border-blue-300 hover:bg-blue-50 hover:shadow-sm"
      }`}
    >
      <span
        aria-hidden="true"
        className="text-3xl"
      >
        {preset.icon}
      </span>

      <span className="mt-4 block text-base font-semibold text-gray-950">
        {preset.name}
      </span>

      <span className="mt-2 block text-sm leading-6 text-gray-600">
        {preset.description}
      </span>

      <span
        className={`mt-auto pt-4 text-xs font-semibold uppercase tracking-wide ${
          isSelected
            ? "text-blue-700"
            : "text-gray-500"
        }`}
      >
        {isSelected
          ? "Selected preset"
          : "Apply preset"}
      </span>
    </button>
  );
}

export default function MetaTagPresetSelector({
  selectedPresetId,
  onPresetSelect,
  onClearPreset,
  disabled = false,
}: MetaTagPresetSelectorProps) {
  const selectedPreset =
    META_TAG_PRESETS.find(
      (preset) =>
        preset.id ===
        selectedPresetId,
    ) ?? null;

  return (
    <section
      aria-labelledby="meta-tag-presets-heading"
      className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6"
    >
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-blue-600">
            Quick start
          </p>

          <h2
            id="meta-tag-presets-heading"
            className="mt-1 text-lg font-semibold text-gray-950"
          >
            Choose a meta-tag preset
          </h2>

          <p className="mt-1 max-w-3xl text-sm leading-6 text-gray-600">
            Start with a practical template
            for a common page type. Preset
            values remain fully editable
            after they are applied.
          </p>
        </div>

        <button
          type="button"
          onClick={onClearPreset}
          disabled={
            disabled ||
            selectedPresetId === null
          }
          className="inline-flex min-h-10 shrink-0 items-center justify-center gap-2 rounded-xl border border-gray-300 bg-white px-4 py-2 text-sm font-semibold text-gray-700 transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <span aria-hidden="true">
            ×
          </span>

          Clear selection
        </button>
      </div>

      {selectedPreset && (
        <div
          role="status"
          aria-live="polite"
          className="mt-5 rounded-2xl border border-blue-200 bg-blue-50 p-4"
        >
          <div className="flex items-start gap-3">
            <span
              aria-hidden="true"
              className="text-2xl"
            >
              {selectedPreset.icon}
            </span>

            <div>
              <p className="text-sm font-semibold text-blue-950">
                {selectedPreset.name} preset
                selected
              </p>

              <p className="mt-1 text-sm leading-6 text-blue-800">
                Relevant title,
                description, keywords and
                configuration values have
                been applied. Review and
                customize them before
                generating the final tags.
              </p>
            </div>
          </div>
        </div>
      )}

      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {META_TAG_PRESETS.map(
          (preset) => (
            <PresetCard
              key={preset.id}
              preset={preset}
              isSelected={
                selectedPresetId ===
                preset.id
              }
              onSelect={
                onPresetSelect
              }
              disabled={disabled}
            />
          ),
        )}
      </div>

      <div className="mt-6 rounded-2xl border border-amber-200 bg-amber-50 p-4">
        <div className="flex items-start gap-3">
          <span
            aria-hidden="true"
            className="text-xl"
          >
            💡
          </span>

          <div>
            <p className="text-sm font-semibold text-amber-950">
              Presets are starting points
            </p>

            <p className="mt-1 text-sm leading-6 text-amber-800">
              Replace placeholder brand,
              product, author, business and
              location names with real page
              information. Do not publish a
              preset unchanged.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}