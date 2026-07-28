"use client";

type CompressionMode = "target-size" | "quality";

type CompressionModeProps = {
  mode: CompressionMode;
  onModeChange: (mode: CompressionMode) => void;
};

export default function CompressionMode({
  mode,
  onModeChange,
}: CompressionModeProps) {
  return (
    <div className="mt-8 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
      <h3 className="text-xl font-semibold text-gray-900">
        Compression Mode
      </h3>

      <div className="mt-6 space-y-4">
        <label className="flex cursor-pointer items-center gap-3">
          <input
            type="radio"
            name="compression-mode"
            checked={mode === "target-size"}
            onChange={() => onModeChange("target-size")}
          />

          <div>
            <p className="font-medium">
              Target File Size
            </p>

            <p className="text-sm text-gray-500">
              Recommended for most users.
            </p>
          </div>
        </label>

        <label className="flex cursor-pointer items-center gap-3">
          <input
            type="radio"
            name="compression-mode"
            checked={mode === "quality"}
            onChange={() => onModeChange("quality")}
          />

          <div>
            <p className="font-medium">
              Image Quality
            </p>

            <p className="text-sm text-gray-500">
              Advanced control over compression quality.
            </p>
          </div>
        </label>
      </div>
    </div>
  );
}