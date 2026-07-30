"use client";

type ImageCompressionFormat =
  | "image/jpeg"
  | "image/png"
  | "image/webp";

type CompressionOptionsProps = {
  mode: "target-size" | "quality";
  quality: number;
  onQualityChange: (value: number) => void;
  format: ImageCompressionFormat;
  onFormatChange: (value: ImageCompressionFormat) => void;
  disabled?: boolean;
};

export default function CompressionOptions({
  mode,
  quality,
  onQualityChange,
  format,
  onFormatChange,
  disabled = false,
}: CompressionOptionsProps) {
  const isLosslessPng = format === "image/png";

  return (
    <div className="mt-8 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
      <h3 className="text-xl font-semibold text-gray-900">
        Compression Settings
      </h3>

      {mode === "quality" && (
        <div className="mt-6">
          <div className="flex items-center justify-between">
            <label
              htmlFor="image-compression-quality"
              className="font-medium text-gray-700"
            >
              Image Quality
            </label>

            <output
              htmlFor="image-compression-quality"
              className="rounded-lg bg-blue-100 px-3 py-1 font-semibold text-blue-600"
            >
              {isLosslessPng ? "Lossless" : `${quality}%`}
            </output>
          </div>

          <input
            id="image-compression-quality"
            type="range"
            min={10}
            max={100}
            step={5}
            value={quality}
            onChange={(event) =>
              onQualityChange(Number(event.target.value))
            }
            disabled={disabled || isLosslessPng}
            aria-describedby="image-compression-quality-help"
            className="mt-4 w-full disabled:cursor-not-allowed disabled:opacity-50"
          />

          <p
            id="image-compression-quality-help"
            className="mt-3 text-sm text-gray-500"
          >
            {isLosslessPng
              ? "PNG output is lossless, so browser quality settings do not reduce its file size."
              : "Lower quality usually creates a smaller output file."}
          </p>
        </div>
      )}

      <div className="mt-8">
        <label
          htmlFor="image-compression-format"
          className="mb-2 block font-medium text-gray-700"
        >
          Output Format
        </label>

        <select
          id="image-compression-format"
          value={format}
          onChange={(event) =>
            onFormatChange(event.target.value as ImageCompressionFormat)
          }
          disabled={disabled}
          className="w-full rounded-xl border border-gray-300 px-4 py-3 focus:border-blue-500 focus:outline-none disabled:cursor-not-allowed disabled:bg-gray-100"
        >
          <option value="image/jpeg">JPEG</option>
          <option value="image/png">PNG</option>
          <option value="image/webp">WebP</option>
        </select>
      </div>

      <p className="mt-4 text-sm text-gray-500">
        JPEG and WebP support lossy quality compression. PNG remains
        lossless and may be larger.
      </p>
    </div>
  );
}
