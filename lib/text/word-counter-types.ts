import type {
  FileExtractionError,
  FileExtractionResult,
  FileExtractionStatus,
} from "@/lib/file-extractors/file-extractor-types";

export type WordCounterSource =
  | "text"
  | "document"
  | "image";

export type WordCounterStatus =
  | "idle"
  | "processing"
  | "success"
  | "error";

export type WordCounterErrorCode =
  | "EMPTY_TEXT"
  | "TEXT_TOO_LONG"
  | "INVALID_SOURCE"
  | "FILE_EXTRACTION_FAILED"
  | "ANALYSIS_FAILED";

export type WordCounterError = {
  code: WordCounterErrorCode;
  message: string;
  details?: string;
};

export type KeywordDensityItem = {
  keyword: string;
  count: number;
  density: number;
};

export type WordCounterStatistics = {
  words: number;
  uniqueWords: number;
  characters: number;
  charactersWithoutSpaces: number;
  letters: number;
  numbers: number;
  whitespaceCharacters: number;
  sentences: number;
  paragraphs: number;
  lines: number;
  nonEmptyLines: number;
  averageWordLength: number;
  averageSentenceLength: number;
  longestWord: string;
  shortestWord: string;
  estimatedReadingTimeMinutes: number;
  estimatedSpeakingTimeMinutes: number;
};

export type WordCounterAnalysis = {
  statistics: WordCounterStatistics;
  keywords: KeywordDensityItem[];
  analysedAt: string;
};

export type WordCounterState = {
  source: WordCounterSource;
  status: WordCounterStatus;
  text: string;
  analysis: WordCounterAnalysis;
  error: WordCounterError | null;
  selectedFile: File | null;
  extractionStatus: FileExtractionStatus;
  extractionResult: FileExtractionResult | null;
  extractionError: FileExtractionError | null;
};

export type WordCounterSourceOption = {
  value: WordCounterSource;
  label: string;
  description: string;
  icon: string;
};

export type KeywordDensityOptions = {
  limit: number;
  minimumWordLength: number;
  excludeStopWords: boolean;
  caseSensitive: boolean;
};

export type WordCounterInputAction =
  | "paste"
  | "sample"
  | "clear";

export type WordCounterDisplayMode =
  | "summary"
  | "details"
  | "keywords";