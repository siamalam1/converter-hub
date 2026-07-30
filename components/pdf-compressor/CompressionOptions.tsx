"use client";

export type PdfCompressionLevel =
  | "preserve-metadata"
  | "remove-metadata";

type CompressionOptionsProps = {
  level: PdfCompressionLevel;
  onLevelChange: (level: PdfCompressionLevel) => void;
  disabled?: boolean;
};

const COMPRESSION_OPTIONS: {
  value: PdfCompressionLevel;
  label: string;
  description: string;
  recommendation?: string;
}[] = [
  {
    value: "preserve-metadata",
    label: "Preserve document metadata",
    description:
      "Rewrites the PDF with object streams while keeping its title, author, subject, and keywords.",
  },
  {
    value: "remove-metadata",
    label: "Remove document metadata",
    description:
      "Also removes common descriptive metadata for privacy and potentially modest additional savings.",
    recommendation: "Recommended",
  },
];

export default function CompressionOptions({
  level,
  onLevelChange,
  disabled = false,
}: CompressionOptionsProps) {
  return (
    <section
      aria-labelledby="pdf-compression-options-heading"
      className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6"
    >
      <div>
        <h2
          id="pdf-compression-options-heading"
          className="text-lg font-semibold text-gray-900"
        >
          Optimization options
        </h2>

        <p className="mt-1 text-sm leading-6 text-gray-600">
          Choose whether descriptive document metadata should be retained.
        </p>
      </div>

      <fieldset
        disabled={disabled}
        className="mt-5"
      >
        <legend className="sr-only">
          Choose a PDF metadata option
        </legend>

        <div className="grid gap-3">
          {COMPRESSION_OPTIONS.map((option) => {
            const isSelected = level === option.value;

            return (
              <button
                key={option.value}
                type="button"
                onClick={() => onLevelChange(option.value)}
                aria-pressed={isSelected}
                disabled={disabled}
                className={`rounded-xl border px-4 py-4 text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 ${
                  isSelected
                    ? "border-blue-600 bg-blue-50 text-blue-700"
                    : "border-gray-300 bg-white text-gray-700 hover:border-gray-400 hover:bg-gray-50"
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-sm font-semibold">
                    {option.label}
                  </span>

                  {option.recommendation && (
                    <span className="rounded-full bg-blue-100 px-2.5 py-1 text-xs font-semibold text-blue-700">
                      {option.recommendation}
                    </span>
                  )}
                </div>

                <p className="mt-2 text-sm leading-6 opacity-80">
                  {option.description}
                </p>
              </button>
            );
          })}
        </div>
      </fieldset>

      <div className="mt-5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3">
        <p className="text-sm leading-6 text-amber-900">
          This tool performs structural PDF optimization. It does not
          recompress embedded images, fonts, audio, or video, so an
          already optimized PDF may not become smaller.
        </p>
      </div>
    </section>
  );
}
