"use client";

import {
  useCallback,
  useMemo,
  useState,
} from "react";

import CategorySelector, {
  type UnitCategory,
} from "./CategorySelector";
import ConversionPanel from "./ConversionPanel";

import {
  convertUnit,
  getCategoryLabel,
  getDefaultUnitsForCategory,
  getUnitsForCategory,
} from "@/lib/converter/unit-converter";

const DEFAULT_CATEGORY: UnitCategory = "length";

function getInitialUnitState(category: UnitCategory): {
  fromUnit: string;
  toUnit: string;
} {
  return getDefaultUnitsForCategory(category);
}

export default function UnitConverter() {
  const initialUnits = getInitialUnitState(DEFAULT_CATEGORY);

  const [selectedCategory, setSelectedCategory] =
    useState<UnitCategory>(DEFAULT_CATEGORY);

  const [inputValue, setInputValue] = useState("1");

  const [fromUnit, setFromUnit] = useState(
    initialUnits.fromUnit,
  );

  const [toUnit, setToUnit] = useState(
    initialUnits.toUnit,
  );

  const units = useMemo(
    () => getUnitsForCategory(selectedCategory),
    [selectedCategory],
  );

  const categoryLabel = useMemo(
    () => getCategoryLabel(selectedCategory),
    [selectedCategory],
  );

  const conversionState = useMemo(() => {
    const trimmedValue = inputValue.trim();

    if (!trimmedValue) {
      return {
        result: null,
        formattedResult: "",
        error: "",
      };
    }

    const numericValue = Number(trimmedValue);

    if (!Number.isFinite(numericValue)) {
      return {
        result: null,
        formattedResult: "",
        error: "Please enter a valid numeric value.",
      };
    }

    try {
      const conversionResult = convertUnit(
        numericValue,
        selectedCategory,
        fromUnit,
        toUnit,
      );

      return {
        result: conversionResult.value,
        formattedResult:
          conversionResult.formattedValue,
        error: "",
      };
    } catch (conversionError) {
      console.error(
        "Unit conversion failed:",
        conversionError,
      );

      return {
        result: null,
        formattedResult: "",
        error:
          conversionError instanceof Error
            ? conversionError.message
            : "Unable to convert the entered value.",
      };
    }
  }, [
    inputValue,
    selectedCategory,
    fromUnit,
    toUnit,
  ]);

  const handleCategoryChange = useCallback(
    (nextCategory: UnitCategory) => {
      const defaultUnits =
        getDefaultUnitsForCategory(nextCategory);

      setSelectedCategory(nextCategory);
      setFromUnit(defaultUnits.fromUnit);
      setToUnit(defaultUnits.toUnit);
      setInputValue("1");
    },
    [],
  );

  const handleInputValueChange = useCallback(
    (nextValue: string) => {
      setInputValue(nextValue);
    },
    [],
  );

  const handleFromUnitChange = useCallback(
    (nextUnit: string) => {
      setFromUnit(nextUnit);
    },
    [],
  );

  const handleToUnitChange = useCallback(
    (nextUnit: string) => {
      setToUnit(nextUnit);
    },
    [],
  );

  const handleSwapUnits = useCallback(() => {
    setFromUnit(toUnit);
    setToUnit(fromUnit);

    if (
      conversionState.result !== null &&
      Number.isFinite(conversionState.result)
    ) {
      setInputValue(
        conversionState.result.toPrecision(12).replace(
          /\.?0+$/,
          "",
        ),
      );
    }
  }, [
    fromUnit,
    toUnit,
    conversionState.result,
  ]);

  const handleReset = useCallback(() => {
    const defaultUnits =
      getDefaultUnitsForCategory(selectedCategory);

    setInputValue("1");
    setFromUnit(defaultUnits.fromUnit);
    setToUnit(defaultUnits.toUnit);
  }, [selectedCategory]);

  return (
    <section className="mx-auto max-w-6xl px-6 py-12">
      <div className="space-y-8">
        <CategorySelector
          selectedCategory={selectedCategory}
          onCategoryChange={handleCategoryChange}
        />

        <ConversionPanel
          categoryLabel={categoryLabel}
          units={units}
          inputValue={inputValue}
          fromUnit={fromUnit}
          toUnit={toUnit}
          result={conversionState.result}
          formattedResult={
            conversionState.formattedResult
          }
          error={conversionState.error}
          onInputValueChange={handleInputValueChange}
          onFromUnitChange={handleFromUnitChange}
          onToUnitChange={handleToUnitChange}
          onSwapUnits={handleSwapUnits}
        />

        <div className="flex justify-center">
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex min-h-11 items-center justify-center rounded-xl border border-gray-300 bg-white px-6 py-3 text-sm font-semibold text-gray-700 shadow-sm transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
          >
            Reset current category
          </button>
        </div>

        <section
          aria-labelledby="unit-converter-information-heading"
          className="grid gap-4 md:grid-cols-3"
        >
          <h2
            id="unit-converter-information-heading"
            className="sr-only"
          >
            Unit converter information
          </h2>

          <article className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-xl">
              ⚡
            </div>

            <h3 className="mt-4 text-base font-semibold text-gray-900">
              Instant conversion
            </h3>

            <p className="mt-2 text-sm leading-6 text-gray-600">
              Results update automatically whenever you change the
              value, category, or selected units.
            </p>
          </article>

          <article className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-xl">
              🎯
            </div>

            <h3 className="mt-4 text-base font-semibold text-gray-900">
              Precise calculations
            </h3>

            <p className="mt-2 text-sm leading-6 text-gray-600">
              Conversions retain greater internal precision while
              displaying a readable result.
            </p>
          </article>

          <article className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-xl">
              🔒
            </div>

            <h3 className="mt-4 text-base font-semibold text-gray-900">
              Browser-based
            </h3>

            <p className="mt-2 text-sm leading-6 text-gray-600">
              All unit calculations run locally in your browser without
              uploading input values.
            </p>
          </article>
        </section>

        {selectedCategory === "time" && (
          <aside className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3">
            <p className="text-sm leading-6 text-amber-900">
              Month and year conversions use average Gregorian calendar
              durations. Actual calendar months and years can have
              different numbers of days.
            </p>
          </aside>
        )}

        {selectedCategory === "data-storage" && (
          <aside className="rounded-xl border border-blue-200 bg-blue-50 px-4 py-3">
            <p className="text-sm leading-6 text-blue-900">
              Decimal storage units use powers of 1000, while binary
              units such as KiB, MiB, GiB, and TiB use powers of 1024.
            </p>
          </aside>
        )}
      </div>
    </section>
  );
}