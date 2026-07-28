"use client";

export type CropAspectRatioValue =
  | "free"
  | "1:1"
  | "4:3"
  | "16:9"
  | "3:2";

type CropAspectRatioProps = {
  value: CropAspectRatioValue;
  onChange: (value: CropAspectRatioValue) => void;
  disabled?: boolean;
};

const ASPECT_RATIO_OPTIONS: {
  label: string;
  value: CropAspectRatioValue;
}[] = [
  {
    label: "Free",
    value: "free",
  },
  {
    label: "1:1",
    value: "1:1",
  },
  {
    label: "4:3",
    value: "4:3",
  },
  {
    label: "16:9",
    value: "16:9",
  },
  {
    label: "3:2",
    value: "3:2",
  },
];

export default function CropAspectRatio({
  value,
  onChange,
  disabled = false,
}: CropAspectRatioProps) {
  return (
    <fieldset
      className="space-y-3"
      disabled={disabled}
    >
      <legend className="text-sm font-semibold text-gray-900">
        Aspect ratio
      </legend>

      <div className="flex flex-wrap gap-2">
        {ASPECT_RATIO_OPTIONS.map((option) => {
          const isActive = value === option.value;

          return (
            <button
              key={option.value}
              type="button"
              onClick={() => onChange(option.value)}
              aria-pressed={isActive}
              disabled={disabled}
              className={`inline-flex min-h-10 min-w-16 items-center justify-center rounded-lg border px-4 py-2 text-sm font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 ${
                isActive
                  ? "border-blue-600 bg-blue-600 text-white"
                  : "border-gray-300 bg-white text-gray-700 hover:bg-gray-50"
              }`}
            >
              {option.label}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}