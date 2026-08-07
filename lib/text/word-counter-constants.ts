import type {
  KeywordDensityOptions,
  WordCounterSourceOption,
} from "@/lib/text/word-counter-types";

export const WORD_COUNTER_MAX_TEXT_LENGTH =
  500_000;

export const WORD_COUNTER_READING_WORDS_PER_MINUTE =
  200;

export const WORD_COUNTER_SPEAKING_WORDS_PER_MINUTE =
  130;

export const WORD_COUNTER_DEFAULT_KEYWORD_LIMIT =
  15;

export const WORD_COUNTER_MAX_KEYWORD_LIMIT =
  50;

export const WORD_COUNTER_MINIMUM_KEYWORD_LENGTH =
  2;

export const WORD_COUNTER_INPUT_PLACEHOLDER =
  "Type or paste your text here, or upload a supported document or image...";

export const WORD_COUNTER_SAMPLE_TEXT =
  `AM Converter Tools helps users analyse text quickly and accurately.

This Word Counter measures words, characters, sentences, paragraphs, lines, reading time, speaking time, and keyword density. Users can type text directly or extract text from supported documents and images.`;

export const WORD_COUNTER_SOURCE_OPTIONS: WordCounterSourceOption[] =
  [
    {
      value: "text",
      label: "Write text",
      description:
        "Type, paste, or edit text directly in the browser.",
      icon: "✍️",
    },
    {
      value: "document",
      label: "Upload document",
      description:
        "Extract text from supported documents and spreadsheets.",
      icon: "📄",
    },
    {
      value: "image",
      label: "Upload image",
      description:
        "Use OCR to detect text inside an image.",
      icon: "🖼️",
    },
  ];

export const DEFAULT_KEYWORD_DENSITY_OPTIONS: KeywordDensityOptions =
  {
    limit:
      WORD_COUNTER_DEFAULT_KEYWORD_LIMIT,
    minimumWordLength:
      WORD_COUNTER_MINIMUM_KEYWORD_LENGTH,
    excludeStopWords: true,
    caseSensitive: false,
  };

export const WORD_COUNTER_STOP_WORDS =
  new Set([
    "a",
    "an",
    "and",
    "are",
    "as",
    "at",
    "be",
    "been",
    "but",
    "by",
    "can",
    "could",
    "did",
    "do",
    "does",
    "for",
    "from",
    "had",
    "has",
    "have",
    "he",
    "her",
    "hers",
    "him",
    "his",
    "how",
    "i",
    "if",
    "in",
    "into",
    "is",
    "it",
    "its",
    "may",
    "me",
    "more",
    "most",
    "my",
    "no",
    "not",
    "of",
    "on",
    "or",
    "our",
    "ours",
    "she",
    "should",
    "so",
    "some",
    "such",
    "than",
    "that",
    "the",
    "their",
    "theirs",
    "them",
    "then",
    "there",
    "these",
    "they",
    "this",
    "those",
    "to",
    "too",
    "up",
    "us",
    "was",
    "we",
    "were",
    "what",
    "when",
    "where",
    "which",
    "who",
    "why",
    "will",
    "with",
    "would",
    "you",
    "your",
    "yours",
  ]);

export const WORD_COUNTER_LIMITS = {
  maximumTextLength:
    WORD_COUNTER_MAX_TEXT_LENGTH,
  readingWordsPerMinute:
    WORD_COUNTER_READING_WORDS_PER_MINUTE,
  speakingWordsPerMinute:
    WORD_COUNTER_SPEAKING_WORDS_PER_MINUTE,
  defaultKeywordLimit:
    WORD_COUNTER_DEFAULT_KEYWORD_LIMIT,
  maximumKeywordLimit:
    WORD_COUNTER_MAX_KEYWORD_LIMIT,
  minimumKeywordLength:
    WORD_COUNTER_MINIMUM_KEYWORD_LENGTH,
} as const;
