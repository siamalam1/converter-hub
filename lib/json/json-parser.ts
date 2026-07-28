import {
  JSON_ERROR_MESSAGES,
  JSON_FORMATTER_MAX_INPUT_LENGTH,
} from "@/lib/json/json-formatter-constants";

import type {
  JsonParserFailure,
  JsonParserResult,
  JsonParserSuccess,
  JsonRootType,
  JsonValidationError,
  JsonValidationErrorCode,
  JsonValue,
} from "@/lib/json/json-formatter-types";

type PositionDetails = {
  position: number;
  line: number;
  column: number;
  snippet: string;
  pointerLine: string;
};

type LineColumnDetails = {
  line: number;
  column: number;
};

const ERROR_SNIPPET_RADIUS = 50;

function normalizeLineEndings(
  value: string,
): string {
  return value.replace(
    /\r\n?|\u2028|\u2029/gu,
    "\n",
  );
}

function countUnicodeCharacters(
  value: string,
): number {
  return Array.from(value).length;
}

function getJsonRootType(
  value: JsonValue,
): JsonRootType {
  if (value === null) {
    return "null";
  }

  if (Array.isArray(value)) {
    return "array";
  }

  switch (typeof value) {
    case "string":
      return "string";

    case "number":
      return "number";

    case "boolean":
      return "boolean";

    case "object":
      return "object";

    default:
      return "object";
  }
}

function clampPosition(
  position: number,
  inputLength: number,
): number {
  if (!Number.isFinite(position)) {
    return 0;
  }

  return Math.min(
    Math.max(
      0,
      Math.floor(position),
    ),
    inputLength,
  );
}

function getLineAndColumn(
  input: string,
  position: number,
): LineColumnDetails {
  const safePosition =
    clampPosition(
      position,
      input.length,
    );

  const contentBeforePosition =
    input.slice(
      0,
      safePosition,
    );

  const lines =
    contentBeforePosition.split(
      "\n",
    );

  const currentLine =
    lines[
      lines.length - 1
    ] ?? "";

  return {
    line: lines.length,

    column:
      Array.from(
        currentLine,
      ).length + 1,
  };
}

function getLineStartPosition(
  input: string,
  position: number,
): number {
  const previousNewLine =
    input.lastIndexOf(
      "\n",
      Math.max(
        0,
        position - 1,
      ),
    );

  return previousNewLine === -1
    ? 0
    : previousNewLine + 1;
}

function getLineEndPosition(
  input: string,
  position: number,
): number {
  const nextNewLine =
    input.indexOf(
      "\n",
      position,
    );

  return nextNewLine === -1
    ? input.length
    : nextNewLine;
}

function createPointerLine(
  lineText: string,
  column: number,
): string {
  const safeColumn =
    Math.max(
      1,
      column,
    );

  const prefix =
    Array.from(lineText)
      .slice(
        0,
        safeColumn - 1,
      )
      .map(
        (character) =>
          character === "\t"
            ? "\t"
            : " ",
      )
      .join("");

  return `${prefix}^`;
}

function createPositionDetails(
  input: string,
  rawPosition: number,
): PositionDetails {
  const position =
    clampPosition(
      rawPosition,
      input.length,
    );

  const {
    line,
    column,
  } = getLineAndColumn(
    input,
    position,
  );

  const lineStartPosition =
    getLineStartPosition(
      input,
      position,
    );

  const lineEndPosition =
    getLineEndPosition(
      input,
      position,
    );

  const fullLineText =
    input.slice(
      lineStartPosition,
      lineEndPosition,
    );

  const snippetStart =
    Math.max(
      0,
      position -
        ERROR_SNIPPET_RADIUS,
    );

  const snippetEnd =
    Math.min(
      input.length,
      position +
        ERROR_SNIPPET_RADIUS,
    );

  let snippet =
    input.slice(
      snippetStart,
      snippetEnd,
    );

  if (snippetStart > 0) {
    snippet = `…${snippet}`;
  }

  if (
    snippetEnd <
    input.length
  ) {
    snippet = `${snippet}…`;
  }

  return {
    position,
    line,
    column,

    snippet:
      snippet.length > 0
        ? snippet
        : fullLineText,

    pointerLine:
      createPointerLine(
        fullLineText,
        column,
      ),
  };
}

function extractLineColumnFromMessage(
  message: string,
): LineColumnDetails | null {
  const match =
    message.match(
      /line\s+(\d+)\s+column\s+(\d+)/iu,
    );

  if (
    !match?.[1] ||
    !match?.[2]
  ) {
    return null;
  }

  const line =
    Number.parseInt(
      match[1],
      10,
    );

  const column =
    Number.parseInt(
      match[2],
      10,
    );

  if (
    !Number.isFinite(line) ||
    !Number.isFinite(column)
  ) {
    return null;
  }

  return {
    line,
    column,
  };
}

function extractPositionFromMessage(
  message: string,
): number | null {
  const positionPatterns = [
    /at\s+position\s+(\d+)/iu,
    /position\s+(\d+)/iu,
  ];

  for (
    const pattern of
    positionPatterns
  ) {
    const match =
      message.match(pattern);

    if (!match?.[1]) {
      continue;
    }

    const parsedPosition =
      Number.parseInt(
        match[1],
        10,
      );

    if (
      Number.isFinite(
        parsedPosition,
      )
    ) {
      return parsedPosition;
    }
  }

  return null;
}

function getPositionFromLineColumn(
  input: string,
  line: number,
  column: number,
): number {
  const lines =
    input.split("\n");

  const safeLine =
    Math.min(
      Math.max(
        1,
        line,
      ),
      Math.max(
        1,
        lines.length,
      ),
    );

  let position = 0;

  for (
    let index = 0;
    index <
    safeLine - 1;
    index += 1
  ) {
    position +=
      (
        lines[index] ??
        ""
      ).length + 1;
  }

  const selectedLine =
    lines[
      safeLine - 1
    ] ?? "";

  position +=
    Math.min(
      Math.max(
        0,
        column - 1,
      ),
      selectedLine.length,
    );

  return position;
}

function detectTrailingCommaPosition(
  input: string,
): number | null {
  const trailingCommaMatch =
    /,\s*[}\]]/u.exec(
      input,
    );

  if (!trailingCommaMatch) {
    return null;
  }

  return trailingCommaMatch.index;
}

function detectUnexpectedEnd(
  message: string,
  input: string,
): boolean {
  const trimmedInput =
    input.trim();

  return (
    /unexpected end/iu.test(
      message,
    ) ||
    /end of json input/iu.test(
      message,
    ) ||
    /unterminated/iu.test(
      message,
    ) ||
    trimmedInput.endsWith(
      "{",
    ) ||
    trimmedInput.endsWith(
      "[",
    ) ||
    trimmedInput.endsWith(
      ":",
    ) ||
    trimmedInput.endsWith(
      ",",
    )
  );
}

function detectInvalidNumber(
  message: string,
): boolean {
  return (
    /number/iu.test(
      message,
    ) ||
    /exponent/iu.test(
      message,
    ) ||
    /digit/iu.test(
      message,
    )
  );
}

function detectInvalidString(
  message: string,
): boolean {
  return (
    /string/iu.test(
      message,
    ) ||
    /escape/iu.test(
      message,
    ) ||
    /unicode/iu.test(
      message,
    ) ||
    /control character/iu.test(
      message,
    )
  );
}

function isUnexpectedTokenMessage(
  message: string,
): boolean {
  const normalizedMessage =
    message.toLocaleLowerCase();

  return (
    normalizedMessage.includes(
      "unexpected token",
    ) ||
    normalizedMessage.includes(
      "unexpected character",
    ) ||
    normalizedMessage.includes(
      "expected property name",
    ) ||
    normalizedMessage.includes(
      "expected ',' or '}'",
    ) ||
    normalizedMessage.includes(
      "expected ',' or ']'",
    ) ||
    normalizedMessage.includes(
      "expected double-quoted property name",
    )
  );
}

function getValidationErrorCode(
  message: string,
  input: string,
): JsonValidationErrorCode {
  if (
    detectTrailingCommaPosition(
      input,
    ) !== null
  ) {
    return "TRAILING_COMMA";
  }

  if (
    detectUnexpectedEnd(
      message,
      input,
    )
  ) {
    return "UNEXPECTED_END";
  }

  if (
    detectInvalidNumber(
      message,
    )
  ) {
    return "INVALID_NUMBER";
  }

  if (
    detectInvalidString(
      message,
    )
  ) {
    return "INVALID_STRING";
  }

  if (
    isUnexpectedTokenMessage(
      message,
    )
  ) {
    return "UNEXPECTED_TOKEN";
  }

  return "INVALID_JSON";
}

function getFriendlyErrorMessage(
  code: JsonValidationErrorCode,
): string {
  switch (code) {
    case "EMPTY_INPUT":
      return JSON_ERROR_MESSAGES.emptyInput;

    case "INPUT_TOO_LONG":
      return JSON_ERROR_MESSAGES.inputTooLong;

    case "TRAILING_COMMA":
      return JSON_ERROR_MESSAGES.trailingComma;

    case "UNEXPECTED_END":
      return JSON_ERROR_MESSAGES.unexpectedEnd;

    case "INVALID_NUMBER":
      return "The JSON contains an invalid number.";

    case "INVALID_STRING":
      return "The JSON contains an invalid string or escape sequence.";

    case "UNEXPECTED_TOKEN":
      return "An unexpected character or token was found in the JSON.";

    case "PARSING_FAILED":
      return "The JSON parser could not process the supplied content.";

    case "INVALID_JSON":
    default:
      return JSON_ERROR_MESSAGES.invalidJson;
  }
}

function getErrorPosition(
  input: string,
  errorMessage: string,
  code: JsonValidationErrorCode,
): number {
  if (
    code ===
    "TRAILING_COMMA"
  ) {
    return (
      detectTrailingCommaPosition(
        input,
      ) ??
      input.length
    );
  }

  const lineColumn =
    extractLineColumnFromMessage(
      errorMessage,
    );

  if (lineColumn) {
    return getPositionFromLineColumn(
      input,
      lineColumn.line,
      lineColumn.column,
    );
  }

  const directPosition =
    extractPositionFromMessage(
      errorMessage,
    );

  if (
    directPosition !== null
  ) {
    return directPosition;
  }

  if (
    code ===
    "UNEXPECTED_END"
  ) {
    return input.length;
  }

  return 0;
}

function createValidationError(
  input: string,
  code: JsonValidationErrorCode,
  browserMessage: string,
): JsonValidationError {
  const position =
    getErrorPosition(
      input,
      browserMessage,
      code,
    );

  const positionDetails =
    createPositionDetails(
      input,
      position,
    );

  return {
    code,

    message:
      getFriendlyErrorMessage(
        code,
      ),

    details:
      browserMessage.length > 0
        ? browserMessage
        : undefined,

    ...positionDetails,
  };
}

function createParserFailure(
  normalizedInput: string,
  error: JsonValidationError,
): JsonParserFailure {
  return {
    success: false,
    normalizedInput,
    error,
  };
}

function createParserSuccess(
  normalizedInput: string,
  value: JsonValue,
): JsonParserSuccess {
  return {
    success: true,
    value,
    normalizedInput,

    rootType:
      getJsonRootType(
        value,
      ),
  };
}

export function normalizeJsonInput(
  input: string,
): string {
  return normalizeLineEndings(
    input,
  ).replace(
    /^\uFEFF/u,
    "",
  );
}

export function validateJsonInputLength(
  input: string,
): JsonValidationError | null {
  const characterCount =
    countUnicodeCharacters(
      input,
    );

  if (
    characterCount <=
    JSON_FORMATTER_MAX_INPUT_LENGTH
  ) {
    return null;
  }

  return {
    code:
      "INPUT_TOO_LONG",

    message:
      JSON_ERROR_MESSAGES.inputTooLong,

    details:
      `JSON input must contain no more than ${JSON_FORMATTER_MAX_INPUT_LENGTH.toLocaleString()} Unicode characters.`,

    ...createPositionDetails(
      input,
      input.length,
    ),
  };
}

export function parseJsonInput(
  input: string,
): JsonParserResult {
  const normalizedInput =
    normalizeJsonInput(
      input,
    );

  if (
    normalizedInput.trim().length ===
    0
  ) {
    return createParserFailure(
      normalizedInput,
      {
        code:
          "EMPTY_INPUT",

        message:
          JSON_ERROR_MESSAGES.emptyInput,

        details:
          "The JSON editor does not currently contain any content.",

        position: 0,
        line: 1,
        column: 1,
        snippet: "",
        pointerLine: "^",
      },
    );
  }

  const lengthError =
    validateJsonInputLength(
      normalizedInput,
    );

  if (lengthError) {
    return createParserFailure(
      normalizedInput,
      lengthError,
    );
  }

  try {
    const parsedValue =
      JSON.parse(
        normalizedInput,
      ) as JsonValue;

    return createParserSuccess(
      normalizedInput,
      parsedValue,
    );
  } catch (error) {
    if (
      error instanceof
      SyntaxError
    ) {
      const browserMessage =
        error.message ||
        "Invalid JSON syntax.";

      const errorCode =
        getValidationErrorCode(
          browserMessage,
          normalizedInput,
        );

      return createParserFailure(
        normalizedInput,
        createValidationError(
          normalizedInput,
          errorCode,
          browserMessage,
        ),
      );
    }

    return createParserFailure(
      normalizedInput,
      createValidationError(
        normalizedInput,
        "PARSING_FAILED",

        error instanceof Error
          ? error.message
          : "An unexpected JSON parsing error occurred.",
      ),
    );
  }
}

export function isValidJson(
  input: string,
): boolean {
  return parseJsonInput(
    input,
  ).success;
}

export function assertValidJson(
  input: string,
): JsonParserSuccess {
  const result =
    parseJsonInput(
      input,
    );

  if (!result.success) {
    const validationError =
      new Error(
        result.error.message,
      );

    validationError.name =
      "JsonValidationError";

    Object.assign(
      validationError,
      result.error,
    );

    throw validationError;
  }

  return result;
}

export function getJsonValidationError(
  result: JsonParserResult,
): JsonValidationError | null {
  return result.success
    ? null
    : result.error;
}