import {
  SLUG_COMMON_STOP_WORDS,
  SLUG_HISTORY_LIMIT,
  SLUG_MAXIMUM_LENGTH,
  SLUG_MINIMUM_LENGTH,
} from "./slug-generator-constants";

import type {
  SlugFormData,
  SlugGenerationResponse,
  SlugGenerationResult,
  SlugHistoryItem,
  SlugOptions,
  SlugStatistics,
} from "./slug-generator-types";

function normalizeWhitespace(
  value: string,
): string {
  return value
    .replace(/\s+/gu, " ")
    .trim();
}

function removeDiacritics(
  value: string,
): string {
  return value
    .normalize("NFKD")
    .replace(/\p{M}+/gu, "");
}

function normalizeCommonSymbols(
  value: string,
): string {
  return value
    .replace(/&/gu, " and ")
    .replace(/\+/gu, " plus ")
    .replace(/@/gu, " at ");
}

function removeApostrophes(
  value: string,
): string {
  return value.replace(
    /['’‘`´]/gu,
    "",
  );
}

function removeNumbers(
  value: string,
): string {
  return value.replace(
    /\p{N}+/gu,
    " ",
  );
}

function removeSpecialCharacters(
  value: string,
): string {
  return value.replace(
    /[^\p{L}\p{N}\s_-]+/gu,
    " ",
  );
}

function replaceUnsafeCharacters(
  value: string,
): string {
  return value.replace(
    /[^\p{L}\p{N}\s&+@_-]+/gu,
    " ",
  );
}

function parseCustomStopWords(
  value: string,
  removeAccentsOption: boolean,
): string[] {
  return value
    .split(/[\s,;|]+/gu)
    .map((word) => {
      const normalizedWord =
        removeAccentsOption
          ? removeDiacritics(word)
          : word;

      return normalizedWord
        .toLocaleLowerCase()
        .trim();
    })
    .filter(Boolean);
}

function createStopWordSet(
  options: SlugOptions,
): Set<string> {
  const stopWords = new Set<string>();

  if (options.removeStopWords) {
    for (
      const word of
      SLUG_COMMON_STOP_WORDS
    ) {
      stopWords.add(word);
    }
  }

  for (
    const word of
    parseCustomStopWords(
      options.customStopWords,
      options.removeAccents,
    )
  ) {
    stopWords.add(word);
  }

  return stopWords;
}

function splitIntoSegments(
  value: string,
): string[] {
  return value
    .split(/[\s_-]+/gu)
    .map((segment) =>
      segment.trim(),
    )
    .filter(Boolean);
}

function filterStopWords(
  segments: string[],
  stopWords: Set<string>,
): string[] {
  if (stopWords.size === 0) {
    return segments;
  }

  return segments.filter(
    (segment) =>
      !stopWords.has(
        segment.toLocaleLowerCase(),
      ),
  );
}

function truncateSlugAtBoundary(
  segments: string[],
  separator: string,
  maximumLength: number,
): string {
  const acceptedSegments: string[] =
    [];

  for (
    const segment of segments
  ) {
    const candidate = [
      ...acceptedSegments,
      segment,
    ].join(separator);

    if (
      candidate.length <=
      maximumLength
    ) {
      acceptedSegments.push(
        segment,
      );

      continue;
    }

    if (
      acceptedSegments.length === 0
    ) {
      return segment.slice(
        0,
        maximumLength,
      );
    }

    break;
  }

  return acceptedSegments.join(
    separator,
  );
}

function removeTrailingSeparator(
  value: string,
  separator: string,
): string {
  if (
    !value.endsWith(separator)
  ) {
    return value;
  }

  return value
    .slice(
      0,
      -separator.length,
    )
    .replace(
      /[-_]+$/gu,
      "",
    );
}

function applyMaximumLength(
  segments: string[],
  options: SlugOptions,
): string {
  const completeSlug =
    segments.join(
      options.separator,
    );

  if (
    completeSlug.length <=
    options.maximumLength
  ) {
    return completeSlug;
  }

  if (
    options.truncateAtWordBoundary
  ) {
    return truncateSlugAtBoundary(
      segments,
      options.separator,
      options.maximumLength,
    );
  }

  return removeTrailingSeparator(
    completeSlug.slice(
      0,
      options.maximumLength,
    ),
    options.separator,
  );
}

function countWords(
  value: string,
): number {
  const matches =
    value.match(
      /[\p{L}\p{N}]+/gu,
    );

  return matches?.length ?? 0;
}

function calculateReductionPercentage(
  inputLength: number,
  outputLength: number,
): number {
  if (inputLength === 0) {
    return 0;
  }

  const reduction =
    ((inputLength -
      outputLength) /
      inputLength) *
    100;

  return Math.max(
    0,
    Number(
      reduction.toFixed(1),
    ),
  );
}

function createSlugStatistics(
  originalInput: string,
  slug: string,
  segments: string[],
  maximumLength: number,
): SlugStatistics {
  const normalizedInput =
    normalizeWhitespace(
      originalInput,
    );

  const inputCharacterCount =
    normalizedInput.length;

  const outputCharacterCount =
    slug.length;

  const inputWordCount =
    countWords(
      normalizedInput,
    );

  const outputWordCount =
    segments.length;

  return {
    inputCharacterCount,

    inputWordCount,

    outputCharacterCount,

    outputWordCount,

    segmentCount:
      segments.length,

    removedCharacterCount:
      Math.max(
        0,
        inputCharacterCount -
          outputCharacterCount,
      ),

    removedWordCount:
      Math.max(
        0,
        inputWordCount -
          outputWordCount,
      ),

    reductionPercentage:
      calculateReductionPercentage(
        inputCharacterCount,
        outputCharacterCount,
      ),

    reachedMaximumLength:
      outputCharacterCount >=
      maximumLength,
  };
}

export function normalizeSlugInput(
  input: string,
  options: SlugOptions,
): string {
  let normalizedValue =
    normalizeWhitespace(
      input,
    );

  if (options.removeAccents) {
    normalizedValue =
      removeDiacritics(
        normalizedValue,
      );
  }

  normalizedValue =
    removeApostrophes(
      normalizedValue,
    );

  if (
    options.removeSpecialCharacters
  ) {
    normalizedValue =
      removeSpecialCharacters(
        normalizedValue,
      );
  } else {
    normalizedValue =
      normalizeCommonSymbols(
        replaceUnsafeCharacters(
          normalizedValue,
        ),
      );
  }

  if (
    !options.preserveNumbers
  ) {
    normalizedValue =
      removeNumbers(
        normalizedValue,
      );
  }

  normalizedValue =
    normalizeWhitespace(
      normalizedValue,
    );

  if (
    options.convertToLowercase
  ) {
    normalizedValue =
      normalizedValue.toLocaleLowerCase();
  }

  return normalizedValue;
}

export function createSlug(
  input: string,
  options: SlugOptions,
): string {
  const normalizedInput =
    normalizeSlugInput(
      input,
      options,
    );

  const stopWords =
    createStopWordSet(
      options,
    );

  const segments =
    filterStopWords(
      splitIntoSegments(
        normalizedInput,
      ),
      stopWords,
    );

  return applyMaximumLength(
    segments,
    options,
  );
}

export function generateSlug(
  formData: SlugFormData,
): SlugGenerationResponse {
  try {
    const input =
      formData.input.trim();

    if (!input) {
      return {
        success: false,

        error: {
          code:
            "EMPTY_INPUT",

          message:
            "Enter text before generating a slug.",
        },
      };
    }

    const maximumLength =
      Number(
        formData.options
          .maximumLength,
      );

    if (
      !Number.isInteger(
        maximumLength,
      ) ||
      maximumLength <
        SLUG_MINIMUM_LENGTH ||
      maximumLength >
        SLUG_MAXIMUM_LENGTH
    ) {
      return {
        success: false,

        error: {
          code:
            "INVALID_MAXIMUM_LENGTH",

          message: `Maximum length must be an integer between ${SLUG_MINIMUM_LENGTH} and ${SLUG_MAXIMUM_LENGTH}.`,
        },
      };
    }

    const normalizedInput =
      normalizeSlugInput(
        input,
        formData.options,
      );

    const slug =
      createSlug(
        input,
        formData.options,
      );

    if (!slug) {
      return {
        success: false,

        error: {
          code:
            "EMPTY_OUTPUT",

          message:
            "The selected options removed every usable character. Change the input or options and try again.",
        },
      };
    }

    const segments =
      slug.split(
        formData.options
          .separator,
      )
        .map((segment) =>
          segment.trim(),
        )
        .filter(Boolean);

    const result: SlugGenerationResult =
      {
        input,

        normalizedInput,

        slug,

        segments,

        statistics:
          createSlugStatistics(
            input,
            slug,
            segments,
            maximumLength,
          ),

        generatedAt:
          new Date().toISOString(),
      };

    return {
      success: true,
      result,
    };
  } catch {
    return {
      success: false,

      error: {
        code:
          "GENERATION_ERROR",

        message:
          "An unexpected error occurred while generating the slug.",
      },
    };
  }
}

export function createSlugHistoryItem(
  result: SlugGenerationResult,
  separator: SlugOptions["separator"],
): SlugHistoryItem {
  return {
    id: `${result.generatedAt}-${result.slug}`,

    input:
      result.input,

    slug:
      result.slug,

    separator,

    generatedAt:
      result.generatedAt,
  };
}

export function addSlugHistoryItem(
  history: SlugHistoryItem[],
  item: SlugHistoryItem,
): SlugHistoryItem[] {
  const historyWithoutDuplicate =
    history.filter(
      (historyItem) =>
        historyItem.slug !==
        item.slug,
    );

  return [
    item,
    ...historyWithoutDuplicate,
  ].slice(
    0,
    SLUG_HISTORY_LIMIT,
  );
}