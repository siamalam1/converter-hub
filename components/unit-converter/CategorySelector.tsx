"use client";

export type UnitCategory =
  | "length"
  | "weight"
  | "temperature"
  | "area"
  | "volume"
  | "speed"
  | "time"
  | "data-storage";

type CategorySelectorProps = {
  selectedCategory: UnitCategory;
  onCategoryChange: (category: UnitCategory) => void;
  disabled?: boolean;
};

type CategoryOption = {
  value: UnitCategory;
  label: string;
  icon: string;
  description: string;
  examples: string;
};

const CATEGORY_OPTIONS: CategoryOption[] = [
  {
    value: "length",
    label: "Length",
    icon: "📏",
    description:
      "Convert distances and measurements between metric and imperial units.",
    examples: "Meters, feet, miles",
  },
  {
    value: "weight",
    label: "Weight",
    icon: "⚖️",
    description:
      "Convert mass and weight values between common measurement systems.",
    examples: "Kilograms, pounds, ounces",
  },
  {
    value: "temperature",
    label: "Temperature",
    icon: "🌡️",
    description:
      "Convert temperature readings between Celsius, Fahrenheit, and Kelvin.",
    examples: "°C, °F, K",
  },
  {
    value: "area",
    label: "Area",
    icon: "◻️",
    description:
      "Convert surface-area measurements for land, rooms, and other spaces.",
    examples: "Square meters, acres",
  },
  {
    value: "volume",
    label: "Volume",
    icon: "🧪",
    description:
      "Convert liquid and three-dimensional volume measurements.",
    examples: "Liters, gallons, cups",
  },
  {
    value: "speed",
    label: "Speed",
    icon: "🚗",
    description:
      "Convert speed values between metric, imperial, and nautical units.",
    examples: "km/h, mph, knots",
  },
  {
    value: "time",
    label: "Time",
    icon: "⏱️",
    description:
      "Convert durations between seconds, minutes, hours, days, and more.",
    examples: "Seconds, hours, days",
  },
  {
    value: "data-storage",
    label: "Data Storage",
    icon: "💾",
    description:
      "Convert digital storage amounts between decimal and binary-style units.",
    examples: "KB, MB, GB, TB",
  },
];

export default function CategorySelector({
  selectedCategory,
  onCategoryChange,
  disabled = false,
}: CategorySelectorProps) {
  return (
    <section
      aria-labelledby="unit-category-heading"
      className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6"
    >
      <div>
        <h2
          id="unit-category-heading"
          className="text-lg font-semibold text-gray-900"
        >
          Select a category
        </h2>

        <p className="mt-1 text-sm leading-6 text-gray-600">
          Choose the type of measurement that you want to convert.
        </p>
      </div>

      <fieldset disabled={disabled} className="mt-6">
        <legend className="sr-only">
          Unit conversion category
        </legend>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {CATEGORY_OPTIONS.map((category) => {
            const isSelected =
              selectedCategory === category.value;

            return (
              <button
                key={category.value}
                type="button"
                onClick={() =>
                  onCategoryChange(category.value)
                }
                disabled={disabled}
                aria-pressed={isSelected}
                className={`group rounded-xl border p-4 text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 ${
                  isSelected
                    ? "border-blue-600 bg-blue-50 shadow-sm"
                    : "border-gray-300 bg-white hover:border-blue-300 hover:bg-blue-50/40"
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <span
                    aria-hidden="true"
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-gray-100 text-xl transition group-hover:bg-white"
                  >
                    {category.icon}
                  </span>

                  <span
                    aria-hidden="true"
                    className={`mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition ${
                      isSelected
                        ? "border-blue-600 bg-blue-600"
                        : "border-gray-300 bg-white"
                    }`}
                  >
                    {isSelected && (
                      <svg
                        viewBox="0 0 20 20"
                        fill="none"
                        className="h-3.5 w-3.5 text-white"
                      >
                        <path
                          d="M5 10.5L8.2 13.5L15 6.5"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    )}
                  </span>
                </div>

                <h3
                  className={`mt-4 text-sm font-semibold ${
                    isSelected
                      ? "text-blue-700"
                      : "text-gray-900"
                  }`}
                >
                  {category.label}
                </h3>

                <p className="mt-2 text-sm leading-6 text-gray-600">
                  {category.description}
                </p>

                <p className="mt-3 text-xs font-medium text-gray-500">
                  {category.examples}
                </p>
              </button>
            );
          })}
        </div>
      </fieldset>
    </section>
  );
}