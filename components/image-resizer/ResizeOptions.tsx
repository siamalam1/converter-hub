"use client";

type ResizeOptionsProps = {
  width: number;
  height: number;
  lockAspectRatio: boolean;

  format: "image/jpeg" | "image/png" | "image/webp";

  onFormatChange: (
  value: "image/jpeg" | "image/png" | "image/webp"
) => void;

  onWidthChange: (value: number) => void;
  onHeightChange: (value: number) => void;
  onLockAspectRatioChange: (
    value: boolean
  ) => void;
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
}: ResizeOptionsProps) {
  return (
    <div className="mt-8 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
      <h3 className="text-xl font-semibold text-gray-900">
        Resize Settings
      </h3>

      <div className="mt-6 grid gap-4 md:grid-cols-2">
        <div>
          <label className="mb-2 block font-medium text-gray-700">
            Width (px)
          </label>

          <input
            type="number"
            min={1}
            value={width}
            onChange={(e) =>
              onWidthChange(Number(e.target.value))
            }
            className="w-full rounded-xl border border-gray-300 px-4 py-3 focus:border-blue-500 focus:outline-none"
          />
        </div>

        <div>
          <label className="mb-2 block font-medium text-gray-700">
            Height (px)
          </label>

          <input
            type="number"
            min={1}
            value={height}
            onChange={(e) =>
              onHeightChange(Number(e.target.value))
            }
            className="w-full rounded-xl border border-gray-300 px-4 py-3 focus:border-blue-500 focus:outline-none"
          />
        </div>
      </div>

      <label className="mt-6 flex cursor-pointer items-center gap-3">
        <input
          type="checkbox"
          checked={lockAspectRatio}
          onChange={(e) =>
            onLockAspectRatioChange(e.target.checked)
          }
        />

        <span className="font-medium text-gray-700">
          Lock Aspect Ratio
        </span>
      </label>
      <div className="mt-6">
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
    </div>
  );
}