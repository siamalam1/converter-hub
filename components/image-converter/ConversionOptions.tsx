"use client";

export type ImageOutputFormat =
  | "image/jpeg"
  | "image/png"
  | "image/webp"
  | "image/avif";

type ConversionOptionsProps = {
  format: ImageOutputFormat;
  quality: number;
  onFormatChange: (format: ImageOutputFormat) => void;
  onQualityChange: (quality: number) => void;
  disabled?: boolean;
};

const FORMAT_OPTIONS: {
  label: string;
  value: ImageOutputFormat;
  extension: string;
}[] = [
  {
    label: "JPG",
    value: "image/jpeg",
    extension: ".jpg",
  },
  {
    label: "PNG",
    value: "image/png",
    extension: ".png",
  },
  {
    label: "WebP",
    value: "image/webp",
    extension: ".webp",
  },
  {
    label: "AVIF",
    value: "image/avif",
    extension: ".avif",
  },
];

export default function ConversionOptions({
  format,
  quality,
  onFormatChange,
  onQualityChange,
  disabled = false,
}: ConversionOptionsProps) {
  const isLosslessFormat = format === "image/png";

  return (
    <section
      aria-labelledby="conversion-options-heading"
      className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6"
    >
      <div className="space-y-6">
        <div>
          <h2
            id="conversion-options-heading"
            className="text-lg font-semibold text-gray-900"
          >
            Conversion options
          </h2>

          <p className="mt-1 text-sm text-gray-600">
            Choose the output format and image quality.
          </p>
        </div>

        <fieldset disabled={disabled}>
          <legend className="text-sm font-semibold text-gray-900">
            Output format
          </legend>

          <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {FORMAT_OPTIONS.map((option) => {
              const isSelected = format === option.value;

              return (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => onFormatChange(option.value)}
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
                    {option.extension}
                  </span>
                </button>
              );
            })}
          </div>
        </fieldset>

        <div className="space-y-3">
          <div className="flex items-center justify-between gap-4">
            <label
              htmlFor="conversion-quality"
              className="text-sm font-semibold text-gray-900"
            >
              Output quality
            </label>

            <output
              htmlFor="conversion-quality"
              className="rounded-md bg-gray-100 px-2.5 py-1 text-sm font-semibold text-gray-700"
            >
              {isLosslessFormat ? "Lossless" : `${quality}%`}
            </output>
          </div>

          <input
            id="conversion-quality"
            type="range"
            min={10}
            max={100}
            step={1}
            value={quality}
            onChange={(event) =>
              onQualityChange(Number(event.target.value))
            }
            disabled={disabled || isLosslessFormat}
            aria-describedby="conversion-quality-description"
            className="h-2 w-full cursor-pointer appearance-none rounded-lg bg-gray-200 accent-blue-600 disabled:cursor-not-allowed disabled:opacity-50"
          />

          <p
            id="conversion-quality-description"
            className="text-sm text-gray-600"
          >
            {isLosslessFormat
              ? "PNG uses lossless encoding, so the quality setting is not required."
              : "Higher quality usually creates a larger output file."}
          </p>
        </div>
      </div>
    </section>
  );
}