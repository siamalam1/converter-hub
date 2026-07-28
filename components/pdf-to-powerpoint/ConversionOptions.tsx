"use client";

export type PdfPptSlideLayout = "wide" | "standard";
export type PdfPptRenderQuality = "standard" | "high" | "ultra";
export type PdfPptFitMode = "contain" | "cover";

type ConversionOptionsProps = {
  slideLayout: PdfPptSlideLayout;
  renderQuality: PdfPptRenderQuality;
  fitMode: PdfPptFitMode;
  onSlideLayoutChange: (layout: PdfPptSlideLayout) => void;
  onRenderQualityChange: (
    quality: PdfPptRenderQuality,
  ) => void;
  onFitModeChange: (fitMode: PdfPptFitMode) => void;
  disabled?: boolean;
};

type OptionItem<T extends string> = {
  value: T;
  label: string;
  description: string;
  detail: string;
  recommendation?: string;
};

const SLIDE_LAYOUT_OPTIONS: OptionItem<PdfPptSlideLayout>[] = [
  {
    value: "wide",
    label: "Widescreen",
    description:
      "Modern 16:9 slide layout suitable for most screens and projectors.",
    detail: "13.333 × 7.5 inches",
    recommendation: "Recommended",
  },
  {
    value: "standard",
    label: "Standard",
    description:
      "Traditional 4:3 presentation layout for older projectors and displays.",
    detail: "10 × 7.5 inches",
  },
];

const RENDER_QUALITY_OPTIONS: OptionItem<PdfPptRenderQuality>[] = [
  {
    value: "standard",
    label: "Standard",
    description:
      "Faster conversion with smaller PowerPoint file size.",
    detail: "1.5× PDF rendering",
  },
  {
    value: "high",
    label: "High",
    description:
      "Sharper text and images with balanced processing and file size.",
    detail: "2× PDF rendering",
    recommendation: "Recommended",
  },
  {
    value: "ultra",
    label: "Ultra",
    description:
      "Maximum available clarity with larger PPTX files and more memory usage.",
    detail: "3× PDF rendering",
  },
];

const FIT_MODE_OPTIONS: OptionItem<PdfPptFitMode>[] = [
  {
    value: "contain",
    label: "Fit entire page",
    description:
      "Shows the complete PDF page inside the slide without cropping.",
    detail: "May add empty space",
    recommendation: "Recommended",
  },
  {
    value: "cover",
    label: "Fill entire slide",
    description:
      "Fills the complete slide area and may crop the page edges.",
    detail: "No empty space",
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
              aria-pressed={isSelected}
              disabled={disabled}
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

              <p className="mt-2 text-xs font-medium text-gray-500">
                {option.detail}
              </p>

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

export default function ConversionOptions({
  slideLayout,
  renderQuality,
  fitMode,
  onSlideLayoutChange,
  onRenderQualityChange,
  onFitModeChange,
  disabled = false,
}: ConversionOptionsProps) {
  return (
    <section
      aria-labelledby="pdf-to-powerpoint-options-heading"
      className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6"
    >
      <div>
        <h2
          id="pdf-to-powerpoint-options-heading"
          className="text-lg font-semibold text-gray-900"
        >
          Conversion options
        </h2>

        <p className="mt-1 text-sm leading-6 text-gray-600">
          Choose the PowerPoint slide layout, page rendering quality,
          and how each PDF page should fit inside its slide.
        </p>
      </div>

      <div className="mt-6 space-y-7">
        <OptionButtonGroup
          legend="Slide layout"
          description="Choose the dimensions of the generated PowerPoint slides."
          options={SLIDE_LAYOUT_OPTIONS}
          selectedValue={slideLayout}
          onChange={onSlideLayoutChange}
          disabled={disabled}
        />

        <OptionButtonGroup
          legend="Rendering quality"
          description="Higher quality produces sharper slide images but increases conversion time and PPTX file size."
          options={RENDER_QUALITY_OPTIONS}
          selectedValue={renderQuality}
          onChange={onRenderQualityChange}
          disabled={disabled}
          columnsClassName="md:grid-cols-3"
        />

        <OptionButtonGroup
          legend="Page fitting"
          description="Choose whether the whole PDF page should remain visible or fill the complete slide."
          options={FIT_MODE_OPTIONS}
          selectedValue={fitMode}
          onChange={onFitModeChange}
          disabled={disabled}
        />
      </div>

      <div className="mt-6 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3">
        <p className="text-sm leading-6 text-amber-900">
          Each PDF page will be inserted as a single image. Text and
          other elements inside the generated slides will not be
          individually editable.
        </p>
      </div>

      <div className="mt-3 rounded-xl border border-blue-200 bg-blue-50 px-4 py-3">
        <p className="text-sm leading-6 text-blue-900">
          Ultra quality may use significant browser memory when
          converting PDFs with many pages or large page dimensions.
        </p>
      </div>
    </section>
  );
}