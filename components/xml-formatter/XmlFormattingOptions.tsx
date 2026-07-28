"use client";

import {
  DEFAULT_XML_FORMATTING_OPTIONS,
  XML_FORMATTING_MODE_OPTIONS,
  XML_INDENTATION_OPTIONS,
} from "@/lib/xml/xml-formatter-constants";

import type {
  XmlFormattingMode,
  XmlFormattingOptions,
  XmlIndentationMode,
} from "@/lib/xml/xml-formatter-types";

type XmlFormattingOptionsProps = {
  options: XmlFormattingOptions;

  onOptionsChange: (
    options: XmlFormattingOptions,
  ) => void;

  disabled?: boolean;
};

function areFormattingOptionsEqual(
  firstOptions: XmlFormattingOptions,
  secondOptions: XmlFormattingOptions,
): boolean {
  return (
    firstOptions.mode ===
      secondOptions.mode &&
    firstOptions.indentation ===
      secondOptions.indentation &&
    firstOptions.preserveDeclaration ===
      secondOptions.preserveDeclaration &&
    firstOptions.preserveComments ===
      secondOptions.preserveComments
  );
}

function getIndentationLabel(
  indentation: XmlIndentationMode,
): string {
  return (
    XML_INDENTATION_OPTIONS.find(
      (option) =>
        option.value ===
        indentation,
    )?.label ?? indentation
  );
}

export default function XmlFormattingOptions({
  options,
  onOptionsChange,
  disabled = false,
}: XmlFormattingOptionsProps) {
  const isDefault =
    areFormattingOptionsEqual(
      options,
      DEFAULT_XML_FORMATTING_OPTIONS,
    );

  const updateMode = (
    mode: XmlFormattingMode,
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
    indentation: XmlIndentationMode,
  ) => {
    if (disabled) {
      return;
    }

    onOptionsChange({
      ...options,
      indentation,
    });
  };

  const updatePreserveDeclaration =
    (
      preserveDeclaration: boolean,
    ) => {
      if (disabled) {
        return;
      }

      onOptionsChange({
        ...options,
        preserveDeclaration,
      });
    };

  const updatePreserveComments = (
    preserveComments: boolean,
  ) => {
    if (disabled) {
      return;
    }

    onOptionsChange({
      ...options,
      preserveComments,
    });
  };

  const handleResetDefaults =
    () => {
      if (
        disabled ||
        isDefault
      ) {
        return;
      }

      onOptionsChange({
        ...DEFAULT_XML_FORMATTING_OPTIONS,
      });
    };

  return (
    <section
      aria-labelledby="xml-formatting-options-heading"
      className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6"
    >
      <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-blue-600">
            Formatting options
          </p>

          <h2
            id="xml-formatting-options-heading"
            className="mt-1 text-lg font-semibold text-gray-950"
          >
            Choose the XML output style
          </h2>

          <p className="mt-1 max-w-3xl text-sm leading-6 text-gray-600">
            Select pretty or minified
            output, choose indentation and
            control whether the XML
            declaration and comments should
            be preserved.
          </p>
        </div>

        <button
          type="button"
          onClick={
            handleResetDefaults
          }
          disabled={
            disabled ||
            isDefault
          }
          className="inline-flex min-h-10 shrink-0 items-center justify-center gap-2 rounded-xl border border-gray-300 bg-white px-4 py-2 text-sm font-semibold text-gray-800 transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <span aria-hidden="true">
            ↺
          </span>

          Reset defaults
        </button>
      </div>

      <fieldset className="mt-6">
        <legend className="text-sm font-semibold text-gray-950">
          Output mode
        </legend>

        <p className="mt-1 text-sm leading-6 text-gray-600">
          Pretty mode adds indentation and
          line breaks. Minified mode removes
          unnecessary formatting
          whitespace.
        </p>

        <div className="mt-4 grid gap-3 md:grid-cols-2">
          {XML_FORMATTING_MODE_OPTIONS.map(
            (modeOption) => {
              const isSelected =
                options.mode ===
                modeOption.value;

              return (
                <label
                  key={
                    modeOption.value
                  }
                  className={`flex cursor-pointer items-start gap-4 rounded-2xl border p-4 transition ${
                    isSelected
                      ? "border-blue-500 bg-blue-50 ring-2 ring-blue-100"
                      : "border-gray-200 bg-white hover:border-blue-300 hover:bg-blue-50"
                  } ${
                    disabled
                      ? "cursor-not-allowed opacity-60"
                      : ""
                  }`}
                >
                  <input
                    type="radio"
                    name="xml-formatting-mode"
                    value={
                      modeOption.value
                    }
                    checked={
                      isSelected
                    }
                    onChange={() =>
                      updateMode(
                        modeOption.value,
                      )
                    }
                    disabled={
                      disabled
                    }
                    className="mt-1 h-4 w-4 border-gray-300 text-blue-600 focus:ring-blue-500"
                  />

                  <span
                    aria-hidden="true"
                    className="text-2xl"
                  >
                    {
                      modeOption.icon
                    }
                  </span>

                  <span>
                    <span className="block text-sm font-semibold text-gray-950">
                      {
                        modeOption.label
                      }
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
        className={`mt-7 ${
          options.mode ===
          "minified"
            ? "opacity-60"
            : ""
        }`}
      >
        <legend className="text-sm font-semibold text-gray-950">
          Indentation
        </legend>

        <p className="mt-1 text-sm leading-6 text-gray-600">
          Indentation affects pretty output
          only. Minified output remains on a
          single compact line.
        </p>

        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          {XML_INDENTATION_OPTIONS.map(
            (indentationOption) => {
              const isSelected =
                options.indentation ===
                  indentationOption.value;

              return (
                <label
                  key={
                    indentationOption.value
                  }
                  className={`cursor-pointer rounded-2xl border p-4 transition ${
                    isSelected
                      ? "border-blue-500 bg-blue-50 ring-2 ring-blue-100"
                      : "border-gray-200 bg-white hover:border-blue-300 hover:bg-blue-50"
                  } ${
                    disabled
                      ? "cursor-not-allowed opacity-60"
                      : ""
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <input
                      type="radio"
                      name="xml-indentation"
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
                        disabled
                      }
                      className="mt-1 h-4 w-4 border-gray-300 text-blue-600 focus:ring-blue-500"
                    />

                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-gray-950">
                        {
                          indentationOption.label
                        }
                      </p>

                      <p className="mt-1 text-sm leading-6 text-gray-600">
                        {
                          indentationOption.description
                        }
                      </p>

                      <code className="mt-3 inline-flex min-h-9 min-w-14 items-center justify-center rounded-lg border border-gray-200 bg-gray-950 px-3 font-mono text-sm font-semibold text-gray-100">
                        {
                          indentationOption.preview
                        }
                      </code>
                    </div>
                  </div>
                </label>
              );
            },
          )}
        </div>
      </fieldset>

      <div className="mt-7 grid gap-4 lg:grid-cols-2">
        <label
          className={`flex cursor-pointer items-start justify-between gap-5 rounded-2xl border border-gray-200 bg-gray-50 p-5 transition hover:border-blue-300 hover:bg-blue-50 ${
            disabled
              ? "cursor-not-allowed opacity-60"
              : ""
          }`}
        >
          <span>
            <span className="block text-sm font-semibold text-gray-950">
              Preserve XML declaration
            </span>

            <span className="mt-1 block text-sm leading-6 text-gray-600">
              Keep declarations such as
              version, encoding and
              standalone information when
              one exists in the input.
            </span>
          </span>

          <span className="relative mt-1 inline-flex shrink-0">
            <input
              type="checkbox"
              checked={
                options.preserveDeclaration
              }
              onChange={(event) =>
                updatePreserveDeclaration(
                  event.target.checked,
                )
              }
              disabled={disabled}
              className="peer sr-only"
            />

            <span className="h-6 w-11 rounded-full bg-gray-300 transition peer-checked:bg-blue-600 peer-focus-visible:ring-2 peer-focus-visible:ring-blue-500 peer-focus-visible:ring-offset-2 peer-disabled:opacity-60" />

            <span className="pointer-events-none absolute left-1 top-1 h-4 w-4 rounded-full bg-white shadow transition-transform peer-checked:translate-x-5" />
          </span>
        </label>

        <label
          className={`flex cursor-pointer items-start justify-between gap-5 rounded-2xl border border-gray-200 bg-gray-50 p-5 transition hover:border-blue-300 hover:bg-blue-50 ${
            disabled
              ? "cursor-not-allowed opacity-60"
              : ""
          }`}
        >
          <span>
            <span className="block text-sm font-semibold text-gray-950">
              Preserve comments
            </span>

            <span className="mt-1 block text-sm leading-6 text-gray-600">
              Keep XML comments in pretty
              and minified output. Disable
              this option to remove them.
            </span>
          </span>

          <span className="relative mt-1 inline-flex shrink-0">
            <input
              type="checkbox"
              checked={
                options.preserveComments
              }
              onChange={(event) =>
                updatePreserveComments(
                  event.target.checked,
                )
              }
              disabled={disabled}
              className="peer sr-only"
            />

            <span className="h-6 w-11 rounded-full bg-gray-300 transition peer-checked:bg-blue-600 peer-focus-visible:ring-2 peer-focus-visible:ring-blue-500 peer-focus-visible:ring-offset-2 peer-disabled:opacity-60" />

            <span className="pointer-events-none absolute left-1 top-1 h-4 w-4 rounded-full bg-white shadow transition-transform peer-checked:translate-x-5" />
          </span>
        </label>
      </div>

      <div className="mt-7 rounded-2xl border border-blue-200 bg-blue-50 p-5">
        <p className="text-xs font-semibold uppercase tracking-wide text-blue-700">
          Current settings
        </p>

        <dl className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <div className="rounded-xl border border-blue-200 bg-white px-4 py-3">
            <dt className="text-xs font-semibold uppercase tracking-wide text-gray-500">
              Mode
            </dt>

            <dd className="mt-1 text-sm font-semibold text-gray-950">
              {options.mode ===
              "pretty"
                ? "Pretty format"
                : "Minified"}
            </dd>
          </div>

          <div className="rounded-xl border border-blue-200 bg-white px-4 py-3">
            <dt className="text-xs font-semibold uppercase tracking-wide text-gray-500">
              Indentation
            </dt>

            <dd className="mt-1 text-sm font-semibold text-gray-950">
              {getIndentationLabel(
                options.indentation,
              )}
            </dd>
          </div>

          <div className="rounded-xl border border-blue-200 bg-white px-4 py-3">
            <dt className="text-xs font-semibold uppercase tracking-wide text-gray-500">
              Declaration
            </dt>

            <dd className="mt-1 text-sm font-semibold text-gray-950">
              {options.preserveDeclaration
                ? "Preserved"
                : "Removed"}
            </dd>
          </div>

          <div className="rounded-xl border border-blue-200 bg-white px-4 py-3">
            <dt className="text-xs font-semibold uppercase tracking-wide text-gray-500">
              Comments
            </dt>

            <dd className="mt-1 text-sm font-semibold text-gray-950">
              {options.preserveComments
                ? "Preserved"
                : "Removed"}
            </dd>
          </div>
        </dl>
      </div>
    </section>
  );
}