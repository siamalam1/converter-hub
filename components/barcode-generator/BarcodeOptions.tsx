"use client";

export type BarcodeFormat =
  | "CODE128"
  | "CODE39"
  | "EAN13"
  | "EAN8"
  | "UPC"
  | "ITF14"
  | "MSI"
  | "pharmacode";

type BarcodeOptionsProps = {
  format: BarcodeFormat;
  barWidth: number;
  height: number;
  margin: number;
  displayValue: boolean;
  foregroundColor: string;
  backgroundColor: string;
  onFormatChange: (format: BarcodeFormat) => void;
  onBarWidthChange: (width: number) => void;
  onHeightChange: (height: number) => void;
  onMarginChange: (margin: number) => void;
  onDisplayValueChange: (enabled: boolean) => void;
  onForegroundColorChange: (color: string) => void;
  onBackgroundColorChange: (color: string) => void;
  disabled?: boolean;
};

type BarcodeFormatOption = {
  value: BarcodeFormat;
  label: string;
  description: string;
  valueHint: string;
  recommendation?: string;
};

const BARCODE_FORMAT_OPTIONS: BarcodeFormatOption[] = [
  {
    value: "CODE128",
    label: "Code 128",
    description:
      "Supports numbers, letters, and common symbols. Suitable for general-purpose barcodes.",
    valueHint: "Example: ORDER-2026-001",
    recommendation: "Recommended",
  },
  {
    value: "CODE39",
    label: "Code 39",
    description:
      "Supports uppercase letters, numbers, spaces, and a limited set of symbols.",
    valueHint: "Example: PRODUCT-123",
  },
  {
    value: "EAN13",
    label: "EAN-13",
    description:
      "Common retail product barcode requiring 12 or 13 numeric digits.",
    valueHint: "Example: 5901234123457",
  },
  {
    value: "EAN8",
    label: "EAN-8",
    description:
      "Compact retail barcode requiring 7 or 8 numeric digits.",
    valueHint: "Example: 96385074",
  },
  {
    value: "UPC",
    label: "UPC-A",
    description:
      "Retail barcode commonly used in North America. Requires 11 or 12 digits.",
    valueHint: "Example: 123456789012",
  },
  {
    value: "ITF14",
    label: "ITF-14",
    description:
      "Used for cartons and shipping containers. Requires 13 or 14 numeric digits.",
    valueHint: "Example: 10012345000017",
  },
  {
    value: "MSI",
    label: "MSI",
    description:
      "Numeric barcode often used for inventory and warehouse applications.",
    valueHint: "Example: 123456789",
  },
  {
    value: "pharmacode",
    label: "Pharmacode",
    description:
      "Special numeric barcode used in pharmaceutical packaging.",
    valueHint: "Example: 12345",
  },
];

function normalizeHexColor(
  color: string,
  fallback: string,
): string {
  const normalizedColor = color.trim();

  return /^#[0-9a-fA-F]{6}$/.test(normalizedColor)
    ? normalizedColor.toUpperCase()
    : fallback;
}

type RangeOptionProps = {
  id: string;
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  suffix: string;
  startLabel: string;
  endLabel: string;
  onChange: (value: number) => void;
  disabled: boolean;
};

function RangeOption({
  id,
  label,
  value,
  min,
  max,
  step,
  suffix,
  startLabel,
  endLabel,
  onChange,
  disabled,
}: RangeOptionProps) {
  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <label
          htmlFor={id}
          className="text-sm font-semibold text-gray-900"
        >
          {label}
        </label>

        <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
          {value}
          {suffix}
        </span>
      </div>

      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(event) =>
          onChange(Number(event.target.value))
        }
        disabled={disabled}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={value}
        className="mt-4 h-2 w-full cursor-pointer appearance-none rounded-lg bg-gray-200 accent-blue-600 disabled:cursor-not-allowed disabled:opacity-50"
      />

      <div className="mt-2 flex justify-between text-xs text-gray-500">
        <span>{startLabel}</span>
        <span>{endLabel}</span>
      </div>
    </div>
  );
}

type ToggleOptionProps = {
  id: string;
  label: string;
  description: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled: boolean;
};

function ToggleOption({
  id,
  label,
  description,
  checked,
  onChange,
  disabled,
}: ToggleOptionProps) {
  return (
    <div className="flex items-start justify-between gap-4 rounded-xl border border-gray-200 bg-gray-50 p-4">
      <div>
        <label
          htmlFor={id}
          className="text-sm font-semibold text-gray-900"
        >
          {label}
        </label>

        <p className="mt-1 text-sm leading-6 text-gray-600">
          {description}
        </p>
      </div>

      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        disabled={disabled}
        className={`relative mt-1 inline-flex h-6 w-11 shrink-0 rounded-full border-2 border-transparent transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 ${
          checked ? "bg-blue-600" : "bg-gray-300"
        }`}
      >
        <span
          aria-hidden="true"
          className={`pointer-events-none inline-block h-5 w-5 rounded-full bg-white shadow-sm transition ${
            checked ? "translate-x-5" : "translate-x-0"
          }`}
        />
      </button>
    </div>
  );
}

export default function BarcodeOptions({
  format,
  barWidth,
  height,
  margin,
  displayValue,
  foregroundColor,
  backgroundColor,
  onFormatChange,
  onBarWidthChange,
  onHeightChange,
  onMarginChange,
  onDisplayValueChange,
  onForegroundColorChange,
  onBackgroundColorChange,
  disabled = false,
}: BarcodeOptionsProps) {
  return (
    <section
      aria-labelledby="barcode-options-heading"
      className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6"
    >
      <div>
        <h2
          id="barcode-options-heading"
          className="text-lg font-semibold text-gray-900"
        >
          Barcode options
        </h2>

        <p className="mt-1 text-sm leading-6 text-gray-600">
          Choose the barcode standard, dimensions, label visibility,
          margin, and colors.
        </p>
      </div>

      <div className="mt-6 space-y-8">
        <fieldset disabled={disabled}>
          <legend className="text-sm font-semibold text-gray-900">
            Barcode format
          </legend>

          <p className="mt-1 text-sm leading-6 text-gray-600">
            Each format has different rules for supported characters
            and required value length.
          </p>

          <div className="mt-4 grid gap-3 md:grid-cols-2">
            {BARCODE_FORMAT_OPTIONS.map((option) => {
              const isSelected = format === option.value;

              return (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => onFormatChange(option.value)}
                  disabled={disabled}
                  aria-pressed={isSelected}
                  className={`rounded-xl border p-4 text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 ${
                    isSelected
                      ? "border-blue-600 bg-blue-50"
                      : "border-gray-300 bg-white hover:border-gray-400 hover:bg-gray-50"
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span
                      className={`text-sm font-semibold ${
                        isSelected
                          ? "text-blue-700"
                          : "text-gray-900"
                      }`}
                    >
                      {option.label}
                    </span>

                    {option.recommendation && (
                      <span className="rounded-full bg-blue-100 px-2.5 py-1 text-xs font-semibold text-blue-700">
                        {option.recommendation}
                      </span>
                    )}
                  </div>

                  <p className="mt-2 text-xs font-medium text-gray-500">
                    {option.valueHint}
                  </p>

                  <p className="mt-2 text-sm leading-6 text-gray-600">
                    {option.description}
                  </p>
                </button>
              );
            })}
          </div>
        </fieldset>

        <div className="grid gap-7 lg:grid-cols-3">
          <RangeOption
            id="barcode-bar-width"
            label="Bar width"
            value={barWidth}
            min={1}
            max={5}
            step={0.5}
            suffix=" px"
            startLabel="Narrow"
            endLabel="Wide"
            onChange={onBarWidthChange}
            disabled={disabled}
          />

          <RangeOption
            id="barcode-height"
            label="Barcode height"
            value={height}
            min={40}
            max={200}
            step={10}
            suffix=" px"
            startLabel="40 px"
            endLabel="200 px"
            onChange={onHeightChange}
            disabled={disabled}
          />

          <RangeOption
            id="barcode-margin"
            label="Outer margin"
            value={margin}
            min={0}
            max={40}
            step={2}
            suffix=" px"
            startLabel="No margin"
            endLabel="Wide margin"
            onChange={onMarginChange}
            disabled={disabled}
          />
        </div>

        <ToggleOption
          id="barcode-display-value"
          label="Show human-readable value"
          description="Displays the encoded text or number underneath the barcode bars."
          checked={displayValue}
          onChange={onDisplayValueChange}
          disabled={disabled}
        />

        <fieldset disabled={disabled}>
          <legend className="text-sm font-semibold text-gray-900">
            Barcode colors
          </legend>

          <p className="mt-1 text-sm leading-6 text-gray-600">
            Dark bars on a light background provide the most reliable
            scanning.
          </p>

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div className="rounded-xl border border-gray-200 bg-gray-50 p-4">
              <label
                htmlFor="barcode-foreground-color"
                className="text-sm font-semibold text-gray-900"
              >
                Bar color
              </label>

              <div className="mt-3 flex items-center gap-3">
                <input
                  id="barcode-foreground-color"
                  type="color"
                  value={normalizeHexColor(
                    foregroundColor,
                    "#000000",
                  )}
                  onChange={(event) =>
                    onForegroundColorChange(event.target.value)
                  }
                  disabled={disabled}
                  className="h-11 w-14 cursor-pointer rounded-lg border border-gray-300 bg-white p-1 disabled:cursor-not-allowed disabled:opacity-50"
                />

                <input
                  type="text"
                  value={foregroundColor}
                  onChange={(event) =>
                    onForegroundColorChange(event.target.value)
                  }
                  onBlur={(event) =>
                    onForegroundColorChange(
                      normalizeHexColor(
                        event.target.value,
                        "#000000",
                      ),
                    )
                  }
                  disabled={disabled}
                  aria-label="Barcode foreground hex color"
                  maxLength={7}
                  placeholder="#000000"
                  className="min-h-11 min-w-0 flex-1 rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm font-medium uppercase text-gray-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:cursor-not-allowed disabled:bg-gray-100"
                />
              </div>
            </div>

            <div className="rounded-xl border border-gray-200 bg-gray-50 p-4">
              <label
                htmlFor="barcode-background-color"
                className="text-sm font-semibold text-gray-900"
              >
                Background
              </label>

              <div className="mt-3 flex items-center gap-3">
                <input
                  id="barcode-background-color"
                  type="color"
                  value={normalizeHexColor(
                    backgroundColor,
                    "#FFFFFF",
                  )}
                  onChange={(event) =>
                    onBackgroundColorChange(event.target.value)
                  }
                  disabled={disabled}
                  className="h-11 w-14 cursor-pointer rounded-lg border border-gray-300 bg-white p-1 disabled:cursor-not-allowed disabled:opacity-50"
                />

                <input
                  type="text"
                  value={backgroundColor}
                  onChange={(event) =>
                    onBackgroundColorChange(event.target.value)
                  }
                  onBlur={(event) =>
                    onBackgroundColorChange(
                      normalizeHexColor(
                        event.target.value,
                        "#FFFFFF",
                      ),
                    )
                  }
                  disabled={disabled}
                  aria-label="Barcode background hex color"
                  maxLength={7}
                  placeholder="#FFFFFF"
                  className="min-h-11 min-w-0 flex-1 rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm font-medium uppercase text-gray-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:cursor-not-allowed disabled:bg-gray-100"
                />
              </div>
            </div>
          </div>
        </fieldset>
      </div>

      <div className="mt-6 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3">
        <p className="text-sm leading-6 text-amber-900">
          Retail formats such as EAN-13, EAN-8, UPC-A, and ITF-14
          require exact numeric lengths. Invalid values will be rejected
          during generation.
        </p>
      </div>
    </section>
  );
}