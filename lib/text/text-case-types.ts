export type TextCaseType =
  | "uppercase"
  | "lowercase"
  | "title-case"
  | "sentence-case"
  | "capitalize-words"
  | "alternating-case"
  | "inverse-case"
  | "camel-case"
  | "pascal-case"
  | "snake-case"
  | "kebab-case"
  | "constant-case"
  | "dot-case";

export type TextCaseCategory =
  | "letter-case"
  | "sentence-case"
  | "developer-case";

export type TextCaseConverterStatus =
  | "idle"
  | "success"
  | "error";

export type TextDownloadFormat =
  | "txt"
  | "md";

export type TextCaseOption = {
  type: TextCaseType;
  label: string;
  shortLabel: string;
  description: string;
  example: string;
  category: TextCaseCategory;
};

export type TextCaseConversionRequest = {
  text: string;
  caseType: TextCaseType;
};

export type TextCaseConversionResult = {
  input: string;
  output: string;
  caseType: TextCaseType;
  convertedAt: string;
};

export type TextStatistics = {
  characters: number;
  charactersWithoutSpaces: number;
  letters: number;
  numbers: number;
  words: number;
  lines: number;
  nonEmptyLines: number;
  sentences: number;
  paragraphs: number;
  whitespaceCharacters: number;
  estimatedReadingTimeMinutes: number;
  estimatedSpeakingTimeMinutes: number;
};

export type TextCaseErrorCode =
  | "EMPTY_TEXT"
  | "INVALID_CASE_TYPE"
  | "TEXT_TOO_LONG"
  | "CONVERSION_FAILED"
  | "COPY_FAILED"
  | "DOWNLOAD_FAILED";

export type TextCaseError = {
  code: TextCaseErrorCode;
  message: string;
  details?: string;
};

export type TextCaseConverterState = {
  status: TextCaseConverterStatus;
  inputText: string;
  outputText: string;
  selectedCase: TextCaseType;
  statistics: TextStatistics;
  error: TextCaseError | null;
};

export type TextCaseActionGroup = {
  category: TextCaseCategory;
  label: string;
  description: string;
  options: TextCaseOption[];
};