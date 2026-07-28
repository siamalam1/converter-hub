"use client";

import { useState } from "react";

export type UnitOption = {
  value: string;
  label: string;
  symbol: string;
};

type ConversionPanelProps = {
  categoryLabel: string;
  units: UnitOption[];
  inputValue: string;
  fromUnit: string;
  toUnit: string;
  result: number | null;
  formattedResult: string;
  error?: string;
  onInputValueChange: (value: string) => void;
  onFromUnitChange: (unit: string) => void;
  onToUnitChange: (unit: string) => void;
  onSwapUnits: () => void;
  disabled?: boolean;
};

function findUnit(
  units: UnitOption[],
  unitValue: string,
): UnitOption | undefined {
  return units.find((unit) => unit.value === unitValue);
}

export default function ConversionPanel({
  categoryLabel,
  units,
  inputValue,
  fromUnit,
  toUnit,
  result,
  formattedResult,
  error = "",
  onInputValueChange,
  onFromUnitChange,
  onToUnitChange,
  onSwapUnits,
  disabled = false,
}: ConversionPanelProps) {
  const [copyStatus, setCopyStatus] = useState<
    "idle" | "copied" | "failed"
  >("idle");

  const selectedFromUnit = findUnit(units, fromUnit);
  const selectedToUnit = findUnit(units, toUnit);

  const hasResult =
    result !== null &&
    Number.isFinite(result) &&
    formattedResult.length > 0;

  const handleCopyResult = async () => {
    if (!hasResult) {
      return;
    }

    const resultText = `${formattedResult}${
      selectedToUnit?.symbol
        ? ` ${selectedToUnit.symbol}`
        : ""
    }`;

    try {
      await navigator.clipboard.writeText(resultText);
      setCopyStatus("copied");

      window.setTimeout(() => {
        setCopyStatus("idle");
      }, 1800);
    } catch (copyError) {
      console.error("Unable to copy conversion result:", copyError);

      setCopyStatus("failed");

      window.setTimeout(() => {
        setCopyStatus("idle");
      }, 1800);
    }
  };

  return (
    <section
      aria-labelledby="unit-conversion-panel-heading"
      className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6"
    >
      <div>
        <p className="text-sm font-semibold text-blue-600">
          {categoryLabel}
        </p>

        <h2
          id="unit-conversion-panel-heading"
          className="mt-1 text-lg font-semibold text-gray-900"
        >
          Convert units
        </h2>

        <p className="mt-1 text-sm leading-6 text-gray-600">
          Enter a value, then choose the source and target units.
          The result will update automatically.
        </p>
      </div>

      <div className="mt-6 grid items-end gap-4 lg:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)]">
        <div className="rounded-2xl border border-gray-200 bg-gray-50 p-4">
          <label
            htmlFor="unit-converter-input"
            className="text-sm font-semibold text-gray-900"
          >
            From
          </label>

          <div className="mt-3 grid gap-3 sm:grid-cols-[minmax(0,1fr)_minmax(180px,0.65fr)] lg:grid-cols-1 xl:grid-cols-[minmax(0,1fr)_minmax(180px,0.7fr)]">
            <input
              id="unit-converter-input"
              type="number"
              inputMode="decimal"
              value={inputValue}
              onChange={(event) =>
                onInputValueChange(event.target.value)
              }
              disabled={disabled}
              placeholder="Enter a value"
              step="any"
              className="min-h-12 min-w-0 rounded-xl border border-gray-300 bg-white px-4 py-3 text-base font-semibold text-gray-900 outline-none transition placeholder:font-normal placeholder:text-gray-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:cursor-not-allowed disabled:bg-gray-100"
            />

            <select
              value={fromUnit}
              onChange={(event) =>
                onFromUnitChange(event.target.value)
              }
              disabled={disabled}
              aria-label="Source unit"
              className="min-h-12 min-w-0 rounded-xl border border-gray-300 bg-white px-3 py-3 text-sm font-medium text-gray-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:cursor-not-allowed disabled:bg-gray-100"
            >
              {units.map((unit) => (
                <option key={unit.value} value={unit.value}>
                  {unit.label}
                  {unit.symbol ? ` (${unit.symbol})` : ""}
                </option>
              ))}
            </select>
          </div>

          {selectedFromUnit && (
            <p className="mt-3 text-xs text-gray-500">
              Source unit: {selectedFromUnit.label}
            </p>
          )}
        </div>

        <div className="flex justify-center lg:pb-7">
          <button
            type="button"
            onClick={onSwapUnits}
            disabled={disabled || units.length < 2}
            aria-label="Swap source and target units"
            title="Swap units"
            className="inline-flex h-12 w-12 items-center justify-center rounded-full border border-gray-300 bg-white text-xl text-gray-700 shadow-sm transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden="true"
              className="h-5 w-5 rotate-90 lg:rotate-0"
            >
              <path
                d="M7 7H19M19 7L16 4M19 7L16 10"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />

              <path
                d="M17 17H5M5 17L8 14M5 17L8 20"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
        </div>

        <div className="rounded-2xl border border-blue-200 bg-blue-50 p-4">
          <label
            htmlFor="unit-converter-target"
            className="text-sm font-semibold text-blue-950"
          >
            To
          </label>

          <div className="mt-3 grid gap-3 sm:grid-cols-[minmax(0,1fr)_minmax(180px,0.65fr)] lg:grid-cols-1 xl:grid-cols-[minmax(0,1fr)_minmax(180px,0.7fr)]">
            <div
              aria-live="polite"
              aria-atomic="true"
              className="flex min-h-12 min-w-0 items-center rounded-xl border border-blue-200 bg-white px-4 py-3"
            >
              {error ? (
                <span className="text-sm font-medium text-red-600">
                  Invalid value
                </span>
              ) : hasResult ? (
                <span className="min-w-0 break-all text-base font-bold text-blue-950">
                  {formattedResult}
                </span>
              ) : (
                <span className="text-sm font-normal text-gray-400">
                  Result
                </span>
              )}
            </div>

            <select
              id="unit-converter-target"
              value={toUnit}
              onChange={(event) =>
                onToUnitChange(event.target.value)
              }
              disabled={disabled}
              aria-label="Target unit"
              className="min-h-12 min-w-0 rounded-xl border border-blue-200 bg-white px-3 py-3 text-sm font-medium text-gray-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:cursor-not-allowed disabled:bg-gray-100"
            >
              {units.map((unit) => (
                <option key={unit.value} value={unit.value}>
                  {unit.label}
                  {unit.symbol ? ` (${unit.symbol})` : ""}
                </option>
              ))}
            </select>
          </div>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-blue-800">
              {selectedToUnit
                ? `Target unit: ${selectedToUnit.label}`
                : "Select a target unit"}
            </p>

            <button
              type="button"
              onClick={handleCopyResult}
              disabled={disabled || !hasResult}
              className="inline-flex min-h-8 items-center justify-center rounded-lg border border-blue-200 bg-white px-3 py-1.5 text-xs font-semibold text-blue-700 transition hover:bg-blue-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {copyStatus === "copied"
                ? "Copied!"
                : copyStatus === "failed"
                  ? "Copy failed"
                  : "Copy result"}
            </button>
          </div>
        </div>
      </div>

      {error && (
        <p
          role="alert"
          className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {error}
        </p>
      )}

      {hasResult && selectedFromUnit && selectedToUnit && (
        <div className="mt-5 rounded-xl border border-green-200 bg-green-50 px-4 py-3">
          <p className="break-words text-sm leading-6 text-green-900">
            <span className="font-semibold">
              {inputValue} {selectedFromUnit.symbol}
            </span>{" "}
            equals{" "}
            <span className="font-semibold">
              {formattedResult} {selectedToUnit.symbol}
            </span>
          </p>
        </div>
      )}

      <div className="mt-5 rounded-xl border border-gray-200 bg-gray-50 px-4 py-3">
        <p className="text-sm leading-6 text-gray-600">
          Results may be rounded for readability. The conversion engine
          will retain greater internal precision.
        </p>
      </div>
    </section>
  );
}