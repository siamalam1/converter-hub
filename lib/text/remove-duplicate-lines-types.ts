import type {
  FileExtractionError,
  FileExtractionResult,
  FileExtractionStatus,
} from "@/lib/file-extractors/file-extractor-types";

export type DuplicateLinesSource =
  | "text"
  | "document"
  | "image";

export type DuplicateLinesStatus =
  | "idle"
  | "processing"
  | "success"
  | "error";

export type DuplicateLinesSortMode =
  | "original"
  | "ascending"
  | "descending"
  | "shortest-first"
  | "longest-first";

export type DuplicateLinesKeepMode =
  | "first"
  | "last";

export type DuplicateLinesErrorCode =
  | "EMPTY_TEXT"
  | "TEXT_TOO_LONG"
  | "INVALID_SOURCE"
  | "PROCESSING_FAILED"
  | "FILE_EXTRACTION_FAILED";

export type DuplicateLinesError = {
  code: DuplicateLinesErrorCode;
  message: string;
  details?: string;
};

export type DuplicateLinesOptions = {
  caseSensitive: boolean;
  trimLines: boolean;
  ignoreRepeatedWhitespace: boolean;
  removeEmptyLines: boolean;
  keepOccurrence: DuplicateLinesKeepMode;
  sortMode: DuplicateLinesSortMode;
};

export type DuplicateLineOccurrence = {
  lineNumber: number;
  originalText: string;
};

export type DuplicateLineGroup = {
  comparisonKey: string;
  displayText: string;
  occurrenceCount: number;
  removedCount: number;
  lineNumbers: number[];
  keptLineNumber: number;
  occurrences: DuplicateLineOccurrence[];
};

export type DuplicateLinesStatistics = {
  originalLineCount: number;
  processedLineCount: number;
  uniqueLineCount: number;
  duplicateLinesRemoved: number;
  duplicateGroupCount: number;
  emptyLinesRemoved: number;
  originalCharacterCount: number;
  resultCharacterCount: number;
  characterReduction: number;
  lineReductionPercentage: number;
};

export type DuplicateLinesResult = {
  originalText: string;
  resultText: string;
  resultLines: string[];
  duplicateGroups: DuplicateLineGroup[];
  statistics: DuplicateLinesStatistics;
  options: DuplicateLinesOptions;
  processedAt: string;
};

export type DuplicateLinesState = {
  source: DuplicateLinesSource;
  status: DuplicateLinesStatus;
  inputText: string;
  resultText: string;
  result: DuplicateLinesResult | null;
  error: DuplicateLinesError | null;

  selectedFile: File | null;
  extractionStatus: FileExtractionStatus;
  extractionProgress: number;
  extractionResult: FileExtractionResult | null;
  extractionError: FileExtractionError | null;
};

export type DuplicateLinesSourceOption = {
  value: DuplicateLinesSource;
  label: string;
  description: string;
  icon: string;
};

export type DuplicateLinesSortOption = {
  value: DuplicateLinesSortMode;
  label: string;
  description: string;
};

export type DuplicateLinesKeepOption = {
  value: DuplicateLinesKeepMode;
  label: string;
  description: string;
};

export type DuplicateLinesInputAction =
  | "paste"
  | "sample"
  | "clear";

export type DuplicateLinesResultAction =
  | "copy"
  | "download"
  | "clear";