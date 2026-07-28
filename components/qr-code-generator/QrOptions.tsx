"use client";

export type QrErrorCorrectionLevel = "L" | "M" | "Q" | "H";

type QrOptionsProps = {
  size: number;
  margin: number;
  errorCorrectionLevel: QrErrorCorrectionLevel;
  foregroundColor: string;
  backgroundColor: string;
  onSizeChange: (size: number) => void;
  onMarginChange: (margin: number) => void;
  onErrorCorrectionLevelChange: (
    level: QrErrorCorrectionLevel,
  ) => void;
  onForegroundColorChange: (color: string) => void;
  onBackgroundColorChange: (color: string) => void;
  disabled?: boolean;
};

type ErrorCorrectionOption = {
  value: QrErrorCorrectionLevel;
  label: string;
  description: string;
  recovery: string;
  recommendation?: string;
};

const ERROR_CORRECTION_OPTIONS: ErrorCorrectionOption[] = [
  {
    value: "L",
    label: "Low",
    description:
      "Best for clean digital use where the QR code is unlikely to be damaged.",
    recovery: "About 7% recovery",
  },
  {
    value: "M",
    label: "Medium",
    description:
      "Balanced reliability and QR density for most websites and documents.",
    recovery: "About 15% recovery",
    recommendation: "Recommended",
  },
  {
    value: "Q",
    label: "Quartile",
    description:
      "Provides stronger recovery for printed codes and less controlled environments.",
    recovery: "About 25% recovery",
  },
  {
    value: "H",
    label: "High",
    description:
      "Maximum recovery for QR codes that may become partially covered or damaged.",
    recovery: "About 30% recovery",
  },
];

function normalizeHexColor(color: string): string {
  const trimmedColor = color.trim();

  if (/^#[0-9a-fA-F]{6}$/.test(trimmedColor)) {
    return trimmedColor.toUpperCase();
  }

  return "#000000";
}

export default function QrOptions({
  size,
  margin,
  errorCorrectionLevel,
  foregroundColor,
  backgroundColor,
  onSizeChange,
  onMarginChange,
  onErrorCorrectionLevelChange,
  onForegroundColorChange,
  onBackgroundColorChange,
  disabled = false,
}: QrOptionsProps) {
  return (
    <section
      aria-labelledby="qr-options-heading"
      className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6"
    >
      <div>
        <h2
          id="qr-options-heading"
          className="text-lg font-semibold text-gray-900"
        >
          QR code options
        </h2>

        <p className="mt-1 text-sm leading-6 text-gray-600">
          Customize the size, recovery strength, margin, and colors of
          the generated QR code.
        </p>
      </div>

      <div className="mt-6 space-y-8">
        <div>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <label
              htmlFor="qr-code-size"
              className="text-sm font-semibold text-gray-900"
            >
              Image size
            </label>

            <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
              {size} × {size} px
            </span>
          </div>

          <input
            id="qr-code-size"
            type="range"
            min="256"
            max="1024"
            step="64"
            value={size}
            onChange={(event) =>
              onSizeChange(Number(event.target.value))
            }
            disabled={disabled}
            aria-valuemin={256}
            aria-valuemax={1024}
            aria-valuenow={size}
            className="mt-4 h-2 w-full cursor-pointer appearance-none rounded-lg bg-gray-200 accent-blue-600 disabled:cursor-not-allowed disabled:opacity-50"
          />

          <div className="mt-2 flex justify-between text-xs text-gray-500">
            <span>256 px</span>
            <span>1024 px</span>
          </div>
        </div>

        <fieldset disabled={disabled}>
          <legend className="text-sm font-semibold text-gray-900">
            Error correction
          </legend>

          <p className="mt-1 text-sm leading-6 text-gray-600">
            Higher correction improves damage recovery but makes the QR
            pattern denser.
          </p>

          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {ERROR_CORRECTION_OPTIONS.map((option) => {
              const isSelected =
                errorCorrectionLevel === option.value;

              return (
                <button
                  key={option.value}
                  type="button"
                  onClick={() =>
                    onErrorCorrectionLevelChange(option.value)
                  }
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
                    {option.recovery}
                  </p>

                  <p className="mt-2 text-sm leading-6 text-gray-600">
                    {option.description}
                  </p>
                </button>
              );
            })}
          </div>
        </fieldset>

        <div>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <label
              htmlFor="qr-code-margin"
              className="text-sm font-semibold text-gray-900"
            >
              Quiet-zone margin
            </label>

            <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-semibold text-gray-700">
              {margin} {margin === 1 ? "module" : "modules"}
            </span>
          </div>

          <input
            id="qr-code-margin"
            type="range"
            min="0"
            max="8"
            step="1"
            value={margin}
            onChange={(event) =>
              onMarginChange(Number(event.target.value))
            }
            disabled={disabled}
            aria-valuemin={0}
            aria-valuemax={8}
            aria-valuenow={margin}
            className="mt-4 h-2 w-full cursor-pointer appearance-none rounded-lg bg-gray-200 accent-blue-600 disabled:cursor-not-allowed disabled:opacity-50"
          />

          <div className="mt-2 flex justify-between text-xs text-gray-500">
            <span>No margin</span>
            <span>Wide margin</span>
          </div>
        </div>

        <fieldset disabled={disabled}>
          <legend className="text-sm font-semibold text-gray-900">
            QR colors
          </legend>

          <p className="mt-1 text-sm leading-6 text-gray-600">
            Use strong contrast between the foreground and background
            for reliable scanning.
          </p>

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div className="rounded-xl border border-gray-200 bg-gray-50 p-4">
              <label
                htmlFor="qr-foreground-color"
                className="text-sm font-semibold text-gray-900"
              >
                Foreground
              </label>

              <div className="mt-3 flex items-center gap-3">
                <input
                  id="qr-foreground-color"
                  type="color"
                  value={normalizeHexColor(foregroundColor)}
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
                      normalizeHexColor(event.target.value),
                    )
                  }
                  disabled={disabled}
                  aria-label="QR foreground hex color"
                  maxLength={7}
                  placeholder="#000000"
                  className="min-h-11 min-w-0 flex-1 rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm font-medium uppercase text-gray-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:cursor-not-allowed disabled:bg-gray-100"
                />
              </div>
            </div>

            <div className="rounded-xl border border-gray-200 bg-gray-50 p-4">
              <label
                htmlFor="qr-background-color"
                className="text-sm font-semibold text-gray-900"
              >
                Background
              </label>

              <div className="mt-3 flex items-center gap-3">
                <input
                  id="qr-background-color"
                  type="color"
                  value={normalizeHexColor(backgroundColor)}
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
                      normalizeHexColor(event.target.value),
                    )
                  }
                  disabled={disabled}
                  aria-label="QR background hex color"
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
          Very low color contrast or removing the quiet-zone margin may
          make the generated QR code difficult for some scanners to
          detect.
        </p>
      </div>
    </section>
  );
}