"use client";

export type PdfWordLayoutMode = "simple" | "structured";
export type PdfWordParagraphSpacing = "compact" | "normal" | "relaxed";

type ConversionOptionsProps = {
  layoutMode: PdfWordLayoutMode;
  paragraphSpacing: PdfWordParagraphSpacing;
  preservePageBreaks: boolean;
  includePageHeadings: boolean;
  onLayoutModeChange: (mode: PdfWordLayoutMode) => void;
  onParagraphSpacingChange: (
    spacing: PdfWordParagraphSpacing,
  ) => void;
  onPreservePageBreaksChange: (enabled: boolean) => void;
  onIncludePageHeadingsChange: (enabled: boolean) => void;
  disabled?: boolean;
};

type OptionItem<T extends string> = {
  value: T;
  label: string;
  description: string;
  recommendation?: string;
};

const LAYOUT_OPTIONS: OptionItem<PdfWordLayoutMode>[] = [
  {
    value: "simple",
    label: "Simple text",
    description:
      "Extracts readable text with minimal formatting and fewer document elements.",
  },
  {
    value: "structured",
    label: "Structured document",
    description:
      "Attempts to group extracted lines into paragraphs and preserve page structure.",
    recommendation: "Recommended",
  },
];

const SPACING_OPTIONS: OptionItem<PdfWordParagraphSpacing>[] = [
  {
    value: "compact",
    label: "Compact",
    description: "Smaller spacing between extracted paragraphs.",
  },
  {
    value: "normal",
    label: "Normal",
    description: "Balanced paragraph spacing for regular documents.",
    recommendation: "Recommended",
  },
  {
    value: "relaxed",
    label: "Relaxed",
    description: "More space between paragraphs for easier reading.",
  },
];

type OptionButtonGroupProps<T extends string> = {
  legend: string;
  description?: string;
  options: OptionItem<T>[];
  selectedValue: T;
  onChange: (value: T) => void;
  disabled: boolean;
  columnsClassName?: string;
};

function OptionButtonGroup<T extends string>({
  legend,
  description,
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

      {description && (
        <p className="mt-1 text-sm leading-6 text-gray-600">
          {description}
        </p>
      )}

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

              <p className="mt-2 text-sm leading-6 text-gray-600">
                {option.description}
              </p>
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}

type ToggleOptionProps = {
  id: string;
  label: string;
  description: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled: boolean;
};

function ToggleOption({
  id,
  label,
  description,
  checked,
  onChange,
  disabled,
}: ToggleOptionProps) {
  return (
    <div className="flex items-start justify-between gap-4 rounded-xl border border-gray-200 bg-gray-50 p-4">
      <div>
        <label
          htmlFor={id}
          className="text-sm font-semibold text-gray-900"
        >
          {label}
        </label>

        <p className="mt-1 text-sm leading-6 text-gray-600">
          {description}
        </p>
      </div>

      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        disabled={disabled}
        className={`relative mt-1 inline-flex h-6 w-11 shrink-0 rounded-full border-2 border-transparent transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 ${
          checked ? "bg-blue-600" : "bg-gray-300"
        }`}
      >
        <span
          aria-hidden="true"
          className={`pointer-events-none inline-block h-5 w-5 rounded-full bg-white shadow-sm transition ${
            checked ? "translate-x-5" : "translate-x-0"
          }`}
        />
      </button>
    </div>
  );
}

export default function ConversionOptions({
  layoutMode,
  paragraphSpacing,
  preservePageBreaks,
  includePageHeadings,
  onLayoutModeChange,
  onParagraphSpacingChange,
  onPreservePageBreaksChange,
  onIncludePageHeadingsChange,
  disabled = false,
}: ConversionOptionsProps) {
  return (
    <section
      aria-labelledby="pdf-to-word-options-heading"
      className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6"
    >
      <div>
        <h2
          id="pdf-to-word-options-heading"
          className="text-lg font-semibold text-gray-900"
        >
          Conversion options
        </h2>

        <p className="mt-1 text-sm leading-6 text-gray-600">
          Choose how the extracted PDF text should be organized in the
          generated Word document.
        </p>
      </div>

      <div className="mt-6 space-y-7">
        <OptionButtonGroup
          legend="Document layout"
          description="Structured mode provides a cleaner editable Word document for most text-based PDFs."
          options={LAYOUT_OPTIONS}
          selectedValue={layoutMode}
          onChange={onLayoutModeChange}
          disabled={disabled}
        />

        <OptionButtonGroup
          legend="Paragraph spacing"
          options={SPACING_OPTIONS}
          selectedValue={paragraphSpacing}
          onChange={onParagraphSpacingChange}
          disabled={disabled}
          columnsClassName="sm:grid-cols-3"
        />

        <fieldset disabled={disabled}>
          <legend className="text-sm font-semibold text-gray-900">
            Page organization
          </legend>

          <div className="mt-3 space-y-3">
            <ToggleOption
              id="preserve-pdf-page-breaks"
              label="Preserve PDF page breaks"
              description="Starts each original PDF page on a new page in the generated Word document."
              checked={preservePageBreaks}
              onChange={onPreservePageBreaksChange}
              disabled={disabled}
            />

            <ToggleOption
              id="include-pdf-page-headings"
              label="Include page headings"
              description='Adds labels such as "Page 1" and "Page 2" before the extracted content.'
              checked={includePageHeadings}
              onChange={onIncludePageHeadingsChange}
              disabled={disabled}
            />
          </div>
        </fieldset>
      </div>

      <div className="mt-6 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3">
        <p className="text-sm leading-6 text-amber-900">
          This version extracts selectable text only. Scanned or
          image-only PDF pages require OCR and may produce an empty Word
          document.
        </p>
      </div>
    </section>
  );
}