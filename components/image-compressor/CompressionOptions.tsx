"use client";

type CompressionOptionsProps = {
  mode: "target-size" | "quality";

  quality: number;
  onQualityChange: (value: number) => void;

  format: "image/jpeg" | "image/png" | "image/webp";
  onFormatChange: (
    value: "image/jpeg" | "image/png" | "image/webp"
  ) => void;
};

export default function CompressionOptions({
  mode,
  quality,
  onQualityChange,
  format,
  onFormatChange,
}: CompressionOptionsProps) {
  return (
    <div className="mt-8 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
      <h3 className="text-xl font-semibold text-gray-900">
        Compression Settings
      </h3>

      {mode === "quality" && (
  <div className="mt-6">
    <div className="flex items-center justify-between">
      <span className="font-medium text-gray-700">
        Image Quality
      </span>

      <span className="rounded-lg bg-blue-100 px-3 py-1 font-semibold text-blue-600">
        {quality}%
      </span>
    </div>

    <input
      type="range"
      min={10}
      max={100}
      step={5}
      value={quality}
      onChange={(e) => onQualityChange(Number(e.target.value))}
      className="mt-4 w-full"
    />
  </div>
)}

      <div className="mt-8">
        <label className="mb-2 block font-medium text-gray-700">
          Output Format
        </label>

        <select
          value={format}
          onChange={(e) =>
            onFormatChange(
              e.target.value as
                | "image/jpeg"
                | "image/png"
                | "image/webp"
            )
          }
          className="w-full rounded-xl border border-gray-300 px-4 py-3 focus:border-blue-500 focus:outline-none"
        >
          <option value="image/jpeg">JPEG</option>
          <option value="image/png">PNG</option>
          <option value="image/webp">WebP</option>
        </select>
      </div>

      <p className="mt-4 text-sm text-gray-500">
        Lower quality creates a smaller file size.
      </p>
    </div>
  );
}