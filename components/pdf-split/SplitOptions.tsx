"use client";

import { MAX_SPLIT_PDF_OUTPUT_FILES } from "@/lib/pdf/pdf-limits";

export type PdfSplitMode =
  | "every-page"
  | "page-range"
  | "selected-pages";

type SplitOptionsProps = {
  mode: PdfSplitMode;
  pageRange: string;
  selectedPages: string;
  totalPages: number;
  onModeChange: (mode: PdfSplitMode) => void;
  onPageRangeChange: (value: string) => void;
  onSelectedPagesChange: (value: string) => void;
  disabled?: boolean;
};

const SPLIT_MODE_OPTIONS: {
  value: PdfSplitMode;
  label: string;
  description: string;
}[] = [
  {
    value: "every-page",
    label: "Every page",
    description: `Create one PDF per page (up to ${MAX_SPLIT_PDF_OUTPUT_FILES} pages).`,
  },
  {
    value: "page-range",
    label: "Page range",
    description: "Extract one continuous range into a new PDF.",
  },
  {
    value: "selected-pages",
    label: "Selected pages",
    description: "Extract specific pages into one PDF.",
  },
];

export default function SplitOptions({
  mode,
  pageRange,
  selectedPages,
  totalPages,
  onModeChange,
  onPageRangeChange,
  onSelectedPagesChange,
  disabled = false,
}: SplitOptionsProps) {
  return (
    <section
      aria-labelledby="split-options-heading"
      className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6"
    >
      <div className="space-y-6">
        <div>
          <h2
            id="split-options-heading"
            className="text-lg font-semibold text-gray-900"
          >
            Split options
          </h2>

          <p className="mt-1 text-sm text-gray-600">
            Choose how you want to split the PDF.
          </p>
        </div>

        <fieldset disabled={disabled}>
          <legend className="text-sm font-semibold text-gray-900">
            Split mode
          </legend>

          <div className="mt-3 grid gap-3">
            {SPLIT_MODE_OPTIONS.map((option) => {
              const isSelected = mode === option.value;
              const exceedsEveryPageLimit =
                option.value === "every-page" &&
                totalPages >
                  MAX_SPLIT_PDF_OUTPUT_FILES;

              return (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => onModeChange(option.value)}
                  aria-pressed={isSelected}
                  disabled={disabled || exceedsEveryPageLimit}
                  className={`rounded-xl border px-4 py-4 text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 ${
                    isSelected
                      ? "border-blue-600 bg-blue-50 text-blue-700"
                      : "border-gray-300 bg-white text-gray-700 hover:border-gray-400 hover:bg-gray-50"
                  }`}
                >
                  <span className="block text-sm font-semibold">
                    {option.label}
                  </span>

                  <span className="mt-1 block text-sm opacity-80">
                    {exceedsEveryPageLimit
                      ? `Unavailable for this document because it has more than ${MAX_SPLIT_PDF_OUTPUT_FILES} pages.`
                      : option.description}
                  </span>
                </button>
              );
            })}
          </div>
        </fieldset>

        {mode === "page-range" && (
          <div className="space-y-2">
            <label
              htmlFor="pdf-page-range"
              className="text-sm font-semibold text-gray-900"
            >
              Page range
            </label>

            <input
              id="pdf-page-range"
              type="text"
              value={pageRange}
              onChange={(event) =>
                onPageRangeChange(event.target.value)
              }
              disabled={disabled}
              placeholder="Example: 2-6"
              inputMode="numeric"
              autoComplete="off"
              aria-describedby="pdf-page-range-description"
              className="min-h-11 w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 disabled:cursor-not-allowed disabled:bg-gray-100"
            />

            <p
              id="pdf-page-range-description"
              className="text-sm text-gray-600"
            >
              Enter a continuous range between page 1 and page{" "}
              {Math.max(totalPages, 1)}, such as 2-6.
            </p>
          </div>
        )}

        {mode === "selected-pages" && (
          <div className="space-y-2">
            <label
              htmlFor="pdf-selected-pages"
              className="text-sm font-semibold text-gray-900"
            >
              Selected pages
            </label>

            <input
              id="pdf-selected-pages"
              type="text"
              value={selectedPages}
              onChange={(event) =>
                onSelectedPagesChange(event.target.value)
              }
              disabled={disabled}
              placeholder="Example: 1, 3, 5-7"
              inputMode="text"
              autoComplete="off"
              aria-describedby="pdf-selected-pages-description"
              className="min-h-11 w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 disabled:cursor-not-allowed disabled:bg-gray-100"
            />

            <p
              id="pdf-selected-pages-description"
              className="text-sm text-gray-600"
            >
              Enter page numbers or ranges separated by commas, such
              as 1, 3, 5-7. Maximum page:{" "}
              {Math.max(totalPages, 1)}.
            </p>
          </div>
        )}

        <div className="rounded-xl bg-gray-50 px-4 py-3">
          <p className="text-sm text-gray-700">
            Total pages:{" "}
            <span className="font-semibold">
              {totalPages > 0 ? totalPages : "Not loaded"}
            </span>
          </p>
        </div>
      </div>
    </section>
  );
}
