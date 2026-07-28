"use client";

import {
  SLUG_MAXIMUM_LENGTH,
  SLUG_MINIMUM_LENGTH,
  SLUG_SEPARATOR_OPTIONS,
} from "@/lib/seo/slug-generator-constants";

import type {
  SlugOptions as SlugOptionsData,
  SlugSeparator,
} from "@/lib/seo/slug-generator-types";

type SlugOptionsProps = {
  options: SlugOptionsData;
  onOptionsChange: (
    value: SlugOptionsData,
  ) => void;
  onReset: () => void;
  disabled?: boolean;
};

type ToggleOptionProps = {
  id: string;
  label: string;
  description: string;
  checked: boolean;
  onChange: (
    checked: boolean,
  ) => void;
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
    <label
      htmlFor={id}
      className="flex cursor-pointer items-start gap-3 rounded-2xl border border-gray-200 bg-gray-50 p-4 transition hover:border-blue-200 hover:bg-blue-50/50"
    >
      <input
        id={id}
        type="checkbox"
        checked={checked}
        onChange={(event) => {
          onChange(
            event.target.checked,
          );
        }}
        disabled={disabled}
        className="mt-1 h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500 disabled:cursor-not-allowed"
      />

      <span>
        <span className="block text-sm font-semibold text-gray-950">
          {label}
        </span>

        <span className="mt-1 block text-xs leading-5 text-gray-600">
          {description}
        </span>
      </span>
    </label>
  );
}

export default function SlugOptions({
  options,
  onOptionsChange,
  onReset,
  disabled = false,
}: SlugOptionsProps) {
  const updateOption = <
    TField extends keyof SlugOptionsData,
  >(
    field: TField,
    value: SlugOptionsData[TField],
  ) => {
    onOptionsChange({
      ...options,
      [field]: value,
    });
  };

  return (
    <section
      aria-labelledby="slug-options-heading"
      className="rounded-3xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-blue-700">
            Formatting rules
          </p>

          <h2
            id="slug-options-heading"
            className="mt-1 text-lg font-semibold text-gray-950"
          >
            Slug options
          </h2>

          <p className="mt-1 max-w-2xl text-sm leading-6 text-gray-600">
            Control separators, casing, characters,
            stop words and output length.
          </p>
        </div>

        <button
          type="button"
          onClick={onReset}
          disabled={disabled}
          className="inline-flex min-h-10 shrink-0 items-center justify-center rounded-xl border border-gray-300 bg-white px-4 py-2 text-sm font-semibold text-gray-700 transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
        >
          Reset options
        </button>
      </div>

      <div className="mt-6">
        <label
          htmlFor="slug-separator"
          className="block text-sm font-semibold text-gray-900"
        >
          Word separator
        </label>

        <select
          id="slug-separator"
          value={options.separator}
          onChange={(event) => {
            updateOption(
              "separator",
              event.target
                .value as SlugSeparator,
            );
          }}
          disabled={disabled}
          className="mt-2 min-h-12 w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm text-gray-950 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-500"
        >
          {SLUG_SEPARATOR_OPTIONS.map(
            (option) => (
              <option
                key={option.value}
                value={option.value}
              >
                {option.label}
              </option>
            ),
          )}
        </select>

        <p className="mt-2 text-xs leading-5 text-gray-500">
          {
            SLUG_SEPARATOR_OPTIONS.find(
              (option) =>
                option.value ===
                options.separator,
            )?.description
          }
        </p>
      </div>

      <div className="mt-6 grid gap-3 md:grid-cols-2">
        <ToggleOption
          id="slug-lowercase"
          label="Convert to lowercase"
          description="Convert uppercase letters to lowercase for consistent URLs."
          checked={
            options.convertToLowercase
          }
          onChange={(checked) => {
            updateOption(
              "convertToLowercase",
              checked,
            );
          }}
          disabled={disabled}
        />

        <ToggleOption
          id="slug-remove-accents"
          label="Remove accents"
          description="Convert accented Latin characters such as é, ñ and ü to their basic forms."
          checked={
            options.removeAccents
          }
          onChange={(checked) => {
            updateOption(
              "removeAccents",
              checked,
            );
          }}
          disabled={disabled}
        />

        <ToggleOption
          id="slug-remove-special"
          label="Remove special characters"
          description="Remove symbols and punctuation that are unsuitable for clean URL slugs."
          checked={
            options.removeSpecialCharacters
          }
          onChange={(checked) => {
            updateOption(
              "removeSpecialCharacters",
              checked,
            );
          }}
          disabled={disabled}
        />

        <ToggleOption
          id="slug-preserve-numbers"
          label="Preserve numbers"
          description="Keep numeric values such as years, versions and list numbers."
          checked={
            options.preserveNumbers
          }
          onChange={(checked) => {
            updateOption(
              "preserveNumbers",
              checked,
            );
          }}
          disabled={disabled}
        />

        <ToggleOption
          id="slug-remove-stop-words"
          label="Remove common stop words"
          description="Remove common English words such as the, and, of, to and in."
          checked={
            options.removeStopWords
          }
          onChange={(checked) => {
            updateOption(
              "removeStopWords",
              checked,
            );
          }}
          disabled={disabled}
        />

        <ToggleOption
          id="slug-word-boundary"
          label="Truncate at word boundary"
          description="Avoid cutting the final word when applying the maximum length."
          checked={
            options.truncateAtWordBoundary
          }
          onChange={(checked) => {
            updateOption(
              "truncateAtWordBoundary",
              checked,
            );
          }}
          disabled={disabled}
        />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <div>
          <label
            htmlFor="slug-custom-stop-words"
            className="block text-sm font-semibold text-gray-900"
          >
            Custom stop words
          </label>

          <textarea
            id="slug-custom-stop-words"
            value={
              options.customStopWords
            }
            onChange={(event) => {
              updateOption(
                "customStopWords",
                event.target.value,
              );
            }}
            disabled={disabled}
            rows={4}
            placeholder="example, free, online"
            className="mt-2 w-full resize-y rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm leading-6 text-gray-950 outline-none transition placeholder:text-gray-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-500"
          />

          <p className="mt-2 text-xs leading-5 text-gray-500">
            Separate custom words using spaces,
            commas, semicolons or new lines.
          </p>
        </div>

        <div>
          <label
            htmlFor="slug-maximum-length"
            className="block text-sm font-semibold text-gray-900"
          >
            Maximum slug length
          </label>

          <input
            id="slug-maximum-length"
            type="number"
            min={
              SLUG_MINIMUM_LENGTH
            }
            max={
              SLUG_MAXIMUM_LENGTH
            }
            step="1"
            value={
              options.maximumLength
            }
            onChange={(event) => {
              updateOption(
                "maximumLength",
                Number(
                  event.target.value,
                ),
              );
            }}
            disabled={disabled}
            inputMode="numeric"
            className="mt-2 min-h-12 w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm text-gray-950 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-500"
          />

          <p className="mt-2 text-xs leading-5 text-gray-500">
            Enter a value from{" "}
            {SLUG_MINIMUM_LENGTH.toLocaleString()}
            {" to "}
            {SLUG_MAXIMUM_LENGTH.toLocaleString()}
            {" characters."}
          </p>
        </div>
      </div>
    </section>
  );
}