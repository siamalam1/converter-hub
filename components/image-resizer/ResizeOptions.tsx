"use client";

type ResizeFormat = "image/jpeg" | "image/png" | "image/webp";

type ResizeOptionsProps = {
  width: number;
  height: number;
  lockAspectRatio: boolean;
  format: ResizeFormat;
  onFormatChange: (value: ResizeFormat) => void;
  onWidthChange: (value: number) => void;
  onHeightChange: (value: number) => void;
  onLockAspectRatioChange: (value: boolean) => void;
  disabled?: boolean;
};

export default function ResizeOptions({
  width,
  height,
  lockAspectRatio,
  format,
  onWidthChange,
  onHeightChange,
  onLockAspectRatioChange,
  onFormatChange,
  disabled = false,
}: ResizeOptionsProps) {
  return (
    <div className="mt-8 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
      <h3 className="text-xl font-semibold text-gray-900">
        Resize Settings
      </h3>

      <div className="mt-6 grid gap-4 md:grid-cols-2">
        <div>
          <label
            htmlFor="image-resize-width"
            className="mb-2 block font-medium text-gray-700"
          >
            Width (px)
          </label>

          <input
            id="image-resize-width"
            type="number"
            min={1}
            max={12_000}
            step={1}
            value={width}
            onChange={(event) =>
              onWidthChange(Number(event.target.value))
            }
            disabled={disabled}
            className="w-full rounded-xl border border-gray-300 px-4 py-3 focus:border-blue-500 focus:outline-none disabled:cursor-not-allowed disabled:bg-gray-100"
          />
        </div>

        <div>
          <label
            htmlFor="image-resize-height"
            className="mb-2 block font-medium text-gray-700"
          >
            Height (px)
          </label>

          <input
            id="image-resize-height"
            type="number"
            min={1}
            max={12_000}
            step={1}
            value={height}
            onChange={(event) =>
              onHeightChange(Number(event.target.value))
            }
            disabled={disabled}
            className="w-full rounded-xl border border-gray-300 px-4 py-3 focus:border-blue-500 focus:outline-none disabled:cursor-not-allowed disabled:bg-gray-100"
          />
        </div>
      </div>

      <label
        className={`mt-6 flex items-center gap-3 ${
          disabled ? "cursor-not-allowed opacity-60" : "cursor-pointer"
        }`}
      >
        <input
          type="checkbox"
          checked={lockAspectRatio}
          onChange={(event) =>
            onLockAspectRatioChange(event.target.checked)
          }
          disabled={disabled}
        />

        <span className="font-medium text-gray-700">
          Lock Aspect Ratio
        </span>
      </label>

      <div className="mt-6">
        <label
          htmlFor="image-resize-format"
          className="mb-2 block font-medium text-gray-700"
        >
          Output Format
        </label>

        <select
          id="image-resize-format"
          value={format}
          onChange={(event) =>
            onFormatChange(event.target.value as ResizeFormat)
          }
          disabled={disabled}
          className="w-full rounded-xl border border-gray-300 px-4 py-3 focus:border-blue-500 focus:outline-none disabled:cursor-not-allowed disabled:bg-gray-100"
        >
          <option value="image/jpeg">JPEG</option>
          <option value="image/png">PNG</option>
          <option value="image/webp">WebP</option>
        </select>
      </div>
    </div>
  );
}
