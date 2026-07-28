"use client";

import {
  DUPLICATE_LINES_SOURCE_OPTIONS,
} from "@/lib/text/remove-duplicate-lines-constants";

import type {
  DuplicateLinesSource,
} from "@/lib/text/remove-duplicate-lines-types";

type DuplicateLinesSourceTabsProps = {
  source: DuplicateLinesSource;

  onSourceChange: (
    source: DuplicateLinesSource,
  ) => void;

  disabled?: boolean;
};

export default function DuplicateLinesSourceTabs({
  source,
  onSourceChange,
  disabled = false,
}: DuplicateLinesSourceTabsProps) {
  return (
    <section
      aria-labelledby="duplicate-lines-source-heading"
      className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6"
    >
      <div>
        <p className="text-xs font-semibold uppercase tracking-wide text-blue-600">
          Content source
        </p>

        <h2
          id="duplicate-lines-source-heading"
          className="mt-1 text-lg font-semibold text-gray-950"
        >
          Choose where the lines come from
        </h2>

        <p className="mt-1 max-w-3xl text-sm leading-6 text-gray-600">
          Enter text directly, extract it
          from a supported document, or
          recognise visible text inside an
          image.
        </p>
      </div>

      <div
        role="tablist"
        aria-label="Remove Duplicate Lines content sources"
        className="mt-6 grid gap-3 md:grid-cols-3"
      >
        {DUPLICATE_LINES_SOURCE_OPTIONS.map(
          (option) => {
            const isSelected =
              source === option.value;

            return (
              <button
                key={option.value}
                id={`duplicate-lines-tab-${option.value}`}
                type="button"
                role="tab"
                aria-selected={
                  isSelected
                }
                aria-controls={`duplicate-lines-panel-${option.value}`}
                tabIndex={
                  isSelected ? 0 : -1
                }
                disabled={disabled}
                onClick={() =>
                  onSourceChange(
                    option.value,
                  )
                }
                className={`min-h-36 rounded-2xl border p-4 text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60 ${
                  isSelected
                    ? "border-blue-500 bg-blue-50 shadow-sm"
                    : "border-gray-200 bg-gray-50 hover:border-blue-300 hover:bg-blue-50/60"
                }`}
              >
                <span className="flex items-start justify-between gap-3">
                  <span
                    aria-hidden="true"
                    className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white text-2xl shadow-sm"
                  >
                    {option.icon}
                  </span>

                  <span
                    aria-hidden="true"
                    className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                      isSelected
                        ? "border-blue-600 bg-blue-600 text-white"
                        : "border-gray-300 bg-white text-transparent"
                    }`}
                  >
                    <svg
                      viewBox="0 0 20 20"
                      fill="none"
                      className="h-3.5 w-3.5"
                    >
                      <path
                        d="M5 10.5L8.3 14L15 6.5"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </span>
                </span>

                <span
                  className={`mt-4 block text-sm font-semibold ${
                    isSelected
                      ? "text-blue-950"
                      : "text-gray-950"
                  }`}
                >
                  {option.label}
                </span>

                <span className="mt-2 block text-xs leading-5 text-gray-600">
                  {option.description}
                </span>
              </button>
            );
          },
        )}
      </div>

      <div className="mt-5 rounded-xl border border-blue-100 bg-blue-50 px-4 py-4">
        <div className="flex items-start gap-3">
          <span
            aria-hidden="true"
            className="mt-0.5 text-lg"
          >
            ℹ️
          </span>

          <div>
            <p className="text-sm font-semibold text-blue-950">
              Source changes reset the tool
            </p>

            <p className="mt-1 text-sm leading-6 text-blue-900">
              Selecting another source will
              clear the current text,
              uploaded file, extraction
              result, duplicate groups, and
              processed output.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}