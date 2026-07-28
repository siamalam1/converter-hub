import {
  DEFAULT_JSON_FORMATTING_OPTIONS,
} from "@/lib/json/json-formatter-constants";

import {
  parseJsonInput,
} from "@/lib/json/json-parser";

import type {
  JsonFormattingOptions,
  JsonIndentationMode,
  JsonParserFailure,
  JsonProcessingResult,
  JsonValue,
} from "@/lib/json/json-formatter-types";

export type JsonFormatterErrorCode =
  | "INVALID_JSON"
  | "FORMATTING_FAILED";

export class JsonFormatterEngineError extends Error {
  readonly code: JsonFormatterErrorCode;
  readonly parserFailure?: JsonParserFailure;
  readonly details?: string;

  constructor({
    code,
    message,
    parserFailure,
    details,
  }: {
    code: JsonFormatterErrorCode;
    message: string;
    parserFailure?: JsonParserFailure;
    details?: string;
  }) {
    super(message);

    this.name =
      "JsonFormatterEngineError";

    this.code = code;
    this.parserFailure =
      parserFailure;
    this.details = details;
  }
}

function normalizeFormattingOptions(
  options?: Partial<JsonFormattingOptions>,
): JsonFormattingOptions {
  const requestedMode =
    options?.mode ??
    DEFAULT_JSON_FORMATTING_OPTIONS.mode;

  const requestedIndentation =
    options?.indentation ??
    DEFAULT_JSON_FORMATTING_OPTIONS.indentation;

  const supportedIndentations =
    new Set<JsonIndentationMode>([
      "2-spaces",
      "4-spaces",
      "tab",
    ]);

  return {
    mode:
      requestedMode === "minified"
        ? "minified"
        : "pretty",

    indentation:
      supportedIndentations.has(
        requestedIndentation,
      )
        ? requestedIndentation
        : DEFAULT_JSON_FORMATTING_OPTIONS.indentation,

    sortKeys:
      options?.sortKeys ??
      DEFAULT_JSON_FORMATTING_OPTIONS.sortKeys,
  };
}

function getIndentationValue(
  indentation: JsonIndentationMode,
): string | number {
  switch (indentation) {
    case "4-spaces":
      return 4;

    case "tab":
      return "\t";

    case "2-spaces":
    default:
      return 2;
  }
}

function isJsonObject(
  value: JsonValue,
): value is Record<
  string,
  JsonValue
> {
  return (
    typeof value === "object" &&
    value !== null &&
    !Array.isArray(value)
  );
}

export function sortJsonObjectKeys(
  value: JsonValue,
): JsonValue {
  if (Array.isArray(value)) {
    return value.map(
      (item) =>
        sortJsonObjectKeys(item),
    );
  }

  if (isJsonObject(value)) {
    const sortedEntries =
      Object.entries(value).sort(
        (
          [firstKey],
          [secondKey],
        ) =>
          firstKey.localeCompare(
            secondKey,
            undefined,
            {
              sensitivity: "base",
              numeric: true,
            },
          ),
      );

    const sortedObject:
      Record<
        string,
        JsonValue
      > = {};

    for (
      const [
        key,
        nestedValue,
      ] of sortedEntries
    ) {
      sortedObject[key] =
        sortJsonObjectKeys(
          nestedValue,
        );
    }

    return sortedObject;
  }

  return value;
}

function createPreparedJsonValue(
  value: JsonValue,
  options: JsonFormattingOptions,
): JsonValue {
  if (!options.sortKeys) {
    return value;
  }

  return sortJsonObjectKeys(
    value,
  );
}

export function stringifyPrettyJson(
  value: JsonValue,
  indentation: JsonIndentationMode =
    DEFAULT_JSON_FORMATTING_OPTIONS.indentation,
): string {
  return JSON.stringify(
    value,
    null,
    getIndentationValue(
      indentation,
    ),
  );
}

export function stringifyMinifiedJson(
  value: JsonValue,
): string {
  return JSON.stringify(value);
}

export function formatJsonValue(
  value: JsonValue,
  options?: Partial<JsonFormattingOptions>,
): {
  formattedText: string;
  minifiedText: string;
  outputText: string;
  preparedValue: JsonValue;
  options: JsonFormattingOptions;
} {
  const normalizedOptions =
    normalizeFormattingOptions(
      options,
    );

  const preparedValue =
    createPreparedJsonValue(
      value,
      normalizedOptions,
    );

  const formattedText =
    stringifyPrettyJson(
      preparedValue,
      normalizedOptions.indentation,
    );

  const minifiedText =
    stringifyMinifiedJson(
      preparedValue,
    );

  const outputText =
    normalizedOptions.mode ===
    "minified"
      ? minifiedText
      : formattedText;

  return {
    formattedText,
    minifiedText,
    outputText,
    preparedValue,
    options:
      normalizedOptions,
  };
}

export function formatJsonInput(
  input: string,
  options?: Partial<JsonFormattingOptions>,
): Omit<
  JsonProcessingResult,
  "statistics"
> {
  const parserResult =
    parseJsonInput(input);

  if (!parserResult.success) {
    throw new JsonFormatterEngineError({
      code: "INVALID_JSON",

      message:
        parserResult.error.message,

      parserFailure:
        parserResult,

      details:
        parserResult.error.details,
    });
  }

  try {
    const formattedResult =
      formatJsonValue(
        parserResult.value,
        options,
      );

    return {
      originalInput:
        parserResult.normalizedInput,

      parsedValue:
        formattedResult.preparedValue,

      formattedText:
        formattedResult.formattedText,

      minifiedText:
        formattedResult.minifiedText,

      outputText:
        formattedResult.outputText,

      options:
        formattedResult.options,

      processedAt:
        new Date().toISOString(),
    };
  } catch (error) {
    if (
      error instanceof
      JsonFormatterEngineError
    ) {
      throw error;
    }

    throw new JsonFormatterEngineError({
      code:
        "FORMATTING_FAILED",

      message:
        "The JSON content could not be formatted.",

      details:
        error instanceof Error
          ? error.message
          : "An unexpected formatting error occurred.",
    });
  }
}

export function formatJsonPretty(
  input: string,
  indentation: JsonIndentationMode =
    DEFAULT_JSON_FORMATTING_OPTIONS.indentation,
  sortKeys = false,
): string {
  return formatJsonInput(
    input,
    {
      mode: "pretty",
      indentation,
      sortKeys,
    },
  ).outputText;
}

export function minifyJson(
  input: string,
  sortKeys = false,
): string {
  return formatJsonInput(
    input,
    {
      mode: "minified",
      sortKeys,
    },
  ).outputText;
}

export function isJsonFormatterEngineError(
  error: unknown,
): error is JsonFormatterEngineError {
  return (
    error instanceof
    JsonFormatterEngineError
  );
}

export function getJsonFormatterEngineError(
  error: unknown,
): JsonFormatterEngineError {
  if (
    error instanceof
    JsonFormatterEngineError
  ) {
    return error;
  }

  return new JsonFormatterEngineError({
    code:
      "FORMATTING_FAILED",

    message:
      "The JSON content could not be formatted.",

    details:
      error instanceof Error
        ? error.message
        : "An unexpected formatting error occurred.",
  });
}