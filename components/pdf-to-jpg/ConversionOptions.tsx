"use client";

export type PdfJpgResolution = "standard" | "high" | "ultra";

type ConversionOptionsProps = {
  quality: number;
  resolution: PdfJpgResolution;
  onQualityChange: (quality: number) => void;
  onResolutionChange: (resolution: PdfJpgResolution) => void;
  disabled?: boolean;
};

type ResolutionOption = {
  value: PdfJpgResolution;
  label: string;
  description: string;
  scale: string;
  recommendation?: string;
};

const RESOLUTION_OPTIONS: ResolutionOption[] = [
  {
    value: "standard",
    label: "Standard",
    description:
      "Faster conversion with smaller JPG files. Suitable for previews and regular documents.",
    scale: "1.5× rendering",
  },
  {
    value: "high",
    label: "High",
    description:
      "Sharper text and images with a balanced output file size.",
    scale: "2× rendering",
    recommendation: "Recommended",
  },
  {
    value: "ultra",
    label: "Ultra",
    description:
      "Highest available clarity with larger JPG files and increased processing time.",
    scale: "3× rendering",
  },
];

function getQualityLabel(quality: number): string {
  if (quality >= 90) {
    return "Best quality";
  }

  if (quality >= 75) {
    return "Balanced";
  }

  return "Smaller size";
}

export default function ConversionOptions({
  quality,
  resolution,
  onQualityChange,
  onResolutionChange,
  disabled = false,
}: ConversionOptionsProps) {
  return (
    <section
      aria-labelledby="pdf-to-jpg-options-heading"
      className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6"
    >
      <div>
        <h2
          id="pdf-to-jpg-options-heading"
          className="text-lg font-semibold text-gray-900"
        >
          Conversion options
        </h2>

        <p className="mt-1 text-sm leading-6 text-gray-600">
          Choose the image quality and rendering resolution for the
          generated JPG files.
        </p>
      </div>

      <div className="mt-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <label
            htmlFor="pdf-jpg-quality"
            className="text-sm font-semibold text-gray-900"
          >
            JPG quality
          </label>

          <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
            {quality}% · {getQualityLabel(quality)}
          </span>
        </div>

        <input
          id="pdf-jpg-quality"
          type="range"
          min="50"
          max="100"
          step="5"
          value={quality}
          onChange={(event) =>
            onQualityChange(Number(event.target.value))
          }
          disabled={disabled}
          aria-valuemin={50}
          aria-valuemax={100}
          aria-valuenow={quality}
          className="mt-4 h-2 w-full cursor-pointer appearance-none rounded-lg bg-gray-200 accent-blue-600 disabled:cursor-not-allowed disabled:opacity-50"
        />

        <div className="mt-2 flex justify-between text-xs text-gray-500">
          <span>Smaller size</span>
          <span>Best quality</span>
        </div>
      </div>

      <fieldset
        disabled={disabled}
        className="mt-8"
      >
        <legend className="text-sm font-semibold text-gray-900">
          Rendering resolution
        </legend>

        <p className="mt-1 text-sm leading-6 text-gray-600">
          Higher resolution produces sharper images but requires more
          memory and processing time.
        </p>

        <div className="mt-4 grid gap-3 md:grid-cols-3">
          {RESOLUTION_OPTIONS.map((option) => {
            const isSelected = resolution === option.value;

            return (
              <button
                key={option.value}
                type="button"
                onClick={() =>
                  onResolutionChange(option.value)
                }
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
                  {option.scale}
                </p>

                <p className="mt-2 text-sm leading-6 text-gray-600">
                  {option.description}
                </p>
              </button>
            );
          })}
        </div>
      </fieldset>

      <div className="mt-6 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3">
        <p className="text-sm leading-6 text-amber-900">
          Ultra resolution may use significant memory when converting
          PDFs with many pages or very large page dimensions.
        </p>
      </div>
    </section>
  );
}