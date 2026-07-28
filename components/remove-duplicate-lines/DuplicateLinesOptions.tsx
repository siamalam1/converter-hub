"use client";

import {
  DEFAULT_DUPLICATE_LINES_OPTIONS,
  DUPLICATE_LINES_KEEP_OPTIONS,
  DUPLICATE_LINES_OPTION_DESCRIPTIONS,
  DUPLICATE_LINES_SORT_OPTIONS,
} from "@/lib/text/remove-duplicate-lines-constants";

import type {
  DuplicateLinesKeepMode,
  DuplicateLinesOptions,
  DuplicateLinesSortMode,
} from "@/lib/text/remove-duplicate-lines-types";

type DuplicateLinesOptionsProps = {
  options: DuplicateLinesOptions;

  onOptionsChange: (
    options: DuplicateLinesOptions,
  ) => void;

  disabled?: boolean;
};

type BooleanOptionKey =
  | "caseSensitive"
  | "trimLines"
  | "ignoreRepeatedWhitespace"
  | "removeEmptyLines";

type BooleanOptionDefinition = {
  key: BooleanOptionKey;
  label: string;
  description: string;
  icon: string;
};

const BOOLEAN_OPTIONS: BooleanOptionDefinition[] =
  [
    {
      key: "caseSensitive",
      label:
        "Case-sensitive comparison",
      description:
        DUPLICATE_LINES_OPTION_DESCRIPTIONS.caseSensitive,
      icon: "🔠",
    },
    {
      key: "trimLines",
      label:
        "Trim surrounding whitespace",
      description:
        DUPLICATE_LINES_OPTION_DESCRIPTIONS.trimLines,
      icon: "✂️",
    },
    {
      key: "ignoreRepeatedWhitespace",
      label:
        "Ignore repeated whitespace",
      description:
        DUPLICATE_LINES_OPTION_DESCRIPTIONS.ignoreRepeatedWhitespace,
      icon: "↔️",
    },
    {
      key: "removeEmptyLines",
      label:
        "Remove empty lines",
      description:
        DUPLICATE_LINES_OPTION_DESCRIPTIONS.removeEmptyLines,
      icon: "🧹",
    },
  ];

function areOptionsEqual(
  firstOptions: DuplicateLinesOptions,
  secondOptions: DuplicateLinesOptions,
): boolean {
  return (
    firstOptions.caseSensitive ===
      secondOptions.caseSensitive &&
    firstOptions.trimLines ===
      secondOptions.trimLines &&
    firstOptions.ignoreRepeatedWhitespace ===
      secondOptions.ignoreRepeatedWhitespace &&
    firstOptions.removeEmptyLines ===
      secondOptions.removeEmptyLines &&
    firstOptions.keepOccurrence ===
      secondOptions.keepOccurrence &&
    firstOptions.sortMode ===
      secondOptions.sortMode
  );
}

export default function DuplicateLinesOptions({
  options,
  onOptionsChange,
  disabled = false,
}: DuplicateLinesOptionsProps) {
  const hasCustomOptions =
    !areOptionsEqual(
      options,
      DEFAULT_DUPLICATE_LINES_OPTIONS,
    );

  const updateBooleanOption = (
    key: BooleanOptionKey,
    checked: boolean,
  ) => {
    onOptionsChange({
      ...options,
      [key]: checked,
    });
  };

  const updateKeepOccurrence = (
    keepOccurrence: DuplicateLinesKeepMode,
  ) => {
    onOptionsChange({
      ...options,
      keepOccurrence,
    });
  };

  const updateSortMode = (
    sortMode: DuplicateLinesSortMode,
  ) => {
    onOptionsChange({
      ...options,
      sortMode,
    });
  };

  const handleResetOptions = () => {
    if (
      disabled ||
      !hasCustomOptions
    ) {
      return;
    }

    onOptionsChange({
      ...DEFAULT_DUPLICATE_LINES_OPTIONS,
    });
  };

  return (
    <section
      aria-labelledby="duplicate-lines-options-heading"
      className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-blue-600">
            Processing settings
          </p>

          <h2
            id="duplicate-lines-options-heading"
            className="mt-1 text-lg font-semibold text-gray-950"
          >
            Duplicate comparison options
          </h2>

          <p className="mt-1 max-w-3xl text-sm leading-6 text-gray-600">
            Control how lines are compared,
            which occurrence is preserved,
            and how the final unique lines
            are ordered.
          </p>
        </div>

        <button
          type="button"
          onClick={
            handleResetOptions
          }
          disabled={
            disabled ||
            !hasCustomOptions
          }
          className="inline-flex min-h-10 shrink-0 items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2 text-sm font-semibold text-gray-700 transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <span aria-hidden="true">
            ↺
          </span>

          Reset defaults
        </button>
      </div>

      <fieldset
        disabled={disabled}
        className="mt-6"
      >
        <legend className="sr-only">
          Boolean duplicate comparison
          options
        </legend>

        <div className="grid gap-4 sm:grid-cols-2">
          {BOOLEAN_OPTIONS.map(
            (option) => {
              const isChecked =
                options[option.key];

              return (
                <label
                  key={option.key}
                  className={`flex cursor-pointer items-start gap-4 rounded-2xl border p-4 transition ${
                    disabled
                      ? "cursor-not-allowed opacity-60"
                      : isChecked
                        ? "border-blue-300 bg-blue-50"
                        : "border-gray-200 bg-gray-50 hover:border-blue-200 hover:bg-blue-50/50"
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={
                      isChecked
                    }
                    onChange={(event) =>
                      updateBooleanOption(
                        option.key,
                        event.target
                          .checked,
                      )
                    }
                    className="peer sr-only"
                  />

                  <span
                    aria-hidden="true"
                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-xl shadow-sm ${
                      isChecked
                        ? "bg-white"
                        : "bg-white"
                    }`}
                  >
                    {option.icon}
                  </span>

                  <span className="min-w-0 flex-1">
                    <span className="flex items-start justify-between gap-3">
                      <span className="text-sm font-semibold text-gray-950">
                        {option.label}
                      </span>

                      <span
                        aria-hidden="true"
                        className={`relative h-6 w-11 shrink-0 rounded-full transition ${
                          isChecked
                            ? "bg-blue-600"
                            : "bg-gray-300"
                        }`}
                      >
                        <span
                          className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow-sm transition-transform ${
                            isChecked
                              ? "translate-x-5"
                              : "translate-x-0.5"
                          }`}
                        />
                      </span>
                    </span>

                    <span className="mt-2 block text-xs leading-5 text-gray-600">
                      {
                        option.description
                      }
                    </span>
                  </span>
                </label>
              );
            },
          )}
        </div>
      </fieldset>

      <div className="mt-6 grid gap-5 lg:grid-cols-2">
        <fieldset
          disabled={disabled}
          className="rounded-2xl border border-gray-200 bg-gray-50 p-5"
        >
          <legend className="text-sm font-semibold text-gray-950">
            Which occurrence should be
            kept?
          </legend>

          <p className="mt-1 text-xs leading-5 text-gray-600">
            Matching lines are grouped
            before one occurrence is
            preserved.
          </p>

          <div className="mt-4 space-y-3">
            {DUPLICATE_LINES_KEEP_OPTIONS.map(
              (keepOption) => {
                const isSelected =
                  options.keepOccurrence ===
                  keepOption.value;

                return (
                  <label
                    key={
                      keepOption.value
                    }
                    className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition ${
                      disabled
                        ? "cursor-not-allowed opacity-60"
                        : isSelected
                          ? "border-blue-300 bg-blue-50"
                          : "border-gray-200 bg-white hover:border-blue-200"
                    }`}
                  >
                    <input
                      type="radio"
                      name="duplicate-lines-keep-occurrence"
                      value={
                        keepOption.value
                      }
                      checked={
                        isSelected
                      }
                      onChange={() =>
                        updateKeepOccurrence(
                          keepOption.value,
                        )
                      }
                      className="mt-1 h-4 w-4 border-gray-300 text-blue-600 focus:ring-blue-500"
                    />

                    <span>
                      <span className="block text-sm font-semibold text-gray-950">
                        {
                          keepOption.label
                        }
                      </span>

                      <span className="mt-1 block text-xs leading-5 text-gray-600">
                        {
                          keepOption.description
                        }
                      </span>
                    </span>
                  </label>
                );
              },
            )}
          </div>
        </fieldset>

        <div className="rounded-2xl border border-gray-200 bg-gray-50 p-5">
          <label
            htmlFor="duplicate-lines-sort-mode"
            className="text-sm font-semibold text-gray-950"
          >
            Sort final result
          </label>

          <p className="mt-1 text-xs leading-5 text-gray-600">
            Sorting runs after duplicate
            occurrences have been removed.
          </p>

          <select
            id="duplicate-lines-sort-mode"
            value={
              options.sortMode
            }
            disabled={disabled}
            onChange={(event) =>
              updateSortMode(
                event.target
                  .value as DuplicateLinesSortMode,
              )
            }
            className="mt-4 min-h-11 w-full rounded-xl border border-gray-300 bg-white px-3 py-2 text-sm font-semibold text-gray-900 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100 disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-500"
          >
            {DUPLICATE_LINES_SORT_OPTIONS.map(
              (sortOption) => (
                <option
                  key={
                    sortOption.value
                  }
                  value={
                    sortOption.value
                  }
                >
                  {
                    sortOption.label
                  }
                </option>
              ),
            )}
          </select>

          <div className="mt-4 rounded-xl border border-gray-200 bg-white px-4 py-3">
            <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
              Selected behavior
            </p>

            <p className="mt-2 text-sm font-semibold text-gray-950">
              {
                DUPLICATE_LINES_SORT_OPTIONS.find(
                  (sortOption) =>
                    sortOption.value ===
                    options.sortMode,
                )?.label ??
                "Original order"
              }
            </p>

            <p className="mt-1 text-xs leading-5 text-gray-600">
              {
                DUPLICATE_LINES_SORT_OPTIONS.find(
                  (sortOption) =>
                    sortOption.value ===
                    options.sortMode,
                )?.description ??
                "Keep unique lines in their original document order."
              }
            </p>
          </div>
        </div>
      </div>

      <div className="mt-6 grid gap-4 md:grid-cols-3">
        <article className="rounded-xl border border-gray-200 bg-gray-50 p-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
            Letter case
          </p>

          <p className="mt-2 text-sm font-semibold text-gray-950">
            {options.caseSensitive
              ? "Uppercase and lowercase are different"
              : "Uppercase and lowercase are equal"}
          </p>
        </article>

        <article className="rounded-xl border border-gray-200 bg-gray-50 p-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
            Preserved occurrence
          </p>

          <p className="mt-2 text-sm font-semibold text-gray-950">
            {options.keepOccurrence ===
            "first"
              ? "First matching line"
              : "Last matching line"}
          </p>
        </article>

        <article className="rounded-xl border border-gray-200 bg-gray-50 p-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
            Empty lines
          </p>

          <p className="mt-2 text-sm font-semibold text-gray-950">
            {options.removeEmptyLines
              ? "Removed from result"
              : "One unique empty line preserved"}
          </p>
        </article>
      </div>

      <div className="mt-5 rounded-xl border border-amber-100 bg-amber-50 px-4 py-4">
        <div className="flex items-start gap-3">
          <span
            aria-hidden="true"
            className="mt-0.5 text-lg"
          >
            ℹ️
          </span>

          <div>
            <p className="text-sm font-semibold text-amber-950">
              Whitespace settings affect
              output text
            </p>

            <p className="mt-1 text-sm leading-6 text-amber-900">
              Enabling trim or repeated
              whitespace normalisation
              changes both the comparison
              value and the line preserved
              in the final result.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}