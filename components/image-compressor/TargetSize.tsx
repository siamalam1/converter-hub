"use client";

type Unit = "KB" | "MB";

type TargetSizeProps = {
  value: number;
  unit: Unit;
  onValueChange: (value: number) => void;
  onUnitChange: (unit: Unit) => void;
  disabled?: boolean;
};

export default function TargetSize({
  value,
  unit,
  onValueChange,
  onUnitChange,
  disabled = false,
}: TargetSizeProps) {
  return (
    <div className="mt-8 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
      <h3 className="text-xl font-semibold text-gray-900">
        Target File Size
      </h3>

      <p className="mt-2 text-sm text-gray-500">
        Enter your desired output file size.
      </p>

      <div className="mt-6 flex gap-4">
        <label
          htmlFor="image-compression-target-size"
          className="sr-only"
        >
          Target file size
        </label>

        <input
          id="image-compression-target-size"
          type="number"
          min={1}
          value={value}
          onChange={(event) =>
            onValueChange(Number(event.target.value))
          }
          disabled={disabled}
          aria-describedby="image-compression-target-size-help"
          className="min-w-0 flex-1 rounded-xl border border-gray-300 px-4 py-3 focus:border-blue-500 focus:outline-none disabled:cursor-not-allowed disabled:bg-gray-100"
        />

        <label
          htmlFor="image-compression-target-unit"
          className="sr-only"
        >
          Target file size unit
        </label>

        <select
          id="image-compression-target-unit"
          value={unit}
          onChange={(event) =>
            onUnitChange(event.target.value as Unit)
          }
          disabled={disabled}
          className="rounded-xl border border-gray-300 px-4 py-3 focus:border-blue-500 focus:outline-none disabled:cursor-not-allowed disabled:bg-gray-100"
        >
          <option value="KB">KB</option>
          <option value="MB">MB</option>
        </select>
      </div>

      <p
        id="image-compression-target-size-help"
        className="mt-3 text-sm text-gray-500"
      >
        If the requested size cannot be reached without resizing the
        image, choose a larger target or another output format.
      </p>
    </div>
  );
}
