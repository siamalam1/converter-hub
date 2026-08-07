import type {
  DuplicateLinesKeepOption,
  DuplicateLinesOptions,
  DuplicateLinesSortOption,
  DuplicateLinesSourceOption,
} from "@/lib/text/remove-duplicate-lines-types";

export const REMOVE_DUPLICATE_LINES_MAX_TEXT_LENGTH =
  1_000_000;

export const REMOVE_DUPLICATE_LINES_DOWNLOAD_FILENAME =
  "remove-duplicate-lines-result.txt";

export const DEFAULT_DUPLICATE_LINES_OPTIONS: DuplicateLinesOptions =
  {
    caseSensitive: false,
    trimLines: true,
    ignoreRepeatedWhitespace: false,
    removeEmptyLines: true,
    keepOccurrence: "first",
    sortMode: "original",
  };

export const DUPLICATE_LINES_SOURCE_OPTIONS: DuplicateLinesSourceOption[] =
  [
    {
      value: "text",
      label: "Write text",
      description:
        "Type or paste text directly and remove repeated lines.",
      icon: "📝",
    },
    {
      value: "document",
      label: "Upload document",
      description:
        "Extract text from TXT, PDF, DOCX, CSV, XLSX and other supported files.",
      icon: "📄",
    },
    {
      value: "image",
      label: "Upload image",
      description:
        "Use OCR to detect text from PNG, JPG, JPEG or WebP images.",
      icon: "🖼️",
    },
  ];

export const DUPLICATE_LINES_SORT_OPTIONS: DuplicateLinesSortOption[] =
  [
    {
      value: "original",
      label: "Original order",
      description:
        "Keep unique lines in their original document order.",
    },
    {
      value: "ascending",
      label: "A to Z",
      description:
        "Sort the final lines alphabetically in ascending order.",
    },
    {
      value: "descending",
      label: "Z to A",
      description:
        "Sort the final lines alphabetically in descending order.",
    },
    {
      value: "shortest-first",
      label: "Shortest first",
      description:
        "Place shorter lines before longer lines.",
    },
    {
      value: "longest-first",
      label: "Longest first",
      description:
        "Place longer lines before shorter lines.",
    },
  ];

export const DUPLICATE_LINES_KEEP_OPTIONS: DuplicateLinesKeepOption[] =
  [
    {
      value: "first",
      label: "Keep first occurrence",
      description:
        "Preserve the first matching line and remove later duplicates.",
    },
    {
      value: "last",
      label: "Keep last occurrence",
      description:
        "Preserve the final matching line and remove earlier duplicates.",
    },
  ];

export const REMOVE_DUPLICATE_LINES_SAMPLE_TEXT = `AM Converter Tools
Word Counter
Remove Duplicate Lines
AM Converter Tools
Text Tools
word counter
Remove Duplicate Lines
JSON Formatter

Text Tools
AM Converter Tools`;

export const DUPLICATE_LINES_OPTION_DESCRIPTIONS =
  {
    caseSensitive:
      "Treat uppercase and lowercase versions as different lines.",

    trimLines:
      "Remove spaces and tabs from the beginning and end of each line before comparison.",

    ignoreRepeatedWhitespace:
      "Treat repeated spaces and tabs inside a line as a single space.",

    removeEmptyLines:
      "Exclude blank or whitespace-only lines from the final result.",
  } as const;

export const DUPLICATE_LINES_STATUS_MESSAGES =
  {
    idle:
      "Add text or upload a supported file to begin.",

    processing:
      "Checking lines and removing duplicate occurrences.",

    success:
      "Duplicate-line processing completed.",

    error:
      "The text could not be processed.",
  } as const;
