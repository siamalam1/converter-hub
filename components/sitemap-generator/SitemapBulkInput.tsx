"use client";

import {
  useId,
  useMemo,
} from "react";

import {
  SITEMAP_MAX_BULK_IMPORT_ENTRIES,
  SITEMAP_MAX_BULK_INPUT_LENGTH,
  SITEMAP_MAX_URL_ENTRIES,
} from "@/lib/seo/sitemap-generator-constants";

import {
  parseSitemapBulkInput,
} from "@/lib/seo/sitemap-generator-utils";

import type {
  SitemapBulkImportResult,
} from "@/lib/seo/sitemap-generator-types";

type SitemapBulkInputProps = {
  bulkInput: string;
  currentUrlCount: number;
  onBulkInputChange: (
    value: string,
  ) => void;
  onImport: () => void;
  onClear: () => void;
  lastImportResult?: SitemapBulkImportResult | null;
  disabled?: boolean;
};

function ImportResultSummary({
  result,
}: {
  result: SitemapBulkImportResult;
}) {
  const hasImportedUrls =
    result.acceptedUrlCount > 0;

  return (
    <div
      role="status"
      aria-live="polite"
      className={`mt-5 rounded-2xl border p-4 ${
        hasImportedUrls
          ? "border-emerald-200 bg-emerald-50"
          : "border-amber-200 bg-amber-50"
      }`}
    >
      <div className="flex items-start gap-3">
        <span
          aria-hidden="true"
          className="mt-0.5 text-xl"
        >
          {hasImportedUrls
            ? "✅"
            : "ℹ️"}
        </span>

        <div className="min-w-0 flex-1">
          <p
            className={`text-sm font-semibold ${
              hasImportedUrls
                ? "text-emerald-950"
                : "text-amber-950"
            }`}
          >
            {hasImportedUrls
              ? "Bulk import completed"
              : "No new URLs were imported"}
          </p>

          <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-xl border border-current/10 bg-white/70 px-3 py-3">
              <p className="text-xs uppercase tracking-wide text-gray-500">
                Detected
              </p>

              <p className="mt-1 text-lg font-bold text-gray-950">
                {result.rawValueCount.toLocaleString()}
              </p>
            </div>

            <div className="rounded-xl border border-current/10 bg-white/70 px-3 py-3">
              <p className="text-xs uppercase tracking-wide text-gray-500">
                Imported
              </p>

              <p className="mt-1 text-lg font-bold text-emerald-700">
                {result.acceptedUrlCount.toLocaleString()}
              </p>
            </div>

            <div className="rounded-xl border border-current/10 bg-white/70 px-3 py-3">
              <p className="text-xs uppercase tracking-wide text-gray-500">
                Duplicates
              </p>

              <p className="mt-1 text-lg font-bold text-amber-700">
                {result.duplicateUrlCount.toLocaleString()}
              </p>
            </div>

            <div className="rounded-xl border border-current/10 bg-white/70 px-3 py-3">
              <p className="text-xs uppercase tracking-wide text-gray-500">
                Rejected
              </p>

              <p className="mt-1 text-lg font-bold text-red-700">
                {result.rejectedUrlCount.toLocaleString()}
              </p>
            </div>
          </div>

          {result.rejectedValues.length > 0 && (
            <details className="mt-4 rounded-xl border border-amber-200 bg-white/80">
              <summary className="cursor-pointer px-4 py-3 text-sm font-semibold text-amber-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-inset">
                View rejected values
              </summary>

              <div className="border-t border-amber-200 px-4 py-3">
                <ul className="max-h-48 space-y-2 overflow-auto">
                  {result.rejectedValues
                    .slice(
                      0,
                      100,
                    )
                    .map(
                      (
                        rejectedValue,
                        index,
                      ) => (
                        <li
                          key={`${rejectedValue}-${index}`}
                          className="break-all rounded-lg bg-gray-50 px-3 py-2 font-mono text-xs leading-5 text-gray-700"
                        >
                          {rejectedValue}
                        </li>
                      ),
                    )}
                </ul>

                {result.rejectedValues.length >
                  100 && (
                  <p className="mt-3 text-xs font-medium text-amber-800">
                    Only the first 100 rejected
                    values are displayed.
                  </p>
                )}
              </div>
            </details>
          )}
        </div>
      </div>
    </div>
  );
}

export default function SitemapBulkInput({
  bulkInput,
  currentUrlCount,
  onBulkInputChange,
  onImport,
  onClear,
  lastImportResult = null,
  disabled = false,
}: SitemapBulkInputProps) {
  const componentId =
    useId();

  const bulkInputId =
    `${componentId}-bulk-input`;

  const parsedUrlCount =
    useMemo(
      () =>
        parseSitemapBulkInput(
          bulkInput,
        ).length,
      [
        bulkInput,
      ],
    );

  const remainingEntryCapacity =
    Math.max(
      0,
      SITEMAP_MAX_URL_ENTRIES -
        currentUrlCount,
    );

  const isInputEmpty =
    bulkInput.trim().length ===
    0;

  const hasReachedUrlLimit =
    remainingEntryCapacity ===
    0;

  const canImport =
    !disabled &&
    !isInputEmpty &&
    !hasReachedUrlLimit;

  const handleBulkInputChange = (
    value: string,
  ) => {
    onBulkInputChange(
      value.slice(
        0,
        SITEMAP_MAX_BULK_INPUT_LENGTH,
      ),
    );
  };

  return (
    <section
      aria-labelledby="sitemap-bulk-input-heading"
      className="rounded-3xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6"
    >
      <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-blue-700">
            Bulk URL import
          </p>

          <h2
            id="sitemap-bulk-input-heading"
            className="mt-1 text-lg font-semibold text-gray-950"
          >
            Add many Sitemap URLs
          </h2>

          <p className="mt-1 max-w-3xl text-sm leading-6 text-gray-600">
            Paste absolute HTTP or HTTPS URLs
            separated by new lines, commas or
            semicolons. Invalid values and
            duplicates will not be imported.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={onClear}
            disabled={
              disabled ||
              isInputEmpty
            }
            className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border border-gray-300 bg-white px-4 py-2 text-sm font-semibold text-gray-700 transition hover:border-red-300 hover:bg-red-50 hover:text-red-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <span aria-hidden="true">
              ×
            </span>

            Clear input
          </button>

          <button
            type="button"
            onClick={onImport}
            disabled={!canImport}
            className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <span aria-hidden="true">
              ↓
            </span>

            Import URLs
          </button>
        </div>
      </div>

      <div className="mt-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label
            htmlFor={bulkInputId}
            className="text-sm font-semibold text-gray-900"
          >
            URL list
          </label>

          <span className="text-xs tabular-nums text-gray-500">
            {bulkInput.length.toLocaleString()}
            /
            {SITEMAP_MAX_BULK_INPUT_LENGTH.toLocaleString()}{" "}
            characters
          </span>
        </div>

        <textarea
          id={bulkInputId}
          value={bulkInput}
          onChange={(event) => {
            handleBulkInputChange(
              event.target.value,
            );
          }}
          disabled={disabled}
          maxLength={
            SITEMAP_MAX_BULK_INPUT_LENGTH
          }
          rows={10}
          placeholder={`https://example.com/
https://example.com/about
https://example.com/contact
https://example.com/blog`}
          spellCheck={false}
          className="mt-2 min-h-64 w-full resize-y rounded-2xl border border-gray-300 bg-gray-950 px-4 py-4 font-mono text-sm leading-7 text-gray-100 shadow-sm outline-none transition placeholder:text-gray-500 focus:border-blue-500 focus:ring-4 focus:ring-blue-100 disabled:cursor-not-allowed disabled:bg-gray-800 disabled:text-gray-500"
        />

        <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <div className="rounded-xl border border-gray-200 bg-gray-50 px-4 py-3">
            <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
              Detected values
            </p>

            <p className="mt-1 text-lg font-bold text-gray-950">
              {parsedUrlCount.toLocaleString()}
            </p>
          </div>

          <div className="rounded-xl border border-gray-200 bg-gray-50 px-4 py-3">
            <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
              Existing entries
            </p>

            <p className="mt-1 text-lg font-bold text-gray-950">
              {currentUrlCount.toLocaleString()}
            </p>
          </div>

          <div className="rounded-xl border border-gray-200 bg-gray-50 px-4 py-3">
            <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
              Remaining capacity
            </p>

            <p className="mt-1 text-lg font-bold text-gray-950">
              {remainingEntryCapacity.toLocaleString()}
            </p>
          </div>

          <div className="rounded-xl border border-gray-200 bg-gray-50 px-4 py-3">
            <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
              Import limit
            </p>

            <p className="mt-1 text-lg font-bold text-gray-950">
              {SITEMAP_MAX_BULK_IMPORT_ENTRIES.toLocaleString()}
            </p>
          </div>
        </div>

        {parsedUrlCount >
          SITEMAP_MAX_BULK_IMPORT_ENTRIES && (
          <div
            role="alert"
            className="mt-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm leading-6 text-amber-800"
          >
            Only the first{" "}
            {SITEMAP_MAX_BULK_IMPORT_ENTRIES.toLocaleString()}{" "}
            parsed values can be processed in
            one bulk import.
          </div>
        )}

        {hasReachedUrlLimit && (
          <div
            role="alert"
            className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm leading-6 text-red-800"
          >
            The Sitemap already contains the
            maximum of{" "}
            {SITEMAP_MAX_URL_ENTRIES.toLocaleString()}{" "}
            URL entries. Remove entries before
            importing more URLs.
          </div>
        )}

        <div className="mt-4 rounded-xl border border-blue-200 bg-blue-50 px-4 py-3">
          <p className="text-sm font-semibold text-blue-950">
            Supported input formats
          </p>

          <p className="mt-1 text-sm leading-6 text-blue-800">
            Enter one URL per line, or separate
            values with commas or semicolons.
            Duplicate and invalid values are
            reported after import.
          </p>
        </div>
      </div>

      {lastImportResult && (
        <ImportResultSummary
          result={
            lastImportResult
          }
        />
      )}
    </section>
  );
}