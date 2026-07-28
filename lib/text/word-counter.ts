import {
  WORD_COUNTER_MAX_TEXT_LENGTH,
  WORD_COUNTER_READING_WORDS_PER_MINUTE,
  WORD_COUNTER_SPEAKING_WORDS_PER_MINUTE,
} from "@/lib/text/word-counter-constants";

import type {
  WordCounterAnalysis,
  WordCounterError,
  WordCounterErrorCode,
  WordCounterStatistics,
} from "@/lib/text/word-counter-types";

export class WordCounterEngineError extends Error {
  readonly code: WordCounterErrorCode;
  readonly details?: string;

  constructor(error: WordCounterError) {
    super(error.message);

    this.name = "WordCounterEngineError";
    this.code = error.code;
    this.details = error.details;
  }
}

function createWordCounterError(
  code: WordCounterErrorCode,
  message: string,
  details?: string,
): WordCounterEngineError {
  return new WordCounterEngineError({
    code,
    message,
    details,
  });
}

function normalizeLineEndings(
  text: string,
): string {
  return text.replace(/\r\n?/g, "\n");
}

function countUnicodeCharacters(
  text: string,
): number {
  return Array.from(text).length;
}

function countCharactersWithoutSpaces(
  text: string,
): number {
  return Array.from(text).filter(
    (character) =>
      !/\s/u.test(character),
  ).length;
}

function countUnicodeMatches(
  text: string,
  pattern: RegExp,
): number {
  return text.match(pattern)?.length ?? 0;
}

export function extractWordCounterWords(
  text: string,
): string[] {
  return (
    text.match(
      /[\p{L}\p{N}]+(?:['’][\p{L}\p{N}]+)*/gu,
    ) ?? []
  );
}

function normalizeWordForComparison(
  word: string,
): string {
  return word.toLocaleLowerCase();
}

function getUniqueWordCount(
  words: string[],
): number {
  return new Set(
    words.map(
      normalizeWordForComparison,
    ),
  ).size;
}

function countLines(
  text: string,
): number {
  if (text.length === 0) {
    return 0;
  }

  return normalizeLineEndings(
    text,
  ).split("\n").length;
}

function countNonEmptyLines(
  text: string,
): number {
  if (text.length === 0) {
    return 0;
  }

  return normalizeLineEndings(text)
    .split("\n")
    .filter(
      (line) =>
        line.trim().length > 0,
    ).length;
}

function countParagraphs(
  text: string,
): number {
  const trimmedText = text.trim();

  if (!trimmedText) {
    return 0;
  }

  return normalizeLineEndings(
    trimmedText,
  )
    .split(/\n\s*\n+/u)
    .filter(
      (paragraph) =>
        paragraph.trim().length > 0,
    ).length;
}

function countSentences(
  text: string,
): number {
  const trimmedText = text.trim();

  if (!trimmedText) {
    return 0;
  }

  const endings =
    trimmedText.match(
      /(?:[.!?]+|…+)(?=\s|$|["'”’)\]}])/gu,
    ) ?? [];

  if (endings.length > 0) {
    return endings.length;
  }

  return extractWordCounterWords(
    trimmedText,
  ).length > 0
    ? 1
    : 0;
}

function calculateAverageWordLength(
  words: string[],
): number {
  if (words.length === 0) {
    return 0;
  }

  const totalCharacters =
    words.reduce(
      (total, word) =>
        total +
        countUnicodeCharacters(word),
      0,
    );

  return Number(
    (
      totalCharacters /
      words.length
    ).toFixed(2),
  );
}

function calculateAverageSentenceLength(
  wordCount: number,
  sentenceCount: number,
): number {
  if (
    wordCount === 0 ||
    sentenceCount === 0
  ) {
    return 0;
  }

  return Number(
    (
      wordCount /
      sentenceCount
    ).toFixed(2),
  );
}

function getLongestWord(
  words: string[],
): string {
  if (words.length === 0) {
    return "";
  }

  return words.reduce(
    (longestWord, currentWord) => {
      const currentLength =
        countUnicodeCharacters(
          currentWord,
        );

      const longestLength =
        countUnicodeCharacters(
          longestWord,
        );

      return currentLength >
        longestLength
        ? currentWord
        : longestWord;
    },
    words[0],
  );
}

function getShortestWord(
  words: string[],
): string {
  if (words.length === 0) {
    return "";
  }

  return words.reduce(
    (shortestWord, currentWord) => {
      const currentLength =
        countUnicodeCharacters(
          currentWord,
        );

      const shortestLength =
        countUnicodeCharacters(
          shortestWord,
        );

      return currentLength <
        shortestLength
        ? currentWord
        : shortestWord;
    },
    words[0],
  );
}

function calculateEstimatedTime(
  wordCount: number,
  wordsPerMinute: number,
): number {
  if (
    wordCount <= 0 ||
    wordsPerMinute <= 0
  ) {
    return 0;
  }

  return Number(
    (
      wordCount /
      wordsPerMinute
    ).toFixed(2),
  );
}

export function validateWordCounterText(
  text: string,
): void {
  if (typeof text !== "string") {
    throw createWordCounterError(
      "ANALYSIS_FAILED",
      "The supplied content is invalid.",
      "Word Counter requires a string value.",
    );
  }

  if (text.length === 0) {
    throw createWordCounterError(
      "EMPTY_TEXT",
      "Enter, paste, or extract some text first.",
      "The text cannot be empty.",
    );
  }

  if (
    Array.from(text).length >
    WORD_COUNTER_MAX_TEXT_LENGTH
  ) {
    throw createWordCounterError(
      "TEXT_TOO_LONG",
      "The supplied text is too long.",
      `Text must contain no more than ${WORD_COUNTER_MAX_TEXT_LENGTH.toLocaleString()} characters.`,
    );
  }
}

export function calculateWordCounterStatistics(
  text: string,
): WordCounterStatistics {
  const normalizedText =
    typeof text === "string"
      ? text
      : "";

  const words =
    extractWordCounterWords(
      normalizedText,
    );

  const wordCount =
    words.length;

  const sentenceCount =
    countSentences(
      normalizedText,
    );

  return {
    words: wordCount,

    uniqueWords:
      getUniqueWordCount(words),

    characters:
      countUnicodeCharacters(
        normalizedText,
      ),

    charactersWithoutSpaces:
      countCharactersWithoutSpaces(
        normalizedText,
      ),

    letters:
      countUnicodeMatches(
        normalizedText,
        /\p{L}/gu,
      ),

    numbers:
      countUnicodeMatches(
        normalizedText,
        /\p{N}/gu,
      ),

    whitespaceCharacters:
      countUnicodeMatches(
        normalizedText,
        /\s/gu,
      ),

    sentences:
      sentenceCount,

    paragraphs:
      countParagraphs(
        normalizedText,
      ),

    lines:
      countLines(
        normalizedText,
      ),

    nonEmptyLines:
      countNonEmptyLines(
        normalizedText,
      ),

    averageWordLength:
      calculateAverageWordLength(
        words,
      ),

    averageSentenceLength:
      calculateAverageSentenceLength(
        wordCount,
        sentenceCount,
      ),

    longestWord:
      getLongestWord(words),

    shortestWord:
      getShortestWord(words),

    estimatedReadingTimeMinutes:
      calculateEstimatedTime(
        wordCount,
        WORD_COUNTER_READING_WORDS_PER_MINUTE,
      ),

    estimatedSpeakingTimeMinutes:
      calculateEstimatedTime(
        wordCount,
        WORD_COUNTER_SPEAKING_WORDS_PER_MINUTE,
      ),
  };
}

export function createEmptyWordCounterStatistics(): WordCounterStatistics {
  return {
    words: 0,
    uniqueWords: 0,
    characters: 0,
    charactersWithoutSpaces: 0,
    letters: 0,
    numbers: 0,
    whitespaceCharacters: 0,
    sentences: 0,
    paragraphs: 0,
    lines: 0,
    nonEmptyLines: 0,
    averageWordLength: 0,
    averageSentenceLength: 0,
    longestWord: "",
    shortestWord: "",
    estimatedReadingTimeMinutes: 0,
    estimatedSpeakingTimeMinutes: 0,
  };
}

export function createEmptyWordCounterAnalysis(): WordCounterAnalysis {
  return {
    statistics:
      createEmptyWordCounterStatistics(),
    keywords: [],
    analysedAt: "",
  };
}

export function analyseWordCounterText(
  text: string,
): WordCounterAnalysis {
  validateWordCounterText(text);

  try {
    return {
      statistics:
        calculateWordCounterStatistics(
          text,
        ),

      keywords: [],

      analysedAt:
        new Date().toISOString(),
    };
  } catch (error) {
    if (
      error instanceof
      WordCounterEngineError
    ) {
      throw error;
    }

    throw createWordCounterError(
      "ANALYSIS_FAILED",
      "The text could not be analysed.",
      "An unexpected text-processing error occurred.",
    );
  }
}

export function formatWordCounterTime(
  minutes: number,
): string {
  if (
    !Number.isFinite(minutes) ||
    minutes <= 0
  ) {
    return "0 min";
  }

  if (minutes < 1) {
    const seconds = Math.max(
      1,
      Math.round(minutes * 60),
    );

    return `${seconds} sec`;
  }

  if (minutes < 60) {
    return `${Number(
      minutes.toFixed(1),
    )} min`;
  }

  const hours = Math.floor(
    minutes / 60,
  );

  const remainingMinutes =
    Math.round(minutes % 60);

  if (remainingMinutes === 0) {
    return `${hours} hr`;
  }

  return `${hours} hr ${remainingMinutes} min`;
}

export function isWordCounterEngineError(
  error: unknown,
): error is WordCounterEngineError {
  return (
    error instanceof
    WordCounterEngineError
  );
}

export function getWordCounterEngineError(
  error: unknown,
): WordCounterEngineError {
  if (
    error instanceof
    WordCounterEngineError
  ) {
    return error;
  }

  return createWordCounterError(
    "ANALYSIS_FAILED",
    "The text could not be analysed.",
    "An unexpected text-processing error occurred.",
  );
}