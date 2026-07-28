"use client";

import {
  WORD_COUNTER_SOURCE_OPTIONS,
} from "@/lib/text/word-counter-constants";

import type {
  WordCounterSource,
} from "@/lib/text/word-counter-types";

type WordCounterSourceTabsProps = {
  source: WordCounterSource;
  onSourceChange: (
    source: WordCounterSource,
  ) => void;
  disabled?: boolean;
};

export default function WordCounterSourceTabs({
  source,
  onSourceChange,
  disabled = false,
}: WordCounterSourceTabsProps) {
  return (
    <section
      aria-labelledby="word-counter-source-heading"
      className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6"
    >
      <div>
        <h2
          id="word-counter-source-heading"
          className="text-lg font-semibold text-gray-950"
        >
          Choose content source
        </h2>

        <p className="mt-1 text-sm leading-6 text-gray-600">
          Write text directly, upload a supported document, or use OCR
          to extract words from an image.
        </p>
      </div>

      <div
        role="tablist"
        aria-label="Word Counter content sources"
        className="mt-6 grid gap-3 md:grid-cols-3"
      >
        {WORD_COUNTER_SOURCE_OPTIONS.map(
          (option) => {
            const isSelected =
              source === option.value;

            return (
              <button
                key={option.value}
                type="button"
                role="tab"
                aria-selected={
                  isSelected
                }
                aria-controls={`word-counter-panel-${option.value}`}
                tabIndex={
                  isSelected ? 0 : -1
                }
                disabled={disabled}
                onClick={() =>
                  onSourceChange(
                    option.value,
                  )
                }
                className={`min-h-32 rounded-2xl border p-4 text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60 ${
                  isSelected
                    ? "border-blue-500 bg-blue-50 shadow-sm"
                    : "border-gray-200 bg-gray-50 hover:border-blue-300 hover:bg-blue-50/60"
                }`}
              >
                <span className="flex items-start justify-between gap-3">
                  <span
                    aria-hidden="true"
                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white text-2xl shadow-sm"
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

      <div className="mt-5 rounded-xl border border-blue-100 bg-blue-50 px-4 py-3">
        <p className="text-sm leading-6 text-blue-900">
          Changing the source will reset the previously selected file,
          extracted text, progress, and extraction error.
        </p>
      </div>
    </section>
  );
}