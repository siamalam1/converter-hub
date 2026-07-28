"use client";

export type PdfPageSize = "a4" | "letter" | "fit";
export type PdfOrientation = "portrait" | "landscape";
export type PdfMargin = "none" | "small" | "large";

type PdfOptionsProps = {
  pageSize: PdfPageSize;
  orientation: PdfOrientation;
  margin: PdfMargin;
  onPageSizeChange: (pageSize: PdfPageSize) => void;
  onOrientationChange: (orientation: PdfOrientation) => void;
  onMarginChange: (margin: PdfMargin) => void;
  disabled?: boolean;
};

const PAGE_SIZE_OPTIONS: {
  label: string;
  description: string;
  value: PdfPageSize;
}[] = [
  {
    label: "A4",
    description: "210 × 297 mm",
    value: "a4",
  },
  {
    label: "Letter",
    description: "8.5 × 11 in",
    value: "letter",
  },
  {
    label: "Fit Image",
    description: "Match image size",
    value: "fit",
  },
];

const ORIENTATION_OPTIONS: {
  label: string;
  value: PdfOrientation;
}[] = [
  {
    label: "Portrait",
    value: "portrait",
  },
  {
    label: "Landscape",
    value: "landscape",
  },
];

const MARGIN_OPTIONS: {
  label: string;
  description: string;
  value: PdfMargin;
}[] = [
  {
    label: "None",
    description: "0 pt",
    value: "none",
  },
  {
    label: "Small",
    description: "24 pt",
    value: "small",
  },
  {
    label: "Large",
    description: "48 pt",
    value: "large",
  },
];

export default function PdfOptions({
  pageSize,
  orientation,
  margin,
  onPageSizeChange,
  onOrientationChange,
  onMarginChange,
  disabled = false,
}: PdfOptionsProps) {
  return (
    <section
      aria-labelledby="pdf-options-heading"
      className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6"
    >
      <div className="space-y-7">
        <div>
          <h2
            id="pdf-options-heading"
            className="text-lg font-semibold text-gray-900"
          >
            PDF options
          </h2>

          <p className="mt-1 text-sm text-gray-600">
            Choose the page size, orientation, and image margins.
          </p>
        </div>

        <fieldset disabled={disabled}>
          <legend className="text-sm font-semibold text-gray-900">
            Page size
          </legend>

          <div className="mt-3 grid gap-3 sm:grid-cols-3">
            {PAGE_SIZE_OPTIONS.map((option) => {
              const isSelected = pageSize === option.value;

              return (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => onPageSizeChange(option.value)}
                  aria-pressed={isSelected}
                  disabled={disabled}
                  className={`rounded-xl border px-4 py-3 text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 ${
                    isSelected
                      ? "border-blue-600 bg-blue-50 text-blue-700"
                      : "border-gray-300 bg-white text-gray-700 hover:border-gray-400 hover:bg-gray-50"
                  }`}
                >
                  <span className="block text-sm font-semibold">
                    {option.label}
                  </span>

                  <span className="mt-1 block text-xs opacity-75">
                    {option.description}
                  </span>
                </button>
              );
            })}
          </div>
        </fieldset>

        <fieldset disabled={disabled}>
          <legend className="text-sm font-semibold text-gray-900">
            Orientation
          </legend>

          <div className="mt-3 grid grid-cols-2 gap-3">
            {ORIENTATION_OPTIONS.map((option) => {
              const isSelected = orientation === option.value;

              return (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => onOrientationChange(option.value)}
                  aria-pressed={isSelected}
                  disabled={disabled || pageSize === "fit"}
                  className={`rounded-xl border px-4 py-3 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 ${
                    isSelected
                      ? "border-blue-600 bg-blue-50 text-blue-700"
                      : "border-gray-300 bg-white text-gray-700 hover:border-gray-400 hover:bg-gray-50"
                  }`}
                >
                  {option.label}
                </button>
              );
            })}
          </div>

          {pageSize === "fit" && (
            <p className="mt-2 text-sm text-gray-500">
              Orientation is determined automatically when Fit Image is
              selected.
            </p>
          )}
        </fieldset>

        <fieldset disabled={disabled}>
          <legend className="text-sm font-semibold text-gray-900">
            Margin
          </legend>

          <div className="mt-3 grid grid-cols-3 gap-3">
            {MARGIN_OPTIONS.map((option) => {
              const isSelected = margin === option.value;

              return (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => onMarginChange(option.value)}
                  aria-pressed={isSelected}
                  disabled={disabled}
                  className={`rounded-xl border px-3 py-3 text-center transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 ${
                    isSelected
                      ? "border-blue-600 bg-blue-50 text-blue-700"
                      : "border-gray-300 bg-white text-gray-700 hover:border-gray-400 hover:bg-gray-50"
                  }`}
                >
                  <span className="block text-sm font-semibold">
                    {option.label}
                  </span>

                  <span className="mt-1 block text-xs opacity-75">
                    {option.description}
                  </span>
                </button>
              );
            })}
          </div>
        </fieldset>
      </div>
    </section>
  );
}