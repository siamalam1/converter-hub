import type {
  TextCaseActionGroup,
  TextCaseOption,
  TextCaseType,
} from "@/lib/text/text-case-types";

export const TEXT_CASE_MAX_LENGTH =
  100_000;

export const TEXT_CASE_DEFAULT_TYPE: TextCaseType =
  "uppercase";

export const TEXT_CASE_INPUT_PLACEHOLDER =
  "Type or paste your text here...";

export const TEXT_CASE_READING_WORDS_PER_MINUTE =
  200;

export const TEXT_CASE_SPEAKING_WORDS_PER_MINUTE =
  130;

export const TEXT_CASE_OPTIONS: TextCaseOption[] = [
  {
    type: "uppercase",
    label: "Uppercase",
    shortLabel: "UPPERCASE",
    description:
      "Convert every supported letter to uppercase.",
    example: "AM CONVERTER TOOLS",
    category: "letter-case",
  },
  {
    type: "lowercase",
    label: "Lowercase",
    shortLabel: "lowercase",
    description:
      "Convert every supported letter to lowercase.",
    example: "am converter tools",
    category: "letter-case",
  },
  {
    type: "title-case",
    label: "Title Case",
    shortLabel: "Title Case",
    description:
      "Capitalize important words while keeping common minor words lowercase when appropriate.",
    example: "AM Converter Tools Online Tool",
    category: "letter-case",
  },
  {
    type: "sentence-case",
    label: "Sentence case",
    shortLabel: "Sentence case",
    description:
      "Capitalize the beginning of each detected sentence.",
    example: "AM Converter Tools is useful. It saves time.",
    category: "sentence-case",
  },
  {
    type: "capitalize-words",
    label: "Capitalize Words",
    shortLabel: "Capitalize Words",
    description:
      "Capitalize the first letter of every detected word.",
    example: "AM Converter Tools Online Tool",
    category: "letter-case",
  },
  {
    type: "alternating-case",
    label: "Alternating Case",
    shortLabel: "aLtErNaTiNg",
    description:
      "Alternate alphabetic characters between lowercase and uppercase.",
    example: "aM cOnVeRtEr ToOlS",
    category: "letter-case",
  },
  {
    type: "inverse-case",
    label: "Inverse Case",
    shortLabel: "iNVERSE cASE",
    description:
      "Change lowercase letters to uppercase and uppercase letters to lowercase.",
    example: "am cONVERTER tOOLS",
    category: "letter-case",
  },
  {
    type: "camel-case",
    label: "camelCase",
    shortLabel: "camelCase",
    description:
      "Convert words into camelCase for variables and object properties.",
    example: "amConverterTools",
    category: "developer-case",
  },
  {
    type: "pascal-case",
    label: "PascalCase",
    shortLabel: "PascalCase",
    description:
      "Convert words into PascalCase for components, classes, and types.",
    example: "AMConverterTools",
    category: "developer-case",
  },
  {
    type: "snake-case",
    label: "snake_case",
    shortLabel: "snake_case",
    description:
      "Convert words to lowercase and join them with underscores.",
    example: "converter_hub_tool",
    category: "developer-case",
  },
  {
    type: "kebab-case",
    label: "kebab-case",
    shortLabel: "kebab-case",
    description:
      "Convert words to lowercase and join them with hyphens.",
    example: "am-converter-tools",
    category: "developer-case",
  },
  {
    type: "constant-case",
    label: "CONSTANT_CASE",
    shortLabel: "CONSTANT_CASE",
    description:
      "Convert words to uppercase and join them with underscores.",
    example: "CONVERTER_HUB_TOOL",
    category: "developer-case",
  },
  {
    type: "dot-case",
    label: "dot.case",
    shortLabel: "dot.case",
    description:
      "Convert words to lowercase and join them with periods.",
    example: "converter.hub.tool",
    category: "developer-case",
  },
];

export const TEXT_CASE_ACTION_GROUPS: TextCaseActionGroup[] =
  [
    {
      category: "letter-case",
      label: "Letter case",
      description:
        "Change capitalization while preserving the original text structure.",
      options: TEXT_CASE_OPTIONS.filter(
        (option) =>
          option.category ===
          "letter-case",
      ),
    },
    {
      category: "sentence-case",
      label: "Sentence formatting",
      description:
        "Format capitalization based on detected sentence boundaries.",
      options: TEXT_CASE_OPTIONS.filter(
        (option) =>
          option.category ===
          "sentence-case",
      ),
    },
    {
      category: "developer-case",
      label: "Developer formats",
      description:
        "Convert text into naming formats commonly used in programming and URLs.",
      options: TEXT_CASE_OPTIONS.filter(
        (option) =>
          option.category ===
          "developer-case",
      ),
    },
  ];

export const TEXT_CASE_OPTION_MAP =
  new Map<TextCaseType, TextCaseOption>(
    TEXT_CASE_OPTIONS.map(
      (option) => [
        option.type,
        option,
      ],
    ),
  );

export const TEXT_CASE_DOWNLOAD_FILE_NAME =
  "converted-text";

export const TEXT_CASE_LIMITS = {
  maximumLength:
    TEXT_CASE_MAX_LENGTH,
  readingWordsPerMinute:
    TEXT_CASE_READING_WORDS_PER_MINUTE,
  speakingWordsPerMinute:
    TEXT_CASE_SPEAKING_WORDS_PER_MINUTE,
} as const;
