import {
  TEXT_CASE_READING_WORDS_PER_MINUTE,
  TEXT_CASE_SPEAKING_WORDS_PER_MINUTE,
} from "@/lib/text/text-case-constants";

import type {
  TextStatistics,
} from "@/lib/text/text-case-types";

function countUnicodeMatches(
  text: string,
  pattern: RegExp,
): number {
  return text.match(pattern)?.length ?? 0;
}

function countCharacters(
  text: string,
): number {
  /*
   * Array.from() counts Unicode code points more accurately than
   * String.length for characters represented by surrogate pairs.
   */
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

function countLetters(
  text: string,
): number {
  return countUnicodeMatches(
    text,
    /\p{L}/gu,
  );
}

function countNumbers(
  text: string,
): number {
  return countUnicodeMatches(
    text,
    /\p{N}/gu,
  );
}

function countWhitespaceCharacters(
  text: string,
): number {
  return countUnicodeMatches(
    text,
    /\s/gu,
  );
}

export function extractStatisticsWords(
  text: string,
): string[] {
  /*
   * This detects words containing Unicode letters or numbers.
   * Apostrophes within words are preserved:
   *
   * don't
   * user’s
   */
  return (
    text.match(
      /[\p{L}\p{N}]+(?:['’][\p{L}\p{N}]+)*/gu,
    ) ?? []
  );
}

function countWords(
  text: string,
): number {
  return extractStatisticsWords(
    text,
  ).length;
}

function normalizeLineEndings(
  text: string,
): string {
  return text.replace(
    /\r\n?/g,
    "\n",
  );
}

function countLines(
  text: string,
): number {
  if (text.length === 0) {
    return 0;
  }

  return (
    normalizeLineEndings(text).split(
      "\n",
    ).length
  );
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

  /*
   * One or more blank lines separate paragraphs.
   */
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

  /*
   * Count sentence-ending punctuation groups:
   *
   * .
   * !
   * ?
   * …
   *
   * Multiple marks such as ?! or ... count as one ending.
   */
  const punctuationEndings =
    trimmedText.match(
      /(?:[.!?]+|…+)(?=\s|$|["'”’)\]}])/gu,
    ) ?? [];

  if (punctuationEndings.length > 0) {
    return punctuationEndings.length;
  }

  /*
   * Text without terminal punctuation is treated as one sentence
   * when it contains at least one word.
   */
  return countWords(trimmedText) > 0
    ? 1
    : 0;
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

export function calculateTextStatistics(
  text: string,
): TextStatistics {
  const normalizedText =
    typeof text === "string"
      ? text
      : "";

  const words =
    countWords(normalizedText);

  return {
    characters:
      countCharacters(
        normalizedText,
      ),

    charactersWithoutSpaces:
      countCharactersWithoutSpaces(
        normalizedText,
      ),

    letters:
      countLetters(
        normalizedText,
      ),

    numbers:
      countNumbers(
        normalizedText,
      ),

    words,

    lines:
      countLines(
        normalizedText,
      ),

    nonEmptyLines:
      countNonEmptyLines(
        normalizedText,
      ),

    sentences:
      countSentences(
        normalizedText,
      ),

    paragraphs:
      countParagraphs(
        normalizedText,
      ),

    whitespaceCharacters:
      countWhitespaceCharacters(
        normalizedText,
      ),

    estimatedReadingTimeMinutes:
      calculateEstimatedTime(
        words,
        TEXT_CASE_READING_WORDS_PER_MINUTE,
      ),

    estimatedSpeakingTimeMinutes:
      calculateEstimatedTime(
        words,
        TEXT_CASE_SPEAKING_WORDS_PER_MINUTE,
      ),
  };
}

export function getEmptyTextStatistics(): TextStatistics {
  return {
    characters: 0,
    charactersWithoutSpaces: 0,
    letters: 0,
    numbers: 0,
    words: 0,
    lines: 0,
    nonEmptyLines: 0,
    sentences: 0,
    paragraphs: 0,
    whitespaceCharacters: 0,
    estimatedReadingTimeMinutes: 0,
    estimatedSpeakingTimeMinutes: 0,
  };
}

export function formatEstimatedTime(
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
    const roundedMinutes =
      Number(minutes.toFixed(1));

    return `${roundedMinutes} min`;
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