"use client";

export type WordPdfPageSize = "a4" | "letter";
export type WordPdfOrientation = "portrait" | "landscape";
export type WordPdfMargin = "narrow" | "normal" | "wide";

type PdfOptionsProps = {
  pageSize: WordPdfPageSize;
  orientation: WordPdfOrientation;
  margin: WordPdfMargin;
  onPageSizeChange: (pageSize: WordPdfPageSize) => void;
  onOrientationChange: (
    orientation: WordPdfOrientation,
  ) => void;
  onMarginChange: (margin: WordPdfMargin) => void;
  disabled?: boolean;
};

type OptionItem<T extends string> = {
  value: T;
  label: string;
  description: string;
  recommendation?: string;
};

const PAGE_SIZE_OPTIONS: OptionItem<WordPdfPageSize>[] = [
  {
    value: "a4",
    label: "A4",
    description: "210 × 297 mm",
    recommendation: "Recommended",
  },
  {
    value: "letter",
    label: "Letter",
    description: "8.5 × 11 inches",
  },
];

const ORIENTATION_OPTIONS: OptionItem<WordPdfOrientation>[] = [
  {
    value: "portrait",
    label: "Portrait",
    description: "Vertical page layout",
    recommendation: "Recommended",
  },
  {
    value: "landscape",
    label: "Landscape",
    description: "Horizontal page layout",
  },
];

const MARGIN_OPTIONS: OptionItem<WordPdfMargin>[] = [
  {
    value: "narrow",
    label: "Narrow",
    description: "0.5 inch margin",
  },
  {
    value: "normal",
    label: "Normal",
    description: "0.75 inch margin",
    recommendation: "Recommended",
  },
  {
    value: "wide",
    label: "Wide",
    description: "1 inch margin",
  },
];

type OptionButtonGroupProps<T extends string> = {
  legend: string;
  options: OptionItem<T>[];
  selectedValue: T;
  onChange: (value: T) => void;
  disabled: boolean;
  columnsClassName?: string;
};

function OptionButtonGroup<T extends string>({
  legend,
  options,
  selectedValue,
  onChange,
  disabled,
  columnsClassName = "sm:grid-cols-2",
}: OptionButtonGroupProps<T>) {
  return (
    <fieldset disabled={disabled}>
      <legend className="text-sm font-semibold text-gray-900">
        {legend}
      </legend>

      <div className={`mt-3 grid gap-3 ${columnsClassName}`}>
        {options.map((option) => {
          const isSelected = selectedValue === option.value;

          return (
            <button
              key={option.value}
              type="button"
              onClick={() => onChange(option.value)}
              disabled={disabled}
              aria-pressed={isSelected}
              className={`rounded-xl border p-4 text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 ${
                isSelected
                  ? "border-blue-600 bg-blue-50"
                  : "border-gray-300 bg-white hover:border-gray-400 hover:bg-gray-50"
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span
                  className={`text-sm font-semibold ${
                    isSelected
                      ? "text-blue-700"
                      : "text-gray-900"
                  }`}
                >
                  {option.label}
                </span>

                {option.recommendation && (
                  <span className="rounded-full bg-blue-100 px-2.5 py-1 text-xs font-semibold text-blue-700">
                    {option.recommendation}
                  </span>
                )}
              </div>

              <p className="mt-2 text-sm text-gray-600">
                {option.description}
              </p>
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}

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
      aria-labelledby="word-to-pdf-options-heading"
      className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6"
    >
      <div>
        <h2
          id="word-to-pdf-options-heading"
          className="text-lg font-semibold text-gray-900"
        >
          PDF options
        </h2>

        <p className="mt-1 text-sm leading-6 text-gray-600">
          Choose the page layout for the generated PDF document.
        </p>
      </div>

      <div className="mt-6 space-y-7">
        <OptionButtonGroup
          legend="Page size"
          options={PAGE_SIZE_OPTIONS}
          selectedValue={pageSize}
          onChange={onPageSizeChange}
          disabled={disabled}
        />

        <OptionButtonGroup
          legend="Page orientation"
          options={ORIENTATION_OPTIONS}
          selectedValue={orientation}
          onChange={onOrientationChange}
          disabled={disabled}
        />

        <OptionButtonGroup
          legend="Page margin"
          options={MARGIN_OPTIONS}
          selectedValue={margin}
          onChange={onMarginChange}
          disabled={disabled}
          columnsClassName="sm:grid-cols-3"
        />
      </div>

      <div className="mt-6 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3">
        <p className="text-sm leading-6 text-amber-900">
          Complex Word layouts, floating elements, advanced tables,
          custom fonts, and exact Word pagination may not be preserved
          perfectly in the generated PDF. The current PDF engine
          supports Latin-based WinAnsi text and reports an error for
          unsupported scripts instead of replacing characters.
        </p>
      </div>
    </section>
  );
}
