import {
  DEFAULT_KEYWORD_DENSITY_OPTIONS,
  WORD_COUNTER_MAX_KEYWORD_LIMIT,
  WORD_COUNTER_MINIMUM_KEYWORD_LENGTH,
  WORD_COUNTER_STOP_WORDS,
} from "@/lib/text/word-counter-constants";

import {
  extractWordCounterWords,
} from "@/lib/text/word-counter";

import type {
  KeywordDensityItem,
  KeywordDensityOptions,
} from "@/lib/text/word-counter-types";

type KeywordFrequencyRecord = {
  keyword: string;
  normalizedKeyword: string;
  count: number;
  firstIndex: number;
};

function normalizeKeywordLimit(
  limit: number,
): number {
  if (!Number.isFinite(limit)) {
    return (
      DEFAULT_KEYWORD_DENSITY_OPTIONS.limit
    );
  }

  return Math.min(
    WORD_COUNTER_MAX_KEYWORD_LIMIT,
    Math.max(
      1,
      Math.floor(limit),
    ),
  );
}

function normalizeMinimumWordLength(
  minimumWordLength: number,
): number {
  if (
    !Number.isFinite(
      minimumWordLength,
    )
  ) {
    return (
      WORD_COUNTER_MINIMUM_KEYWORD_LENGTH
    );
  }

  return Math.max(
    1,
    Math.floor(
      minimumWordLength,
    ),
  );
}

function normalizeKeywordOptions(
  options?: Partial<KeywordDensityOptions>,
): KeywordDensityOptions {
  return {
    limit:
      normalizeKeywordLimit(
        options?.limit ??
          DEFAULT_KEYWORD_DENSITY_OPTIONS.limit,
      ),

    minimumWordLength:
      normalizeMinimumWordLength(
        options?.minimumWordLength ??
          DEFAULT_KEYWORD_DENSITY_OPTIONS.minimumWordLength,
      ),

    excludeStopWords:
      options?.excludeStopWords ??
      DEFAULT_KEYWORD_DENSITY_OPTIONS.excludeStopWords,

    caseSensitive:
      options?.caseSensitive ??
      DEFAULT_KEYWORD_DENSITY_OPTIONS.caseSensitive,
  };
}

function getUnicodeCharacterLength(
  value: string,
): number {
  return Array.from(value).length;
}

function normalizeWord(
  word: string,
  caseSensitive: boolean,
): string {
  return caseSensitive
    ? word
    : word.toLocaleLowerCase();
}

function isStopWord(
  word: string,
): boolean {
  return WORD_COUNTER_STOP_WORDS.has(
    word.toLocaleLowerCase(),
  );
}

function calculateDensity(
  count: number,
  totalEligibleWords: number,
): number {
  if (
    count <= 0 ||
    totalEligibleWords <= 0
  ) {
    return 0;
  }

  return Number(
    (
      (count /
        totalEligibleWords) *
      100
    ).toFixed(2),
  );
}

function buildKeywordFrequencyMap(
  words: string[],
  options: KeywordDensityOptions,
): Map<string, KeywordFrequencyRecord> {
  const frequencyMap =
    new Map<
      string,
      KeywordFrequencyRecord
    >();

  let eligibleWordIndex = 0;

  for (const word of words) {
    const normalizedKeyword =
      normalizeWord(
        word,
        options.caseSensitive,
      );

    if (
      getUnicodeCharacterLength(
        normalizedKeyword,
      ) <
      options.minimumWordLength
    ) {
      continue;
    }

    if (
      options.excludeStopWords &&
      isStopWord(
        normalizedKeyword,
      )
    ) {
      continue;
    }

    const existingRecord =
      frequencyMap.get(
        normalizedKeyword,
      );

    if (existingRecord) {
      existingRecord.count += 1;
    } else {
      frequencyMap.set(
        normalizedKeyword,
        {
          keyword: options.caseSensitive
            ? word
            : normalizedKeyword,

          normalizedKeyword,

          count: 1,

          firstIndex:
            eligibleWordIndex,
        },
      );
    }

    eligibleWordIndex += 1;
  }

  return frequencyMap;
}

function countEligibleWords(
  words: string[],
  options: KeywordDensityOptions,
): number {
  return words.filter((word) => {
    const normalizedKeyword =
      normalizeWord(
        word,
        options.caseSensitive,
      );

    if (
      getUnicodeCharacterLength(
        normalizedKeyword,
      ) <
      options.minimumWordLength
    ) {
      return false;
    }

    if (
      options.excludeStopWords &&
      isStopWord(
        normalizedKeyword,
      )
    ) {
      return false;
    }

    return true;
  }).length;
}

export function calculateKeywordDensity(
  text: string,
  options?: Partial<KeywordDensityOptions>,
): KeywordDensityItem[] {
  if (
    typeof text !== "string" ||
    text.trim().length === 0
  ) {
    return [];
  }

  const normalizedOptions =
    normalizeKeywordOptions(
      options,
    );

  const words =
    extractWordCounterWords(text);

  if (words.length === 0) {
    return [];
  }

  const totalEligibleWords =
    countEligibleWords(
      words,
      normalizedOptions,
    );

  if (totalEligibleWords === 0) {
    return [];
  }

  const frequencyMap =
    buildKeywordFrequencyMap(
      words,
      normalizedOptions,
    );

  return Array.from(
    frequencyMap.values(),
  )
    .sort((firstItem, secondItem) => {
      if (
        secondItem.count !==
        firstItem.count
      ) {
        return (
          secondItem.count -
          firstItem.count
        );
      }

      if (
        firstItem.firstIndex !==
        secondItem.firstIndex
      ) {
        return (
          firstItem.firstIndex -
          secondItem.firstIndex
        );
      }

      return firstItem.normalizedKeyword.localeCompare(
        secondItem.normalizedKeyword,
      );
    })
    .slice(
      0,
      normalizedOptions.limit,
    )
    .map((record) => ({
      keyword: record.keyword,

      count: record.count,

      density:
        calculateDensity(
          record.count,
          totalEligibleWords,
        ),
    }));
}

export function getKeywordFrequency(
  text: string,
  keyword: string,
  caseSensitive = false,
): number {
  if (
    typeof text !== "string" ||
    typeof keyword !== "string" ||
    keyword.trim().length === 0
  ) {
    return 0;
  }

  const normalizedTarget =
    normalizeWord(
      keyword.trim(),
      caseSensitive,
    );

  return extractWordCounterWords(
    text,
  ).filter(
    (word) =>
      normalizeWord(
        word,
        caseSensitive,
      ) === normalizedTarget,
  ).length;
}

export function getKeywordDensityPercentage(
  text: string,
  keyword: string,
  caseSensitive = false,
): number {
  if (
    typeof text !== "string" ||
    typeof keyword !== "string" ||
    keyword.trim().length === 0
  ) {
    return 0;
  }

  const words =
    extractWordCounterWords(text);

  if (words.length === 0) {
    return 0;
  }

  const frequency =
    getKeywordFrequency(
      text,
      keyword,
      caseSensitive,
    );

  return calculateDensity(
    frequency,
    words.length,
  );
}

export function getUniqueKeywords(
  text: string,
  caseSensitive = false,
): string[] {
  if (
    typeof text !== "string" ||
    text.trim().length === 0
  ) {
    return [];
  }

  const uniqueKeywordMap =
    new Map<string, string>();

  for (
    const word of
    extractWordCounterWords(text)
  ) {
    const normalizedWord =
      normalizeWord(
        word,
        caseSensitive,
      );

    if (
      !uniqueKeywordMap.has(
        normalizedWord,
      )
    ) {
      uniqueKeywordMap.set(
        normalizedWord,
        caseSensitive
          ? word
          : normalizedWord,
      );
    }
  }

  return Array.from(
    uniqueKeywordMap.values(),
  );
}