"use client";

import {
  ROBOTS_TXT_PRESETS,
} from "@/lib/seo/robots-txt-generator-constants";

import type {
  RobotsTxtPreset,
  RobotsTxtPresetId,
} from "@/lib/seo/robots-txt-generator-types";

type RobotsTxtPresetSelectorProps = {
  selectedPresetId:
    | RobotsTxtPresetId
    | null;

  onPresetSelect: (
    preset: RobotsTxtPreset,
  ) => void;

  onClearPreset: () => void;

  disabled?: boolean;
};

function getPresetSummary(
  preset: RobotsTxtPreset,
): string {
  const groupCount =
    preset.values.crawlerGroups.length;

  const userAgentCount =
    preset.values.crawlerGroups.reduce(
      (total, group) =>
        total +
        group.userAgents.length,
      0,
    );

  const activeRuleCount =
    preset.values.crawlerGroups.reduce(
      (total, group) =>
        total +
        group.rules.filter(
          (rule) =>
            rule.path.trim().length > 0,
        ).length,
      0,
    );

  return `${groupCount} group${
    groupCount === 1 ? "" : "s"
  } · ${userAgentCount} crawler${
    userAgentCount === 1 ? "" : "s"
  } · ${activeRuleCount} active rule${
    activeRuleCount === 1 ? "" : "s"
  }`;
}

export default function RobotsTxtPresetSelector({
  selectedPresetId,
  onPresetSelect,
  onClearPreset,
  disabled = false,
}: RobotsTxtPresetSelectorProps) {
  const selectedPreset =
    ROBOTS_TXT_PRESETS.find(
      (preset) =>
        preset.id ===
        selectedPresetId,
    ) ?? null;

  return (
    <section
      aria-labelledby="robots-preset-heading"
      className="rounded-3xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6"
    >
      <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-blue-700">
            Quick configuration
          </p>

          <h2
            id="robots-preset-heading"
            className="mt-1 text-lg font-semibold text-gray-950"
          >
            Choose a robots.txt preset
          </h2>

          <p className="mt-1 max-w-3xl text-sm leading-6 text-gray-600">
            Start with a common crawler
            configuration, then customize
            every User-agent, rule and global
            directive.
          </p>
        </div>

        <button
          type="button"
          onClick={onClearPreset}
          disabled={
            disabled ||
            selectedPresetId === null
          }
          className="inline-flex min-h-10 shrink-0 items-center justify-center gap-2 rounded-xl border border-gray-300 bg-white px-4 py-2 text-sm font-semibold text-gray-800 transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <span aria-hidden="true">
            ×
          </span>

          Clear selection
        </button>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {ROBOTS_TXT_PRESETS.map(
          (preset) => {
            const isSelected =
              preset.id ===
              selectedPresetId;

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
                className={`group flex min-h-56 flex-col rounded-2xl border p-5 text-left shadow-sm transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 ${
                  isSelected
                    ? "border-blue-500 bg-blue-50 ring-2 ring-blue-100"
                    : "border-gray-200 bg-white hover:-translate-y-0.5 hover:border-blue-300 hover:shadow-md"
                }`}
              >
                <div className="flex items-start justify-between gap-4">
                  <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-gray-200 bg-white text-2xl shadow-sm">
                    <span aria-hidden="true">
                      {preset.icon}
                    </span>
                  </span>

                  <span
                    className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold ${
                      isSelected
                        ? "border-blue-300 bg-white text-blue-700"
                        : "border-gray-200 bg-gray-50 text-gray-600"
                    }`}
                  >
                    {isSelected
                      ? "Selected"
                      : "Preset"}
                  </span>
                </div>

                <h3 className="mt-5 text-base font-semibold text-gray-950">
                  {preset.name}
                </h3>

                <p className="mt-2 text-sm leading-6 text-gray-600">
                  {preset.description}
                </p>

                <p className="mt-auto pt-5 text-xs font-medium leading-5 text-gray-500">
                  {getPresetSummary(
                    preset,
                  )}
                </p>

                {preset.warning && (
                  <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 px-3 py-3">
                    <p className="text-xs font-semibold leading-5 text-amber-900">
                      ⚠️ {preset.warning}
                    </p>
                  </div>
                )}
              </button>
            );
          },
        )}
      </div>

      {selectedPreset && (
        <div
          role="status"
          aria-live="polite"
          className="mt-6 rounded-2xl border border-blue-200 bg-blue-50 p-5"
        >
          <div className="flex items-start gap-4">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-white text-2xl shadow-sm">
              <span aria-hidden="true">
                {selectedPreset.icon}
              </span>
            </span>

            <div className="min-w-0">
              <p className="text-sm font-semibold text-blue-950">
                {selectedPreset.name} selected
              </p>

              <p className="mt-1 text-sm leading-6 text-blue-800">
                The preset values are now
                ready to be applied to the
                editor. You can modify every
                generated group, User-agent,
                rule and global setting.
              </p>

              {selectedPreset.warning && (
                <p className="mt-3 text-sm font-semibold leading-6 text-amber-800">
                  Warning:{" "}
                  {selectedPreset.warning}
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      <div className="mt-6 rounded-2xl border border-amber-200 bg-amber-50 p-4">
        <div className="flex items-start gap-3">
          <span
            aria-hidden="true"
            className="text-xl"
          >
            ⚠️
          </span>

          <div>
            <p className="text-sm font-semibold text-amber-950">
              Review presets before publishing
            </p>

            <p className="mt-1 text-sm leading-6 text-amber-800">
              A robots.txt preset is only a
              starting point. Confirm that
              every blocked path, crawler
              name, Sitemap URL and Host
              value matches the actual
              website configuration.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}