"use client";

import { useId } from "react";

import {
  PASSWORD_MAX_COUNT,
  PASSWORD_MIN_COUNT,
  PASSWORD_OPTION_TOGGLES,
} from "@/lib/text/password-constants";

import type {
  PasswordGeneratorOptions,
} from "@/lib/text/password-types";

type BooleanPasswordOptionKey = keyof Pick<
  PasswordGeneratorOptions,
  | "includeUppercase"
  | "includeLowercase"
  | "includeNumbers"
  | "includeSymbols"
  | "excludeAmbiguous"
  | "allowDuplicateCharacters"
>;

type PasswordOptionsProps = {
  options: PasswordGeneratorOptions;
  count: number;
  onOptionChange: (
    key: BooleanPasswordOptionKey,
    value: boolean,
  ) => void;
  onCountChange: (count: number) => void;
  disabled?: boolean;
};

const CHARACTER_CATEGORY_KEYS: BooleanPasswordOptionKey[] = [
  "includeUppercase",
  "includeLowercase",
  "includeNumbers",
  "includeSymbols",
];

function clampPasswordCount(
  value: number,
): number {
  return Math.min(
    PASSWORD_MAX_COUNT,
    Math.max(
      PASSWORD_MIN_COUNT,
      Math.round(value),
    ),
  );
}

function isCharacterCategory(
  key: BooleanPasswordOptionKey,
): boolean {
  return CHARACTER_CATEGORY_KEYS.includes(
    key,
  );
}

function getEnabledCategoryCount(
  options: PasswordGeneratorOptions,
): number {
  return CHARACTER_CATEGORY_KEYS.filter(
    (key) => options[key],
  ).length;
}

function getOptionValue(
  options: PasswordGeneratorOptions,
  key: BooleanPasswordOptionKey,
): boolean {
  return options[key];
}

export default function PasswordOptions({
  options,
  count,
  onOptionChange,
  onCountChange,
  disabled = false,
}: PasswordOptionsProps) {
  const sectionId = useId();
  const countDescriptionId = useId();

  const enabledCategoryCount =
    getEnabledCategoryCount(options);

  const handleOptionChange = (
    key: BooleanPasswordOptionKey,
    nextValue: boolean,
  ) => {
    const isLastEnabledCategory =
      isCharacterCategory(key) &&
      options[key] &&
      enabledCategoryCount === 1;

    /*
     * At least one primary character category must remain enabled.
     * The checkbox is also disabled in this situation, but this
     * defensive check protects keyboard and programmatic changes.
     */
    if (
      isLastEnabledCategory &&
      !nextValue
    ) {
      return;
    }

    onOptionChange(key, nextValue);
  };

  const handleCountChange = (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const nextValue = Number(
      event.target.value,
    );

    if (!Number.isFinite(nextValue)) {
      return;
    }

    onCountChange(
      clampPasswordCount(nextValue),
    );
  };

  return (
    <section
      aria-labelledby={`${sectionId}-heading`}
      className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6"
    >
      <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
        <div className="max-w-2xl">
          <h2
            id={`${sectionId}-heading`}
            className="text-lg font-semibold text-gray-950"
          >
            Password options
          </h2>

          <p className="mt-1 text-sm leading-6 text-gray-600">
            Select the character types and generation rules that
            should be used for each password.
          </p>
        </div>

        <div className="shrink-0 rounded-xl border border-blue-100 bg-blue-50 px-4 py-3">
          <p className="text-xs font-semibold uppercase tracking-wide text-blue-700">
            Enabled categories
          </p>

          <p
            aria-live="polite"
            className="mt-1 text-lg font-bold text-blue-950"
          >
            {enabledCategoryCount} of 4
          </p>
        </div>
      </div>

      <fieldset
        disabled={disabled}
        className="mt-6"
      >
        <legend className="sr-only">
          Password character and generation options
        </legend>

        <div className="grid gap-3 sm:grid-cols-2">
          {PASSWORD_OPTION_TOGGLES.map(
            (option) => {
              const optionKey =
                option.key as BooleanPasswordOptionKey;

              const checked =
                getOptionValue(
                  options,
                  optionKey,
                );

              const isLastEnabledCategory =
                isCharacterCategory(
                  optionKey,
                ) &&
                checked &&
                enabledCategoryCount === 1;

              const inputId =
                `${sectionId}-${optionKey}`;

              return (
                <label
                  key={optionKey}
                  htmlFor={inputId}
                  className={`relative flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition ${
                    checked
                      ? "border-blue-300 bg-blue-50"
                      : "border-gray-200 bg-gray-50 hover:border-blue-200 hover:bg-blue-50/40"
                  } ${
                    disabled
                      ? "cursor-not-allowed opacity-60"
                      : ""
                  }`}
                >
                  <input
                    id={inputId}
                    type="checkbox"
                    checked={checked}
                    disabled={
                      disabled ||
                      isLastEnabledCategory
                    }
                    onChange={(event) => {
                      handleOptionChange(
                        optionKey,
                        event.target.checked,
                      );
                    }}
                    className="peer sr-only"
                  />

                  <span
                    aria-hidden="true"
                    className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded border text-xs font-bold transition ${
                      checked
                        ? "border-blue-600 bg-blue-600 text-white"
                        : "border-gray-300 bg-white text-transparent"
                    }`}
                  >
                    ✓
                  </span>

                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-semibold text-gray-950">
                      {option.label}
                    </span>

                    <span className="mt-1 block text-sm leading-6 text-gray-600">
                      {option.description}
                    </span>

                    {isLastEnabledCategory && (
                      <span className="mt-2 block text-xs font-medium text-blue-700">
                        At least one character type must remain
                        enabled.
                      </span>
                    )}
                  </span>
                </label>
              );
            },
          )}
        </div>
      </fieldset>

      <div className="mt-6 border-t border-gray-200 pt-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-xl">
            <label
              htmlFor={`${sectionId}-count`}
              className="text-sm font-semibold text-gray-950"
            >
              Number of passwords
            </label>

            <p
              id={countDescriptionId}
              className="mt-1 text-sm leading-6 text-gray-600"
            >
              Generate between{" "}
              {PASSWORD_MIN_COUNT} and{" "}
              {PASSWORD_MAX_COUNT} passwords at the same time.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              aria-label="Decrease password count"
              disabled={
                disabled ||
                count <= PASSWORD_MIN_COUNT
              }
              onClick={() => {
                onCountChange(
                  clampPasswordCount(
                    count - 1,
                  ),
                );
              }}
              className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-gray-300 bg-white text-lg font-semibold text-gray-700 transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
            >
              −
            </button>

            <input
              id={`${sectionId}-count`}
              type="number"
              min={PASSWORD_MIN_COUNT}
              max={PASSWORD_MAX_COUNT}
              step={1}
              inputMode="numeric"
              value={count}
              disabled={disabled}
              aria-describedby={
                countDescriptionId
              }
              onChange={
                handleCountChange
              }
              className="h-11 w-20 rounded-xl border border-gray-300 bg-white px-3 text-center text-base font-semibold text-gray-950 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-200 disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-500"
            />

            <button
              type="button"
              aria-label="Increase password count"
              disabled={
                disabled ||
                count >= PASSWORD_MAX_COUNT
              }
              onClick={() => {
                onCountChange(
                  clampPasswordCount(
                    count + 1,
                  ),
                );
              }}
              className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-gray-300 bg-white text-lg font-semibold text-gray-700 transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
            >
              +
            </button>
          </div>
        </div>
      </div>

      <div className="mt-6 rounded-xl border border-amber-200 bg-amber-50 px-4 py-4">
        <div className="flex items-start gap-3">
          <span
            aria-hidden="true"
            className="mt-0.5 text-lg"
          >
            💡
          </span>

          <div>
            <p className="text-sm font-semibold text-amber-950">
              Generation guidance
            </p>

            <p className="mt-1 text-sm leading-6 text-amber-900">
              Longer passwords with multiple character categories
              generally provide more possible combinations. Some
              websites may restrict accepted symbols or maximum
              password length.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}