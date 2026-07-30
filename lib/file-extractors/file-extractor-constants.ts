import type {
  SupportedFileDefinition,
  SupportedFileExtension,
} from "@/lib/file-extractors/file-extractor-types";

export const FILE_SIZE_ONE_MEGABYTE =
  1024 * 1024;

export const MAX_PLAIN_TEXT_FILE_SIZE =
  10 * FILE_SIZE_ONE_MEGABYTE;

export const MAX_PDF_FILE_SIZE =
  25 * FILE_SIZE_ONE_MEGABYTE;

export const MAX_DOCUMENT_FILE_SIZE =
  20 * FILE_SIZE_ONE_MEGABYTE;

export const MAX_SPREADSHEET_FILE_SIZE =
  20 * FILE_SIZE_ONE_MEGABYTE;

export const MAX_IMAGE_FILE_SIZE =
  15 * FILE_SIZE_ONE_MEGABYTE;

export const MAX_OCR_IMAGE_DIMENSION =
  16_384;

export const MAX_OCR_IMAGE_PIXELS =
  40_000_000;

export const DEFAULT_OCR_LANGUAGE =
  "eng";

export const PLAIN_TEXT_EXTENSIONS = [
  "txt",
  "md",
  "csv",
  "json",
  "xml",
  "html",
  "htm",
  "css",
  "js",
  "jsx",
  "ts",
  "tsx",
] as const satisfies readonly SupportedFileExtension[];

export const PDF_EXTENSIONS = [
  "pdf",
] as const satisfies readonly SupportedFileExtension[];

export const DOCUMENT_EXTENSIONS = [
  "docx",
] as const satisfies readonly SupportedFileExtension[];

export const SPREADSHEET_EXTENSIONS = [
  "xlsx",
  "xls",
  "csv",
] as const satisfies readonly SupportedFileExtension[];

export const IMAGE_EXTENSIONS = [
  "png",
  "jpg",
  "jpeg",
  "webp",
] as const satisfies readonly SupportedFileExtension[];

export const SUPPORTED_FILE_DEFINITIONS: SupportedFileDefinition[] =
  [
    {
      category: "plain-text",
      extensions:
        PLAIN_TEXT_EXTENSIONS,
      mimeTypes: [
        "text/plain",
        "text/markdown",
        "text/csv",
        "application/json",
        "application/xml",
        "text/xml",
        "text/html",
        "text/css",
        "text/javascript",
        "application/javascript",
      ],
      maximumSizeBytes:
        MAX_PLAIN_TEXT_FILE_SIZE,
      description:
        "Plain text, Markdown, CSV, JSON, XML, HTML, CSS, JavaScript, and TypeScript files.",
    },
    {
      category: "pdf",
      extensions:
        PDF_EXTENSIONS,
      mimeTypes: [
        "application/pdf",
      ],
      maximumSizeBytes:
        MAX_PDF_FILE_SIZE,
      description:
        "PDF documents containing selectable text.",
    },
    {
      category: "document",
      extensions:
        DOCUMENT_EXTENSIONS,
      mimeTypes: [
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      ],
      maximumSizeBytes:
        MAX_DOCUMENT_FILE_SIZE,
      description:
        "Microsoft Word DOCX documents.",
    },
    {
      category: "spreadsheet",
      extensions:
        SPREADSHEET_EXTENSIONS,
      mimeTypes: [
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        "application/vnd.ms-excel",
        "text/csv",
      ],
      maximumSizeBytes:
        MAX_SPREADSHEET_FILE_SIZE,
      description:
        "Microsoft Excel and CSV spreadsheets.",
    },
    {
      category: "image",
      extensions:
        IMAGE_EXTENSIONS,
      mimeTypes: [
        "image/png",
        "image/jpeg",
        "image/webp",
      ],
      maximumSizeBytes:
        MAX_IMAGE_FILE_SIZE,
      description:
        "PNG, JPG, JPEG, and WebP images containing readable text.",
    },
  ];

export const SUPPORTED_FILE_EXTENSIONS =
  Array.from(
    new Set(
      SUPPORTED_FILE_DEFINITIONS.flatMap(
        (definition) =>
          definition.extensions,
      ),
    ),
  );

export const SUPPORTED_FILE_MIME_TYPES =
  Array.from(
    new Set(
      SUPPORTED_FILE_DEFINITIONS.flatMap(
        (definition) =>
          definition.mimeTypes,
      ),
    ),
  );

export const WORD_COUNTER_FILE_ACCEPT =
  [
    ".txt",
    ".md",
    ".csv",
    ".json",
    ".xml",
    ".html",
    ".htm",
    ".css",
    ".js",
    ".jsx",
    ".ts",
    ".tsx",
    ".pdf",
    ".docx",
    ".xlsx",
    ".xls",
    ".png",
    ".jpg",
    ".jpeg",
    ".webp",
  ].join(",");

export const FILE_EXTRACTION_MESSAGES = {
  validating:
    "Validating the selected file...",
  reading:
    "Reading the selected file...",
  extracting:
    "Extracting text from the file...",
  ocr:
    "Recognizing text inside the image...",
  success:
    "Text extraction completed.",
  noText:
    "No readable text was found in this file.",
  unsupported:
    "This file type is not supported.",
  failed:
    "The file text could not be extracted.",
} as const;

export const FILE_EXTRACTION_LIMITS = {
  plainText:
    MAX_PLAIN_TEXT_FILE_SIZE,
  pdf:
    MAX_PDF_FILE_SIZE,
  document:
    MAX_DOCUMENT_FILE_SIZE,
  spreadsheet:
    MAX_SPREADSHEET_FILE_SIZE,
  image:
    MAX_IMAGE_FILE_SIZE,
} as const;
