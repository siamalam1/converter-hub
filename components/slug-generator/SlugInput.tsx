"use client";

import {
  SLUG_INPUT_MAX_LENGTH,
  SLUG_SAMPLE_INPUTS,
} from "@/lib/seo/slug-generator-constants";

type SlugInputProps = {
  value: string;
  onChange: (
    value: string,
  ) => void;
  onClear: () => void;
  disabled?: boolean;
};

export default function SlugInput({
  value,
  onChange,
  onClear,
  disabled = false,
}: SlugInputProps) {
  const hasInput =
    value.length > 0;

  return (
    <section
      aria-labelledby="slug-input-heading"
      className="rounded-3xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-blue-700">
            Source text
          </p>

          <h2
            id="slug-input-heading"
            className="mt-1 text-lg font-semibold text-gray-950"
          >
            Enter a title or phrase
          </h2>

          <p className="mt-1 max-w-2xl text-sm leading-6 text-gray-600">
            Add the page title, article heading,
            product name or other text you want to
            convert into a clean slug.
          </p>
        </div>

        <button
          type="button"
          onClick={onClear}
          disabled={
            disabled ||
            !hasInput
          }
          className="inline-flex min-h-10 shrink-0 items-center justify-center rounded-xl border border-gray-300 bg-white px-4 py-2 text-sm font-semibold text-gray-700 transition hover:border-red-300 hover:bg-red-50 hover:text-red-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
        >
          Clear text
        </button>
      </div>

      <div className="mt-6">
        <label
          htmlFor="slug-source-text"
          className="block text-sm font-semibold text-gray-900"
        >
          Input text
          <span
            aria-hidden="true"
            className="ml-1 text-red-600"
          >
            *
          </span>
        </label>

        <textarea
          id="slug-source-text"
          value={value}
          onChange={(event) => {
            onChange(
              event.target.value,
            );
          }}
          disabled={disabled}
          maxLength={
            SLUG_INPUT_MAX_LENGTH
          }
          rows={7}
          placeholder="Example: How to Create SEO Friendly URLs"
          spellCheck
          className="mt-2 w-full resize-y rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm leading-7 text-gray-950 outline-none transition placeholder:text-gray-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-500"
        />

        <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-gray-500">
          <span>
            Whitespace and repeated separators will
            be normalized automatically.
          </span>

          <span
            className={
              value.length >=
              SLUG_INPUT_MAX_LENGTH
                ? "font-semibold text-red-700"
                : ""
            }
          >
            {value.length.toLocaleString()}
            {" / "}
            {SLUG_INPUT_MAX_LENGTH.toLocaleString()}
            {" characters"}
          </span>
        </div>
      </div>

      <div className="mt-6">
        <p className="text-sm font-semibold text-gray-900">
          Try an example
        </p>

        <div className="mt-3 flex flex-wrap gap-2">
          {SLUG_SAMPLE_INPUTS.map(
            (sampleInput) => (
              <button
                key={sampleInput}
                type="button"
                onClick={() => {
                  onChange(
                    sampleInput,
                  );
                }}
                disabled={disabled}
                className="rounded-full border border-gray-200 bg-gray-50 px-3 py-2 text-left text-xs font-medium text-gray-700 transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {sampleInput}
              </button>
            ),
          )}
        </div>
      </div>
    </section>
  );
}