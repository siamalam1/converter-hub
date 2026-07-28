"use client";

type Unit = "KB" | "MB";

type TargetSizeProps = {
  value: number;
  unit: Unit;
  onValueChange: (value: number) => void;
  onUnitChange: (unit: Unit) => void;
};

export default function TargetSize({
  value,
  unit,
  onValueChange,
  onUnitChange,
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
        <input
          type="number"
          min={1}
          value={value}
          onChange={(e) => onValueChange(Number(e.target.value))}
          className="flex-1 rounded-xl border border-gray-300 px-4 py-3 focus:border-blue-500 focus:outline-none"
        />

        <select
          value={unit}
          onChange={(e) => onUnitChange(e.target.value as Unit)}
          className="rounded-xl border border-gray-300 px-4 py-3 focus:border-blue-500 focus:outline-none"
        >
          <option value="KB">KB</option>
          <option value="MB">MB</option>
        </select>
      </div>
    </div>
  );
}