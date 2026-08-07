import type {
  JsonFormattingModeOption,
  JsonFormattingOptions,
  JsonIndentationOption,
  JsonSourceOption,
} from "@/lib/json/json-formatter-types";

export const JSON_FORMATTER_MAX_INPUT_LENGTH =
  2_000_000;

export const JSON_FORMATTER_MAX_FILE_SIZE =
  Number.POSITIVE_INFINITY;

export const JSON_FORMATTER_ACCEPTED_EXTENSIONS =
  [".json", ".txt"] as const;

export const JSON_FORMATTER_ACCEPTED_MIME_TYPES =
  [
    "application/json",
    "text/json",
    "text/plain",
    "",
  ] as const;

export const JSON_FORMATTER_FILE_ACCEPT =
  ".json,.txt,application/json,text/json,text/plain";

export const JSON_FORMATTER_FORMATTED_FILENAME =
  "formatted-json.json";

export const JSON_FORMATTER_MINIFIED_FILENAME =
  "minified-json.json";

export const JSON_FORMATTER_TEXT_FILENAME =
  "json-result.txt";

export const JSON_TREE_DEFAULT_EXPANDED_DEPTH =
  2;

export const JSON_TREE_MAX_RENDER_DEPTH =
  100;

export const JSON_TREE_INITIAL_VISIBLE_RESULTS =
  20;

export const DEFAULT_JSON_FORMATTING_OPTIONS: JsonFormattingOptions =
  {
    mode: "pretty",
    indentation: "2-spaces",
    sortKeys: false,
  };

export const JSON_SOURCE_OPTIONS: JsonSourceOption[] =
  [
    {
      value: "text",
      label: "Write or paste JSON",
      description:
        "Enter JSON directly in the editor or paste it from the clipboard.",
      icon: "📝",
    },
    {
      value: "file",
      label: "Upload JSON file",
      description:
        "Load JSON content from a supported .json or .txt file.",
      icon: "📁",
    },
  ];

export const JSON_FORMATTING_MODE_OPTIONS: JsonFormattingModeOption[] =
  [
    {
      value: "pretty",
      label: "Pretty format",
      description:
        "Add indentation and line breaks to make JSON easier to read.",
      icon: "✨",
    },
    {
      value: "minified",
      label: "Minify JSON",
      description:
        "Remove unnecessary spaces and line breaks to reduce output size.",
      icon: "📦",
    },
  ];

export const JSON_INDENTATION_OPTIONS: JsonIndentationOption[] =
  [
    {
      value: "2-spaces",
      label: "2 spaces",
      description:
        "Use two spaces for each nested JSON level.",
      preview: "··",
    },
    {
      value: "4-spaces",
      label: "4 spaces",
      description:
        "Use four spaces for each nested JSON level.",
      preview: "····",
    },
    {
      value: "tab",
      label: "Tab",
      description:
        "Use one tab character for each nested JSON level.",
      preview: "→",
    },
  ];

export const JSON_FORMATTER_SAMPLE_JSON = `{
  "name": "AM Converter Tools",
  "description": "A collection of useful browser-based tools.",
  "active": true,
  "version": 1,
  "categories": [
    {
      "name": "Text Tools",
      "tools": [
        "Word Counter",
        "Remove Duplicate Lines",
        "JSON Formatter"
      ]
    },
    {
      "name": "Image Tools",
      "tools": [
        "Image Compressor",
        "Image Resizer"
      ]
    }
  ],
  "settings": {
    "theme": "system",
    "language": "en",
    "analytics": null
  }
}`;

export const JSON_FORMATTER_STATUS_MESSAGES =
  {
    idle:
      "Enter JSON or upload a supported file to begin.",

    processing:
      "Validating and formatting the JSON content.",

    success:
      "JSON validation and formatting completed.",

    error:
      "The JSON content could not be processed.",
  } as const;

export const JSON_VALIDATION_STATUS_MESSAGES =
  {
    idle:
      "JSON has not been validated yet.",

    validating:
      "Checking JSON syntax and structure.",

    valid:
      "The supplied content is valid JSON.",

    invalid:
      "The supplied content contains invalid JSON syntax.",
  } as const;

export const JSON_FILE_STATUS_MESSAGES =
  {
    idle:
      "Choose a JSON or text file.",

    validating:
      "Checking the selected file.",

    reading:
      "Reading JSON content from the file.",

    success:
      "The file content was loaded successfully.",

    error:
      "The selected file could not be read.",
  } as const;

export const JSON_ERROR_MESSAGES =
  {
    emptyInput:
      "Enter, paste, or upload JSON content first.",

    inputTooLong:
      "The JSON content exceeds the maximum supported length.",

    invalidJson:
      "The supplied content is not valid JSON.",

    unexpectedEnd:
      "The JSON content ended before the structure was complete.",

    trailingComma:
      "A trailing comma may be present before a closing bracket or brace.",

    fileTooLarge:
      "The selected file exceeds the maximum supported size.",

    unsupportedFile:
      "Select a supported .json or .txt file.",

    fileReadFailed:
      "The selected file could not be read.",
  } as const;
