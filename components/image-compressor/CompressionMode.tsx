"use client";

type CompressionMode = "target-size" | "quality";

type CompressionModeProps = {
  mode: CompressionMode;
  onModeChange: (mode: CompressionMode) => void;
  disabled?: boolean;
  targetSizeDisabled?: boolean;
};

export default function CompressionMode({
  mode,
  onModeChange,
  disabled = false,
  targetSizeDisabled = false,
}: CompressionModeProps) {
  return (
    <div className="mt-8 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
      <h3 className="text-xl font-semibold text-gray-900">
        Compression Mode
      </h3>

      <fieldset
        disabled={disabled}
        className="mt-6 space-y-4"
      >
        <legend className="sr-only">
          Choose a compression mode
        </legend>

        <label
          className={`flex items-center gap-3 ${
            disabled || targetSizeDisabled
              ? "cursor-not-allowed opacity-60"
              : "cursor-pointer"
          }`}
        >
          <input
            type="radio"
            name="compression-mode"
            checked={mode === "target-size"}
            onChange={() => onModeChange("target-size")}
            disabled={disabled || targetSizeDisabled}
          />

          <span>
            <span className="block font-medium">
              Target File Size
            </span>

            <span className="block text-sm text-gray-500">
              {targetSizeDisabled
                ? "Unavailable for lossless PNG output."
                : "Recommended for JPEG and WebP output."}
            </span>
          </span>
        </label>

        <label
          className={`flex items-center gap-3 ${
            disabled ? "cursor-not-allowed opacity-60" : "cursor-pointer"
          }`}
        >
          <input
            type="radio"
            name="compression-mode"
            checked={mode === "quality"}
            onChange={() => onModeChange("quality")}
            disabled={disabled}
          />

          <span>
            <span className="block font-medium">
              Standard Output
            </span>

            <span className="block text-sm text-gray-500">
              Choose lossy quality for JPEG or WebP, or lossless PNG.
            </span>
          </span>
        </label>
      </fieldset>
    </div>
  );
}
