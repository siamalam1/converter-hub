import type {
  SlugFormData,
  SlugOptionItem,
  SlugOptions,
  SlugSeparator,
} from "./slug-generator-types";

export const SLUG_INPUT_MAX_LENGTH =
  10_000;

export const SLUG_MINIMUM_LENGTH =
  1;

export const SLUG_DEFAULT_MAXIMUM_LENGTH =
  80;

export const SLUG_MAXIMUM_LENGTH =
  500;

export const SLUG_HISTORY_LIMIT =
  10;

export const SLUG_DOWNLOAD_FILENAME =
  "generated-slug.txt";

export const SLUG_SEPARATOR_OPTIONS: readonly SlugOptionItem<SlugSeparator>[] =
  [
    {
      value: "-",
      label: "Hyphen (-)",
      description:
        "Recommended for readable and SEO-friendly URLs.",
    },
    {
      value: "_",
      label: "Underscore (_)",
      description:
        "Useful for filenames, identifiers and some internal systems.",
    },
  ];

export const SLUG_COMMON_STOP_WORDS =
  [
    "a",
    "an",
    "and",
    "are",
    "as",
    "at",
    "be",
    "but",
    "by",
    "for",
    "from",
    "how",
    "if",
    "in",
    "into",
    "is",
    "it",
    "no",
    "not",
    "of",
    "on",
    "or",
    "such",
    "that",
    "the",
    "their",
    "then",
    "there",
    "these",
    "they",
    "this",
    "to",
    "was",
    "will",
    "with",
    "you",
    "your",
  ] as const;

export const SLUG_DEFAULT_OPTIONS: SlugOptions =
  {
    separator: "-",

    convertToLowercase: true,

    removeAccents: true,

    removeSpecialCharacters: true,

    preserveNumbers: true,

    removeStopWords: false,

    customStopWords: "",

    maximumLength:
      SLUG_DEFAULT_MAXIMUM_LENGTH,

    truncateAtWordBoundary: true,
  };

export function createDefaultSlugOptions(): SlugOptions {
  return {
    ...SLUG_DEFAULT_OPTIONS,
  };
}

export function createDefaultSlugFormData(): SlugFormData {
  return {
    input: "",

    options:
      createDefaultSlugOptions(),
  };
}

export const SLUG_DEFAULT_FORM_DATA =
  createDefaultSlugFormData();

export const SLUG_SAMPLE_INPUTS =
  [
    "How to Create SEO Friendly URLs",
    "The Complete Guide to Image Compression in 2026",
    "AM Converter Tools Free Online File and Image Tools",
    "10 Simple Ways to Improve Website Performance",
    "Créer des URL propres et faciles à lire",
  ] as const;
