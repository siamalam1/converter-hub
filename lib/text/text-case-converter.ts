import {
  TEXT_CASE_MAX_LENGTH,
  TEXT_CASE_OPTION_MAP,
} from "@/lib/text/text-case-constants";

import type {
  TextCaseConversionRequest,
  TextCaseConversionResult,
  TextCaseError,
  TextCaseErrorCode,
  TextCaseType,
} from "@/lib/text/text-case-types";

const TITLE_CASE_MINOR_WORDS = new Set([
  "a",
  "an",
  "and",
  "as",
  "at",
  "but",
  "by",
  "for",
  "from",
  "in",
  "into",
  "nor",
  "of",
  "on",
  "onto",
  "or",
  "over",
  "per",
  "the",
  "to",
  "up",
  "via",
  "with",
  "yet",
]);

const SENTENCE_END_CHARACTERS =
  new Set([".", "!", "?"]);

const SENTENCE_CLOSING_CHARACTERS =
  new Set([
    '"',
    "'",
    "”",
    "’",
    ")",
    "]",
    "}",
  ]);

export class TextCaseConverterError extends Error {
  readonly code: TextCaseErrorCode;
  readonly details?: string;

  constructor(error: TextCaseError) {
    super(error.message);

    this.name = "TextCaseConverterError";
    this.code = error.code;
    this.details = error.details;
  }
}

function createConverterError(
  code: TextCaseErrorCode,
  message: string,
  details?: string,
): TextCaseConverterError {
  return new TextCaseConverterError({
    code,
    message,
    details,
  });
}

function isLetter(
  character: string,
): boolean {
  return /\p{L}/u.test(character);
}

function isUppercaseLetter(
  character: string,
): boolean {
  return (
    isLetter(character) &&
    character ===
      character.toLocaleUpperCase() &&
    character !==
      character.toLocaleLowerCase()
  );
}

function isLowercaseLetter(
  character: string,
): boolean {
  return (
    isLetter(character) &&
    character ===
      character.toLocaleLowerCase() &&
    character !==
      character.toLocaleUpperCase()
  );
}

function uppercaseFirstLetter(
  value: string,
): string {
  const characters = Array.from(value);

  for (
    let index = 0;
    index < characters.length;
    index += 1
  ) {
    if (isLetter(characters[index])) {
      characters[index] =
        characters[
          index
        ].toLocaleUpperCase();

      break;
    }
  }

  return characters.join("");
}

function lowercaseFirstLetter(
  value: string,
): string {
  const characters = Array.from(value);

  for (
    let index = 0;
    index < characters.length;
    index += 1
  ) {
    if (isLetter(characters[index])) {
      characters[index] =
        characters[
          index
        ].toLocaleLowerCase();

      break;
    }
  }

  return characters.join("");
}

function normalizeWord(
  word: string,
): string {
  return uppercaseFirstLetter(
    word.toLocaleLowerCase(),
  );
}

function splitIdentifierBoundaries(
  value: string,
): string {
  return value
    /*
     * amConverterTools → am Converter Tools
     */
    .replace(
      /([\p{Ll}\p{N}])(\p{Lu})/gu,
      "$1 $2",
    )

    /*
     * XMLParser → XML Parser
     */
    .replace(
      /(\p{Lu})(\p{Lu}\p{Ll})/gu,
      "$1 $2",
    );
}

export function extractTextWords(
  text: string,
): string[] {
  const normalizedText =
    splitIdentifierBoundaries(text);

  return (
    normalizedText.match(
      /[\p{L}\p{N}]+/gu,
    ) ?? []
  );
}

function capitalizeWordSegments(
  value: string,
): string {
  return value.replace(
    /\p{L}[\p{L}\p{M}'’]*/gu,
    (word) => normalizeWord(word),
  );
}

function convertToTitleCase(
  text: string,
): string {
  return text
    .split("\n")
    .map((line) => {
      const words = Array.from(
        line.matchAll(
          /\p{L}[\p{L}\p{M}'’]*/gu,
        ),
      );

      if (words.length === 0) {
        return line;
      }

      let wordIndex = 0;

      return line.replace(
        /\p{L}[\p{L}\p{M}'’]*/gu,
        (word) => {
          const isFirstWord =
            wordIndex === 0;

          const isLastWord =
            wordIndex ===
            words.length - 1;

          const normalizedWord =
            word.toLocaleLowerCase();

          wordIndex += 1;

          if (
            !isFirstWord &&
            !isLastWord &&
            TITLE_CASE_MINOR_WORDS.has(
              normalizedWord,
            )
          ) {
            return normalizedWord;
          }

          return normalizeWord(word);
        },
      );
    })
    .join("\n");
}

function convertToSentenceCase(
  text: string,
): string {
  const characters = Array.from(
    text.toLocaleLowerCase(),
  );

  let shouldCapitalize = true;

  for (
    let index = 0;
    index < characters.length;
    index += 1
  ) {
    const character =
      characters[index];

    if (
      shouldCapitalize &&
      isLetter(character)
    ) {
      characters[index] =
        character.toLocaleUpperCase();

      shouldCapitalize = false;
      continue;
    }

    if (
      SENTENCE_END_CHARACTERS.has(
        character,
      )
    ) {
      shouldCapitalize = true;
      continue;
    }

    if (
      character === "\n"
    ) {
      /*
       * Each non-empty line can begin a new sentence.
       */
      shouldCapitalize = true;
      continue;
    }

    if (
      shouldCapitalize &&
      SENTENCE_CLOSING_CHARACTERS.has(
        character,
      )
    ) {
      continue;
    }
  }

  return characters.join("");
}

function convertToAlternatingCase(
  text: string,
): string {
  let letterIndex = 0;

  return Array.from(text)
    .map((character) => {
      if (!isLetter(character)) {
        return character;
      }

      const convertedCharacter =
        letterIndex % 2 === 0
          ? character.toLocaleLowerCase()
          : character.toLocaleUpperCase();

      letterIndex += 1;

      return convertedCharacter;
    })
    .join("");
}

function convertToInverseCase(
  text: string,
): string {
  return Array.from(text)
    .map((character) => {
      if (
        isUppercaseLetter(character)
      ) {
        return character.toLocaleLowerCase();
      }

      if (
        isLowercaseLetter(character)
      ) {
        return character.toLocaleUpperCase();
      }

      return character;
    })
    .join("");
}

function getNormalizedDeveloperWords(
  text: string,
): string[] {
  return extractTextWords(text)
    .map((word) =>
      word.toLocaleLowerCase(),
    )
    .filter(Boolean);
}

function convertToCamelCase(
  text: string,
): string {
  const words =
    getNormalizedDeveloperWords(text);

  if (words.length === 0) {
    return "";
  }

  const [
    firstWord,
    ...remainingWords
  ] = words;

  return (
    lowercaseFirstLetter(firstWord) +
    remainingWords
      .map(normalizeWord)
      .join("")
  );
}

function convertToPascalCase(
  text: string,
): string {
  return getNormalizedDeveloperWords(
    text,
  )
    .map(normalizeWord)
    .join("");
}

function convertToDelimitedCase(
  text: string,
  delimiter: string,
  uppercase = false,
): string {
  const words =
    getNormalizedDeveloperWords(text);

  const convertedWords = uppercase
    ? words.map((word) =>
        word.toLocaleUpperCase(),
      )
    : words;

  return convertedWords.join(delimiter);
}

export function isTextCaseType(
  value: unknown,
): value is TextCaseType {
  return (
    typeof value === "string" &&
    TEXT_CASE_OPTION_MAP.has(
      value as TextCaseType,
    )
  );
}

export function validateTextCaseRequest(
  request: TextCaseConversionRequest,
): void {
  if (
    typeof request.text !== "string"
  ) {
    throw createConverterError(
      "CONVERSION_FAILED",
      "The supplied text is invalid.",
      "Text Case Converter requires a string value.",
    );
  }

  if (request.text.length === 0) {
    throw createConverterError(
      "EMPTY_TEXT",
      "Enter or paste some text first.",
      "The input text cannot be empty.",
    );
  }

  if (
    request.text.length >
    TEXT_CASE_MAX_LENGTH
  ) {
    throw createConverterError(
      "TEXT_TOO_LONG",
      "The supplied text is too long.",
      `Text must contain no more than ${TEXT_CASE_MAX_LENGTH.toLocaleString()} characters.`,
    );
  }

  if (
    !isTextCaseType(request.caseType)
  ) {
    throw createConverterError(
      "INVALID_CASE_TYPE",
      "The selected text case is invalid.",
      "Select one of the supported conversion formats.",
    );
  }
}

export function convertTextCaseValue(
  text: string,
  caseType: TextCaseType,
): string {
  switch (caseType) {
    case "uppercase":
      return text.toLocaleUpperCase();

    case "lowercase":
      return text.toLocaleLowerCase();

    case "title-case":
      return convertToTitleCase(text);

    case "sentence-case":
      return convertToSentenceCase(text);

    case "capitalize-words":
      return capitalizeWordSegments(text);

    case "alternating-case":
      return convertToAlternatingCase(text);

    case "inverse-case":
      return convertToInverseCase(text);

    case "camel-case":
      return convertToCamelCase(text);

    case "pascal-case":
      return convertToPascalCase(text);

    case "snake-case":
      return convertToDelimitedCase(
        text,
        "_",
      );

    case "kebab-case":
      return convertToDelimitedCase(
        text,
        "-",
      );

    case "constant-case":
      return convertToDelimitedCase(
        text,
        "_",
        true,
      );

    case "dot-case":
      return convertToDelimitedCase(
        text,
        ".",
      );

    default: {
      const exhaustiveCheck: never =
        caseType;

      throw createConverterError(
        "INVALID_CASE_TYPE",
        "The selected text case is unsupported.",
        `Unsupported case type: ${String(
          exhaustiveCheck,
        )}`,
      );
    }
  }
}

export function convertTextCase(
  request: TextCaseConversionRequest,
): TextCaseConversionResult {
  validateTextCaseRequest(request);

  try {
    return {
      input: request.text,

      output: convertTextCaseValue(
        request.text,
        request.caseType,
      ),

      caseType: request.caseType,

      convertedAt:
        new Date().toISOString(),
    };
  } catch (error) {
    if (
      error instanceof
      TextCaseConverterError
    ) {
      throw error;
    }

    throw createConverterError(
      "CONVERSION_FAILED",
      "The text could not be converted.",
      "An unexpected text-processing error occurred.",
    );
  }
}

export function isTextCaseConverterError(
  error: unknown,
): error is TextCaseConverterError {
  return (
    error instanceof
    TextCaseConverterError
  );
}

export function getTextCaseConverterError(
  error: unknown,
): TextCaseConverterError {
  if (
    error instanceof
    TextCaseConverterError
  ) {
    return error;
  }

  return createConverterError(
    "CONVERSION_FAILED",
    "The text could not be converted.",
    "An unexpected text-processing error occurred.",
  );
}
