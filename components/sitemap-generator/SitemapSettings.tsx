"use client";

import {
  useId,
} from "react";

import {
  SITEMAP_DEFAULT_CHANGE_FREQUENCY_OPTIONS,
  SITEMAP_DEFAULT_PRIORITY_OPTIONS,
  SITEMAP_SORT_OPTIONS,
} from "@/lib/seo/sitemap-generator-constants";

import type {
  SitemapChangeFrequency,
  SitemapGlobalSettings,
  SitemapSortMode,
} from "@/lib/seo/sitemap-generator-types";

type SitemapSettingsProps = {
  settings: SitemapGlobalSettings;
  onSettingsChange: (
    nextSettings: SitemapGlobalSettings,
  ) => void;
  disabled?: boolean;
};

type ToggleFieldProps = {
  id: string;
  checked: boolean;
  label: string;
  description: string;
  onChange: (
    checked: boolean,
  ) => void;
  disabled?: boolean;
};

function ToggleField({
  id,
  checked,
  label,
  description,
  onChange,
  disabled = false,
}: ToggleFieldProps) {
  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-4">
      <div className="flex items-start justify-between gap-4">
        <div>
          <label
            htmlFor={id}
            className="cursor-pointer text-sm font-semibold text-gray-950"
          >
            {label}
          </label>

          <p className="mt-1 text-xs leading-5 text-gray-600">
            {description}
          </p>
        </div>

        <label
          htmlFor={id}
          className="relative inline-flex shrink-0 cursor-pointer items-center"
        >
          <input
            id={id}
            type="checkbox"
            checked={checked}
            onChange={(event) => {
              onChange(
                event.target.checked,
              );
            }}
            disabled={disabled}
            className="peer sr-only"
          />

          <span className="h-7 w-12 rounded-full bg-gray-300 transition peer-checked:bg-blue-600 peer-focus-visible:ring-2 peer-focus-visible:ring-blue-500 peer-focus-visible:ring-offset-2 peer-disabled:cursor-not-allowed peer-disabled:opacity-50" />

          <span className="pointer-events-none absolute left-1 top-1 h-5 w-5 rounded-full bg-white shadow transition peer-checked:translate-x-5" />
        </label>
      </div>
    </div>
  );
}

export default function SitemapSettings({
  settings,
  onSettingsChange,
  disabled = false,
}: SitemapSettingsProps) {
  const componentId =
    useId();

  const includeLastModifiedId =
    `${componentId}-include-lastmod`;

  const includeChangeFrequencyId =
    `${componentId}-include-changefreq`;

  const includePriorityId =
    `${componentId}-include-priority`;

  const defaultLastModifiedId =
    `${componentId}-default-lastmod`;

  const defaultChangeFrequencyId =
    `${componentId}-default-changefreq`;

  const defaultPriorityId =
    `${componentId}-default-priority`;

  const normalizeUrlsId =
    `${componentId}-normalize-urls`;

  const removeHashFragmentsId =
    `${componentId}-remove-hash`;

  const removeTrailingSlashId =
    `${componentId}-remove-trailing-slash`;

  const sortModeId =
    `${componentId}-sort-mode`;

  const updateSettings = (
    partialSettings: Partial<SitemapGlobalSettings>,
  ) => {
    onSettingsChange({
      ...settings,
      ...partialSettings,
    });
  };

  return (
    <section
      aria-labelledby="sitemap-settings-heading"
      className="rounded-3xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6"
    >
      <div>
        <p className="text-xs font-semibold uppercase tracking-wide text-blue-700">
          Global configuration
        </p>

        <h2
          id="sitemap-settings-heading"
          className="mt-1 text-lg font-semibold text-gray-950"
        >
          Sitemap settings
        </h2>

        <p className="mt-1 max-w-3xl text-sm leading-6 text-gray-600">
          Configure optional XML elements,
          default metadata and URL
          normalization behavior for all
          Sitemap entries.
        </p>
      </div>

      <div className="mt-6">
        <h3 className="text-sm font-semibold text-gray-950">
          XML metadata elements
        </h3>

        <div className="mt-3 grid gap-4 lg:grid-cols-3">
          <ToggleField
            id={includeLastModifiedId}
            checked={
              settings.includeLastModified
            }
            label="Include lastmod"
            description="Generate a last-modified date for entries that have an individual or global date."
            onChange={(checked) => {
              updateSettings({
                includeLastModified:
                  checked,
              });
            }}
            disabled={disabled}
          />

          <ToggleField
            id={includeChangeFrequencyId}
            checked={
              settings.includeChangeFrequency
            }
            label="Include changefreq"
            description="Generate a change-frequency hint for each entry."
            onChange={(checked) => {
              updateSettings({
                includeChangeFrequency:
                  checked,
              });
            }}
            disabled={disabled}
          />

          <ToggleField
            id={includePriorityId}
            checked={
              settings.includePriority
            }
            label="Include priority"
            description="Generate relative priority values from 0.0 to 1.0."
            onChange={(checked) => {
              updateSettings({
                includePriority:
                  checked,
              });
            }}
            disabled={disabled}
          />
        </div>
      </div>

      <div className="mt-8">
        <h3 className="text-sm font-semibold text-gray-950">
          Default metadata
        </h3>

        <p className="mt-1 text-xs leading-5 text-gray-600">
          Defaults are used when an individual
          URL entry leaves the corresponding
          field empty.
        </p>

        <div className="mt-4 grid gap-5 lg:grid-cols-3">
          <div>
            <label
              htmlFor={defaultLastModifiedId}
              className="text-sm font-semibold text-gray-900"
            >
              Default last modified
            </label>

            <input
              id={defaultLastModifiedId}
              type="date"
              value={
                settings.defaultLastModified
              }
              onChange={(event) => {
                updateSettings({
                  defaultLastModified:
                    event.target.value,
                });
              }}
              disabled={
                disabled ||
                !settings.includeLastModified
              }
              className="mt-2 min-h-12 w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm text-gray-950 shadow-sm outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100 disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-500"
            />

            <p className="mt-2 text-xs leading-5 text-gray-500">
              Leave empty when no global
              last-modified date is required.
            </p>
          </div>

          <div>
            <label
              htmlFor={defaultChangeFrequencyId}
              className="text-sm font-semibold text-gray-900"
            >
              Default change frequency
            </label>

            <select
              id={defaultChangeFrequencyId}
              value={
                settings.defaultChangeFrequency
              }
              onChange={(event) => {
                updateSettings({
                  defaultChangeFrequency:
                    event.target
                      .value as SitemapChangeFrequency,
                });
              }}
              disabled={
                disabled ||
                !settings.includeChangeFrequency
              }
              className="mt-2 min-h-12 w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm text-gray-950 shadow-sm outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100 disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-500"
            >
              {SITEMAP_DEFAULT_CHANGE_FREQUENCY_OPTIONS.map(
                (option) => (
                  <option
                    key={
                      option.value ||
                      "none"
                    }
                    value={
                      option.value
                    }
                  >
                    {option.label}
                  </option>
                ),
              )}
            </select>

            <p className="mt-2 text-xs leading-5 text-gray-500">
              Search engines may treat this as
              a hint rather than a strict
              crawling schedule.
            </p>
          </div>

          <div>
            <label
              htmlFor={defaultPriorityId}
              className="text-sm font-semibold text-gray-900"
            >
              Default priority
            </label>

            <select
              id={defaultPriorityId}
              value={
                settings.defaultPriority
              }
              onChange={(event) => {
                updateSettings({
                  defaultPriority:
                    event.target.value,
                });
              }}
              disabled={
                disabled ||
                !settings.includePriority
              }
              className="mt-2 min-h-12 w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm text-gray-950 shadow-sm outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100 disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-500"
            >
              {SITEMAP_DEFAULT_PRIORITY_OPTIONS.map(
                (option) => (
                  <option
                    key={
                      option.value ||
                      "none"
                    }
                    value={
                      option.value
                    }
                  >
                    {option.label}
                  </option>
                ),
              )}
            </select>

            <p className="mt-2 text-xs leading-5 text-gray-500">
              Priority is relative only to
              other URLs in the same website.
            </p>
          </div>
        </div>
      </div>

      <div className="mt-8">
        <h3 className="text-sm font-semibold text-gray-950">
          URL processing
        </h3>

        <div className="mt-3 grid gap-4 lg:grid-cols-3">
          <ToggleField
            id={normalizeUrlsId}
            checked={
              settings.normalizeUrls
            }
            label="Normalize URLs"
            description="Normalize protocol, hostname casing and default HTTP or HTTPS ports."
            onChange={(checked) => {
              updateSettings({
                normalizeUrls:
                  checked,
              });
            }}
            disabled={disabled}
          />

          <ToggleField
            id={removeHashFragmentsId}
            checked={
              settings.removeHashFragments
            }
            label="Remove hash fragments"
            description="Convert a URL such as /about#team into the canonical page URL /about."
            onChange={(checked) => {
              updateSettings({
                removeHashFragments:
                  checked,
              });
            }}
            disabled={disabled}
          />

          <ToggleField
            id={removeTrailingSlashId}
            checked={
              settings.removeTrailingSlash
            }
            label="Remove trailing slash"
            description="Remove trailing slashes from non-root paths while keeping the homepage root slash."
            onChange={(checked) => {
              updateSettings({
                removeTrailingSlash:
                  checked,
              });
            }}
            disabled={disabled}
          />
        </div>
      </div>

      <div className="mt-8">
        <label
          htmlFor={sortModeId}
          className="text-sm font-semibold text-gray-900"
        >
          Generated URL order
        </label>

        <select
          id={sortModeId}
          value={settings.sortMode}
          onChange={(event) => {
            updateSettings({
              sortMode:
                event.target
                  .value as SitemapSortMode,
            });
          }}
          disabled={disabled}
          className="mt-2 min-h-12 w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm text-gray-950 shadow-sm outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100 disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-500"
        >
          {SITEMAP_SORT_OPTIONS.map(
            (option) => (
              <option
                key={option.value}
                value={option.value}
              >
                {option.label}
              </option>
            ),
          )}
        </select>

        <p className="mt-2 text-xs leading-5 text-gray-500">
          Sorting changes the generated order
          but does not change search-engine
          ranking.
        </p>
      </div>

      <div className="mt-6 rounded-2xl border border-blue-200 bg-blue-50 p-4">
        <p className="text-sm font-semibold text-blue-950">
          Current output configuration
        </p>

        <div className="mt-3 flex flex-wrap gap-2">
          <span className="rounded-full border border-blue-200 bg-white px-3 py-1.5 text-xs font-semibold text-blue-800">
            lastmod:{" "}
            {settings.includeLastModified
              ? "Enabled"
              : "Disabled"}
          </span>

          <span className="rounded-full border border-blue-200 bg-white px-3 py-1.5 text-xs font-semibold text-blue-800">
            changefreq:{" "}
            {settings.includeChangeFrequency
              ? "Enabled"
              : "Disabled"}
          </span>

          <span className="rounded-full border border-blue-200 bg-white px-3 py-1.5 text-xs font-semibold text-blue-800">
            priority:{" "}
            {settings.includePriority
              ? "Enabled"
              : "Disabled"}
          </span>

          <span className="rounded-full border border-blue-200 bg-white px-3 py-1.5 text-xs font-semibold text-blue-800">
            Sorting:{" "}
            {SITEMAP_SORT_OPTIONS.find(
              (option) =>
                option.value ===
                settings.sortMode,
            )?.label ??
              "Keep current order"}
          </span>
        </div>
      </div>
    </section>
  );
}