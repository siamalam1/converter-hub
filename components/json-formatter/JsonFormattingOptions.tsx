"use client";

import {
  useId,
  useMemo,
} from "react";

import {
  DEFAULT_JSON_FORMATTING_OPTIONS,
  JSON_FORMATTING_MODE_OPTIONS,
  JSON_INDENTATION_OPTIONS,
} from "@/lib/json/json-formatter-constants";

import type {
  JsonFormattingMode,
  JsonFormattingOptions,
  JsonIndentationMode,
} from "@/lib/json/json-formatter-types";

type JsonFormattingOptionsProps = {
  options: JsonFormattingOptions;

  onOptionsChange: (
    options: JsonFormattingOptions,
  ) => void;

  disabled?: boolean;
};

function areOptionsEqual(
  firstOptions: JsonFormattingOptions,
  secondOptions: JsonFormattingOptions,
): boolean {
  return (
    firstOptions.mode ===
      secondOptions.mode &&
    firstOptions.indentation ===
      secondOptions.indentation &&
    firstOptions.sortKeys ===
      secondOptions.sortKeys
  );
}

function getModeLabel(
  mode: JsonFormattingMode,
): string {
  return (
    JSON_FORMATTING_MODE_OPTIONS.find(
      (option) =>
        option.value === mode,
    )?.label ?? "Pretty format"
  );
}

function getIndentationLabel(
  indentation: JsonIndentationMode,
): string {
  return (
    JSON_INDENTATION_OPTIONS.find(
      (option) =>
        option.value === indentation,
    )?.label ?? "2 spaces"
  );
}

export default function JsonFormattingOptions({
  options,
  onOptionsChange,
  disabled = false,
}: JsonFormattingOptionsProps) {
  const modeGroupId = useId();
  const indentationGroupId =
    useId();
  const sortKeysId = useId();
  const summaryId = useId();

  const isMinified =
    options.mode === "minified";

  const hasCustomOptions =
    useMemo(
      () =>
        !areOptionsEqual(
          options,
          DEFAULT_JSON_FORMATTING_OPTIONS,
        ),
      [options],
    );

  const currentModeLabel =
    getModeLabel(options.mode);

  const currentIndentationLabel =
    getIndentationLabel(
      options.indentation,
    );

  const updateMode = (
    mode: JsonFormattingMode,
  ) => {
    if (disabled) {
      return;
    }

    onOptionsChange({
      ...options,
      mode,
    });
  };

  const updateIndentation = (
    indentation: JsonIndentationMode,
  ) => {
    if (
      disabled ||
      isMinified
    ) {
      return;
    }

    onOptionsChange({
      ...options,
      indentation,
    });
  };

  const updateSortKeys = (
    sortKeys: boolean,
  ) => {
    if (disabled) {
      return;
    }

    onOptionsChange({
      ...options,
      sortKeys,
    });
  };

  const handleReset = () => {
    if (
      disabled ||
      !hasCustomOptions
    ) {
      return;
    }

    onOptionsChange({
      ...DEFAULT_JSON_FORMATTING_OPTIONS,
    });
  };

  return (
    <section
      aria-labelledby="json-formatting-options-heading"
      className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-blue-600">
            Output settings
          </p>

          <h2
            id="json-formatting-options-heading"
            className="mt-1 text-lg font-semibold text-gray-950"
          >
            Formatting options
          </h2>

          <p className="mt-1 max-w-3xl text-sm leading-6 text-gray-600">
            Choose how the validated JSON
            should be formatted and whether
            object keys should be sorted.
          </p>
        </div>

        <button
          type="button"
          onClick={handleReset}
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
        aria-describedby={summaryId}
        className="mt-6"
      >
        <legend
          id={modeGroupId}
          className="text-sm font-semibold text-gray-950"
        >
          Output mode
        </legend>

        <p className="mt-1 text-sm leading-6 text-gray-600">
          Pretty format adds readable
          indentation. Minified format
          removes unnecessary whitespace.
        </p>

        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {JSON_FORMATTING_MODE_OPTIONS.map(
            (modeOption) => {
              const isSelected =
                options.mode ===
                modeOption.value;

              return (
                <label
                  key={
                    modeOption.value
                  }
                  className={`relative flex cursor-pointer gap-4 rounded-2xl border p-4 transition ${
                    disabled
                      ? "cursor-not-allowed opacity-60"
                      : "hover:border-blue-300 hover:bg-blue-50"
                  } ${
                    isSelected
                      ? "border-blue-500 bg-blue-50 ring-2 ring-blue-100"
                      : "border-gray-200 bg-white"
                  }`}
                >
                  <input
                    type="radio"
                    name={modeGroupId}
                    value={
                      modeOption.value
                    }
                    checked={isSelected}
                    onChange={() =>
                      updateMode(
                        modeOption.value,
                      )
                    }
                    disabled={disabled}
                    className="mt-1 h-4 w-4 shrink-0 accent-blue-600"
                  />

                  <span
                    aria-hidden="true"
                    className="text-2xl"
                  >
                    {modeOption.icon}
                  </span>

                  <span className="min-w-0">
                    <span className="block text-sm font-semibold text-gray-950">
                      {modeOption.label}
                    </span>

                    <span className="mt-1 block text-sm leading-6 text-gray-600">
                      {
                        modeOption.description
                      }
                    </span>
                  </span>
                </label>
              );
            },
          )}
        </div>
      </fieldset>

      <fieldset
        disabled={
          disabled ||
          isMinified
        }
        aria-describedby={`${summaryId} ${
          isMinified
            ? `${summaryId}-indentation-note`
            : ""
        }`}
        className="mt-7"
      >
        <legend
          id={indentationGroupId}
          className="text-sm font-semibold text-gray-950"
        >
          Indentation
        </legend>

        <p className="mt-1 text-sm leading-6 text-gray-600">
          Select the indentation used by
          pretty-formatted output.
        </p>

        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          {JSON_INDENTATION_OPTIONS.map(
            (
              indentationOption,
            ) => {
              const isSelected =
                options.indentation ===
                  indentationOption.value &&
                !isMinified;

              return (
                <label
                  key={
                    indentationOption.value
                  }
                  className={`relative flex gap-3 rounded-2xl border p-4 transition ${
                    isMinified ||
                    disabled
                      ? "cursor-not-allowed border-gray-200 bg-gray-50 opacity-60"
                      : "cursor-pointer hover:border-blue-300 hover:bg-blue-50"
                  } ${
                    isSelected
                      ? "border-blue-500 bg-blue-50 ring-2 ring-blue-100"
                      : "border-gray-200 bg-white"
                  }`}
                >
                  <input
                    type="radio"
                    name={
                      indentationGroupId
                    }
                    value={
                      indentationOption.value
                    }
                    checked={
                      isSelected
                    }
                    onChange={() =>
                      updateIndentation(
                        indentationOption.value,
                      )
                    }
                    disabled={
                      disabled ||
                      isMinified
                    }
                    className="mt-1 h-4 w-4 shrink-0 accent-blue-600"
                  />

                  <span className="min-w-0">
                    <span className="flex items-center gap-2">
                      <span className="text-sm font-semibold text-gray-950">
                        {
                          indentationOption.label
                        }
                      </span>

                      <span
                        aria-hidden="true"
                        className="rounded-md bg-gray-100 px-2 py-0.5 font-mono text-xs font-semibold text-gray-600"
                      >
                        {
                          indentationOption.preview
                        }
                      </span>
                    </span>

                    <span className="mt-1 block text-sm leading-6 text-gray-600">
                      {
                        indentationOption.description
                      }
                    </span>
                  </span>
                </label>
              );
            },
          )}
        </div>

        {isMinified && (
          <div
            id={`${summaryId}-indentation-note`}
            role="status"
            className="mt-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3"
          >
            <p className="text-sm font-semibold text-amber-950">
              Indentation is disabled
            </p>

            <p className="mt-1 text-sm leading-6 text-amber-900">
              Minified JSON removes
              indentation and line breaks.
              Your selected indentation will
              remain available when you
              switch back to Pretty format.
            </p>
          </div>
        )}
      </fieldset>

      <div className="mt-7">
        <p className="text-sm font-semibold text-gray-950">
          Object key order
        </p>

        <p className="mt-1 text-sm leading-6 text-gray-600">
          Sort object property names
          alphabetically at every nested
          object level.
        </p>

        <div className="mt-4 rounded-2xl border border-gray-200 bg-gray-50 p-4">
          <div className="flex items-start justify-between gap-4">
            <label
              htmlFor={sortKeysId}
              className={`min-w-0 ${
                disabled
                  ? "cursor-not-allowed opacity-60"
                  : "cursor-pointer"
              }`}
            >
              <span className="block text-sm font-semibold text-gray-950">
                Sort object keys
              </span>

              <span className="mt-1 block text-sm leading-6 text-gray-600">
                Object keys will be sorted
                recursively. Array item order
                will remain unchanged.
              </span>
            </label>

            <button
              id={sortKeysId}
              type="button"
              role="switch"
              aria-checked={
                options.sortKeys
              }
              aria-label="Sort object keys alphabetically"
              onClick={() =>
                updateSortKeys(
                  !options.sortKeys,
                )
              }
              disabled={disabled}
              className={`relative mt-1 inline-flex h-7 w-12 shrink-0 rounded-full transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 ${
                options.sortKeys
                  ? "bg-blue-600"
                  : "bg-gray-300"
              }`}
            >
              <span
                aria-hidden="true"
                className={`pointer-events-none absolute top-1 h-5 w-5 rounded-full bg-white shadow-sm transition-transform ${
                  options.sortKeys
                    ? "translate-x-6"
                    : "translate-x-1"
                }`}
              />
            </button>
          </div>
        </div>
      </div>

      <div
        id={summaryId}
        aria-live="polite"
        className="mt-7 rounded-2xl border border-blue-100 bg-blue-50 p-4"
      >
        <div className="flex items-start gap-3">
          <span
            aria-hidden="true"
            className="mt-0.5 text-xl"
          >
            ⚙️
          </span>

          <div className="min-w-0">
            <p className="text-sm font-semibold text-blue-950">
              Current settings
            </p>

            <dl className="mt-3 grid gap-3 sm:grid-cols-3">
              <div className="rounded-xl border border-blue-100 bg-white/70 px-3 py-3">
                <dt className="text-xs font-semibold uppercase tracking-wide text-blue-700">
                  Mode
                </dt>

                <dd className="mt-1 text-sm font-semibold text-gray-950">
                  {currentModeLabel}
                </dd>
              </div>

              <div className="rounded-xl border border-blue-100 bg-white/70 px-3 py-3">
                <dt className="text-xs font-semibold uppercase tracking-wide text-blue-700">
                  Indentation
                </dt>

                <dd className="mt-1 text-sm font-semibold text-gray-950">
                  {isMinified
                    ? "Not applied"
                    : currentIndentationLabel}
                </dd>
              </div>

              <div className="rounded-xl border border-blue-100 bg-white/70 px-3 py-3">
                <dt className="text-xs font-semibold uppercase tracking-wide text-blue-700">
                  Key sorting
                </dt>

                <dd className="mt-1 text-sm font-semibold text-gray-950">
                  {options.sortKeys
                    ? "Enabled"
                    : "Disabled"}
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </div>

      <div className="mt-5 rounded-xl border border-gray-200 bg-gray-50 px-4 py-4">
        <div className="flex items-start gap-3">
          <span
            aria-hidden="true"
            className="mt-0.5 text-lg"
          >
            💡
          </span>

          <div>
            <p className="text-sm font-semibold text-gray-950">
              Sorting behavior
            </p>

            <p className="mt-1 text-sm leading-6 text-gray-600">
              Enabling key sorting changes
              the order of object
              properties. It does not change
              values or reorder array items.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}