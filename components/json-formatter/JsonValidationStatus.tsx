"use client";

import type {
  JsonParserResult,
  JsonRootType,
  JsonValidationError,
  JsonValidationStatus,
} from "@/lib/json/json-formatter-types";

type JsonValidationStatusProps = {
  status: JsonValidationStatus;
  parserResult: JsonParserResult | null;
};

type StatusPresentation = {
  label: string;
  heading: string;
  description: string;
  icon: string;
  containerClasses: string;
  badgeClasses: string;
  iconClasses: string;
};

function getRootTypeLabel(
  rootType: JsonRootType,
): string {
  switch (rootType) {
    case "object":
      return "Object";

    case "array":
      return "Array";

    case "string":
      return "String";

    case "number":
      return "Number";

    case "boolean":
      return "Boolean";

    case "null":
      return "Null";

    default:
      return "Unknown";
  }
}

function getErrorCodeLabel(
  error: JsonValidationError,
): string {
  switch (error.code) {
    case "EMPTY_INPUT":
      return "Empty input";

    case "INPUT_TOO_LONG":
      return "Input too long";

    case "INVALID_JSON":
      return "Invalid JSON";

    case "UNEXPECTED_TOKEN":
      return "Unexpected token";

    case "UNEXPECTED_END":
      return "Unexpected end";

    case "INVALID_NUMBER":
      return "Invalid number";

    case "INVALID_STRING":
      return "Invalid string";

    case "TRAILING_COMMA":
      return "Trailing comma";

    case "PARSING_FAILED":
      return "Parsing failed";

    default:
      return "Validation error";
  }
}

function getStatusPresentation(
  status: JsonValidationStatus,
): StatusPresentation {
  switch (status) {
    case "validating":
      return {
        label: "Validating",
        heading: "Checking JSON syntax",
        description:
          "The JSON parser is checking the current input for syntax and structural errors.",
        icon: "⏳",
        containerClasses:
          "border-blue-200 bg-blue-50",
        badgeClasses:
          "border-blue-200 bg-white text-blue-800",
        iconClasses:
          "bg-blue-100 text-blue-700",
      };

    case "valid":
      return {
        label: "Valid JSON",
        heading: "JSON validation passed",
        description:
          "The supplied content is valid JSON and is ready for formatting, minification, analysis, and download.",
        icon: "✅",
        containerClasses:
          "border-emerald-200 bg-emerald-50",
        badgeClasses:
          "border-emerald-200 bg-white text-emerald-800",
        iconClasses:
          "bg-emerald-100 text-emerald-700",
      };

    case "invalid":
      return {
        label: "Invalid JSON",
        heading: "JSON validation failed",
        description:
          "The supplied content contains a syntax or parsing error. Review the details below and correct the source JSON.",
        icon: "⚠️",
        containerClasses:
          "border-red-200 bg-red-50",
        badgeClasses:
          "border-red-200 bg-white text-red-800",
        iconClasses:
          "bg-red-100 text-red-700",
      };

    case "idle":
    default:
      return {
        label: "Not validated",
        heading: "JSON is waiting for validation",
        description:
          "Enter or upload JSON content, then run the formatter to validate its syntax.",
        icon: "🔎",
        containerClasses:
          "border-gray-200 bg-gray-50",
        badgeClasses:
          "border-gray-200 bg-white text-gray-700",
        iconClasses:
          "bg-gray-100 text-gray-700",
      };
  }
}

function JsonErrorDetails({
  error,
}: {
  error: JsonValidationError;
}) {
  const hasPosition =
    typeof error.position === "number";

  const hasLine =
    typeof error.line === "number";

  const hasColumn =
    typeof error.column === "number";

  const hasLocation =
    hasPosition ||
    hasLine ||
    hasColumn;

  return (
    <div className="mt-5 space-y-4">
      <div className="rounded-xl border border-red-200 bg-white px-4 py-4">
        <p className="text-xs font-semibold uppercase tracking-wide text-red-600">
          Error message
        </p>

        <p className="mt-2 text-sm font-semibold leading-6 text-red-950">
          {error.message}
        </p>

        {error.details && (
          <div className="mt-3 rounded-lg bg-red-50 px-3 py-3">
            <p className="text-xs font-semibold uppercase tracking-wide text-red-600">
              Parser details
            </p>

            <p className="mt-1 break-words font-mono text-xs leading-6 text-red-800">
              {error.details}
            </p>
          </div>
        )}
      </div>

      <dl className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-xl border border-red-200 bg-white px-4 py-3">
          <dt className="text-xs font-semibold uppercase tracking-wide text-red-600">
            Error type
          </dt>

          <dd className="mt-1 text-sm font-semibold text-gray-950">
            {getErrorCodeLabel(
              error,
            )}
          </dd>
        </div>

        <div className="rounded-xl border border-red-200 bg-white px-4 py-3">
          <dt className="text-xs font-semibold uppercase tracking-wide text-red-600">
            Line
          </dt>

          <dd className="mt-1 text-sm font-semibold text-gray-950">
            {hasLine
              ? error.line?.toLocaleString()
              : "Unknown"}
          </dd>
        </div>

        <div className="rounded-xl border border-red-200 bg-white px-4 py-3">
          <dt className="text-xs font-semibold uppercase tracking-wide text-red-600">
            Column
          </dt>

          <dd className="mt-1 text-sm font-semibold text-gray-950">
            {hasColumn
              ? error.column?.toLocaleString()
              : "Unknown"}
          </dd>
        </div>

        <div className="rounded-xl border border-red-200 bg-white px-4 py-3">
          <dt className="text-xs font-semibold uppercase tracking-wide text-red-600">
            Character position
          </dt>

          <dd className="mt-1 text-sm font-semibold text-gray-950">
            {hasPosition
              ? error.position?.toLocaleString()
              : "Unknown"}
          </dd>
        </div>
      </dl>

      {!hasLocation && (
        <p className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm leading-6 text-amber-900">
          The browser parser did not provide
          a precise error location for this
          JSON syntax issue.
        </p>
      )}

      {(error.snippet ||
        error.pointerLine) && (
        <div className="overflow-hidden rounded-xl border border-red-200 bg-gray-950">
          <div className="flex flex-col gap-2 border-b border-gray-800 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm font-semibold text-gray-100">
              Nearby JSON
            </p>

            {hasLine && hasColumn && (
              <p className="text-xs font-medium text-gray-400">
                Line {error.line}, column{" "}
                {error.column}
              </p>
            )}
          </div>

          <pre
            aria-label="JSON validation error snippet"
            className="max-h-72 overflow-auto whitespace-pre-wrap break-words px-4 py-4 font-mono text-sm leading-7 text-gray-100"
          >
            <code>
              {error.snippet ?? ""}

              {error.pointerLine
                ? `\n${error.pointerLine}`
                : ""}
            </code>
          </pre>
        </div>
      )}

      <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-4">
        <div className="flex items-start gap-3">
          <span
            aria-hidden="true"
            className="mt-0.5 text-lg"
          >
            💡
          </span>

          <div>
            <p className="text-sm font-semibold text-amber-950">
              Common JSON syntax checks
            </p>

            <p className="mt-1 text-sm leading-6 text-amber-900">
              Check for missing double
              quotes, missing commas,
              trailing commas, incomplete
              braces or brackets, invalid
              escape characters, and
              unsupported values such as
              undefined, NaN, or Infinity.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

function JsonValidDetails({
  rootType,
}: {
  rootType: JsonRootType;
}) {
  return (
    <div className="mt-5">
      <dl className="grid gap-3 sm:grid-cols-2">
        <div className="rounded-xl border border-emerald-200 bg-white px-4 py-3">
          <dt className="text-xs font-semibold uppercase tracking-wide text-emerald-700">
            Validation
          </dt>

          <dd className="mt-1 text-sm font-semibold text-gray-950">
            Passed
          </dd>
        </div>

        <div className="rounded-xl border border-emerald-200 bg-white px-4 py-3">
          <dt className="text-xs font-semibold uppercase tracking-wide text-emerald-700">
            Root type
          </dt>

          <dd className="mt-1 text-sm font-semibold text-gray-950">
            {getRootTypeLabel(
              rootType,
            )}
          </dd>
        </div>
      </dl>

      <div className="mt-4 rounded-xl border border-emerald-200 bg-white px-4 py-4">
        <div className="flex items-start gap-3">
          <span
            aria-hidden="true"
            className="mt-0.5 text-lg"
          >
            🛡️
          </span>

          <div>
            <p className="text-sm font-semibold text-emerald-950">
              Safe to process
            </p>

            <p className="mt-1 text-sm leading-6 text-emerald-800">
              The JSON value was parsed
              successfully. Formatting and
              key sorting will not alter the
              underlying data values.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function JsonValidationStatusComponent({
  status,
  parserResult,
}: JsonValidationStatusProps) {
  const presentation =
    getStatusPresentation(status);

  const validResult =
    parserResult?.success
      ? parserResult
      : null;

  const invalidResult =
    parserResult &&
    !parserResult.success
      ? parserResult
      : null;

  return (
    <section
      aria-labelledby="json-validation-heading"
      aria-live="polite"
      aria-busy={
        status === "validating"
      }
      className={`rounded-2xl border p-5 shadow-sm sm:p-6 ${presentation.containerClasses}`}
    >
      <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex min-w-0 items-start gap-4">
          <div
            className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-xl ${presentation.iconClasses}`}
          >
            <span aria-hidden="true">
              {presentation.icon}
            </span>
          </div>

          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-wide text-gray-600">
              JSON validation
            </p>

            <h2
              id="json-validation-heading"
              className="mt-1 text-lg font-semibold text-gray-950"
            >
              {presentation.heading}
            </h2>

            <p className="mt-1 max-w-3xl text-sm leading-6 text-gray-700">
              {presentation.description}
            </p>
          </div>
        </div>

        <span
          className={`inline-flex min-h-9 shrink-0 items-center justify-center rounded-full border px-3 py-1 text-xs font-semibold ${presentation.badgeClasses}`}
        >
          {presentation.label}
        </span>
      </div>

      {status ===
        "validating" && (
        <div
          role="status"
          className="mt-5 rounded-xl border border-blue-200 bg-white px-4 py-4"
        >
          <div className="flex items-center gap-3">
            <span
              aria-hidden="true"
              className="inline-block h-5 w-5 animate-spin rounded-full border-2 border-blue-200 border-t-blue-600"
            />

            <div>
              <p className="text-sm font-semibold text-blue-950">
                Parsing JSON content
              </p>

              <p className="mt-1 text-sm leading-6 text-blue-800">
                Please wait while the input
                is checked.
              </p>
            </div>
          </div>
        </div>
      )}

      {status === "valid" &&
        validResult && (
          <JsonValidDetails
            rootType={
              validResult.rootType
            }
          />
        )}

      {status === "invalid" &&
        invalidResult && (
          <JsonErrorDetails
            error={
              invalidResult.error
            }
          />
        )}

      {status === "idle" && (
        <div className="mt-5 rounded-xl border border-gray-200 bg-white px-4 py-4">
          <div className="flex items-start gap-3">
            <span
              aria-hidden="true"
              className="mt-0.5 text-lg"
            >
              📝
            </span>

            <div>
              <p className="text-sm font-semibold text-gray-950">
                No validation result yet
              </p>

              <p className="mt-1 text-sm leading-6 text-gray-600">
                Add JSON in the text editor
                or load a supported file,
                then start processing.
              </p>
            </div>
          </div>
        </div>
      )}

      {status === "valid" &&
        !validResult && (
          <div
            role="status"
            className="mt-5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3"
          >
            <p className="text-sm font-semibold text-amber-950">
              Validation result unavailable
            </p>

            <p className="mt-1 text-sm leading-6 text-amber-900">
              Run the JSON formatter again
              to generate the parsed result.
            </p>
          </div>
        )}

      {status === "invalid" &&
        !invalidResult && (
          <div
            role="alert"
            className="mt-5 rounded-xl border border-red-200 bg-white px-4 py-3"
          >
            <p className="text-sm font-semibold text-red-950">
              Error details unavailable
            </p>

            <p className="mt-1 text-sm leading-6 text-red-800">
              Run validation again to
              generate complete error
              information.
            </p>
          </div>
        )}
    </section>
  );
}