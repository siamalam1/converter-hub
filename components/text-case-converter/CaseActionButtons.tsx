"use client";

import {
  TEXT_CASE_ACTION_GROUPS,
  TEXT_CASE_OPTION_MAP,
} from "@/lib/text/text-case-constants";

import type {
  TextCaseType,
} from "@/lib/text/text-case-types";

type CaseActionButtonsProps = {
  selectedCase: TextCaseType;
  onCaseSelect: (
    caseType: TextCaseType,
  ) => void;
  onConvert: () => void;
  disabled?: boolean;
  hasInput?: boolean;
};

export default function CaseActionButtons({
  selectedCase,
  onCaseSelect,
  onConvert,
  disabled = false,
  hasInput = false,
}: CaseActionButtonsProps) {
  const selectedOption =
    TEXT_CASE_OPTION_MAP.get(
      selectedCase,
    );

  const isConvertDisabled =
    disabled || !hasInput;

  return (
    <section
      aria-labelledby="text-case-actions-heading"
      className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6"
    >
      <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
        <div className="max-w-2xl">
          <h2
            id="text-case-actions-heading"
            className="text-lg font-semibold text-gray-950"
          >
            Choose a text format
          </h2>

          <p className="mt-1 text-sm leading-6 text-gray-600">
            Select the format you want
            to apply, then convert the
            input text.
          </p>
        </div>

        <div className="rounded-xl border border-blue-100 bg-blue-50 px-4 py-3 lg:max-w-xs">
          <p className="text-xs font-semibold uppercase tracking-wide text-blue-700">
            Selected format
          </p>

          <p className="mt-1 break-words text-sm font-semibold text-blue-950">
            {selectedOption?.label ??
              "Unknown format"}
          </p>

          {selectedOption && (
            <p className="mt-1 break-words font-mono text-xs text-blue-800">
              {selectedOption.example}
            </p>
          )}
        </div>
      </div>

      <div className="mt-7 space-y-7">
        {TEXT_CASE_ACTION_GROUPS.map(
          (group) => (
            <fieldset
              key={group.category}
              disabled={disabled}
              className="min-w-0"
            >
              <legend className="text-sm font-semibold text-gray-950">
                {group.label}
              </legend>

              <p className="mt-1 text-sm leading-6 text-gray-600">
                {group.description}
              </p>

              <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                {group.options.map(
                  (option) => {
                    const isSelected =
                      selectedCase ===
                      option.type;

                    return (
                      <button
                        key={option.type}
                        type="button"
                        onClick={() =>
                          onCaseSelect(
                            option.type,
                          )
                        }
                        disabled={disabled}
                        aria-pressed={
                          isSelected
                        }
                        className={`group min-h-28 rounded-2xl border p-4 text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60 ${
                          isSelected
                            ? "border-blue-500 bg-blue-50 shadow-sm"
                            : "border-gray-200 bg-gray-50 hover:border-blue-300 hover:bg-blue-50/60"
                        }`}
                      >
                        <span className="flex items-start justify-between gap-3">
                          <span
                            className={`break-words text-sm font-semibold ${
                              isSelected
                                ? "text-blue-950"
                                : "text-gray-950 group-hover:text-blue-900"
                            }`}
                          >
                            {
                              option.shortLabel
                            }
                          </span>

                          <span
                            aria-hidden="true"
                            className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                              isSelected
                                ? "border-blue-600 bg-blue-600 text-white"
                                : "border-gray-300 bg-white text-transparent"
                            }`}
                          >
                            <svg
                              viewBox="0 0 20 20"
                              fill="none"
                              className="h-3.5 w-3.5"
                            >
                              <path
                                d="M5 10.5L8.3 14L15 6.5"
                                stroke="currentColor"
                                strokeWidth="2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                              />
                            </svg>
                          </span>
                        </span>

                        <span className="mt-2 block text-xs leading-5 text-gray-600">
                          {
                            option.description
                          }
                        </span>

                        <span
                          className={`mt-3 block break-all rounded-lg border px-2.5 py-2 font-mono text-xs ${
                            isSelected
                              ? "border-blue-200 bg-white text-blue-800"
                              : "border-gray-200 bg-white text-gray-600"
                          }`}
                        >
                          {option.example}
                        </span>
                      </button>
                    );
                  },
                )}
              </div>
            </fieldset>
          ),
        )}
      </div>

      <div className="mt-8 border-t border-gray-200 pt-6">
        {!hasInput && (
          <p
            id="text-case-convert-help"
            className="mb-3 text-sm text-amber-700"
          >
            Enter or paste some text to
            enable conversion.
          </p>
        )}

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-semibold text-gray-900">
              Ready to convert
            </p>

            <p className="mt-1 text-sm leading-6 text-gray-600">
              The selected format will
              be applied to the complete
              input text.
            </p>
          </div>

          <button
            type="button"
            onClick={onConvert}
            disabled={
              isConvertDisabled
            }
            aria-describedby={
              !hasInput
                ? "text-case-convert-help"
                : undefined
            }
            className="inline-flex min-h-12 w-full shrink-0 items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:bg-gray-300 disabled:text-gray-600 sm:w-auto"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden="true"
              className="h-5 w-5"
            >
              <path
                d="M4 6H20"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
              />

              <path
                d="M8 6V18"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
              />

              <path
                d="M5.5 18H10.5"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
              />

              <path
                d="M15 10L19 14L15 18"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>

            Convert to{" "}
            {selectedOption?.label ??
              "selected case"}
          </button>
        </div>
      </div>
    </section>
  );
}