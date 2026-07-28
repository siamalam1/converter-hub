export type SlugSeparator =
  | "-"
  | "_";

export type SlugToolStatus =
  | "idle"
  | "success"
  | "error";

export type SlugCopyStatus =
  | "idle"
  | "success"
  | "error";

export type SlugDownloadStatus =
  | "idle"
  | "success"
  | "error";

export type SlugOptions = {
  separator: SlugSeparator;
  convertToLowercase: boolean;
  removeAccents: boolean;
  removeSpecialCharacters: boolean;
  preserveNumbers: boolean;
  removeStopWords: boolean;
  customStopWords: string;
  maximumLength: number;
  truncateAtWordBoundary: boolean;
};

export type SlugFormData = {
  input: string;
  options: SlugOptions;
};

export type SlugStatistics = {
  inputCharacterCount: number;
  inputWordCount: number;
  outputCharacterCount: number;
  outputWordCount: number;
  segmentCount: number;
  removedCharacterCount: number;
  removedWordCount: number;
  reductionPercentage: number;
  reachedMaximumLength: boolean;
};

export type SlugGenerationResult = {
  input: string;
  normalizedInput: string;
  slug: string;
  segments: string[];
  statistics: SlugStatistics;
  generatedAt: string;
};

export type SlugHistoryItem = {
  id: string;
  input: string;
  slug: string;
  separator: SlugSeparator;
  generatedAt: string;
};

export type SlugValidationErrorCode =
  | "EMPTY_INPUT"
  | "EMPTY_OUTPUT"
  | "INVALID_MAXIMUM_LENGTH"
  | "GENERATION_ERROR";

export type SlugValidationError = {
  code: SlugValidationErrorCode;
  message: string;
};

export type SlugGenerationSuccess = {
  success: true;
  result: SlugGenerationResult;
};

export type SlugGenerationFailure = {
  success: false;
  error: SlugValidationError;
};

export type SlugGenerationResponse =
  | SlugGenerationSuccess
  | SlugGenerationFailure;

export type SlugGeneratorState = {
  formData: SlugFormData;
  generationResult: SlugGenerationResult | null;
  history: SlugHistoryItem[];
  status: SlugToolStatus;
  errorMessage: string;
};

export type SlugOptionItem<
  TValue extends string = string,
> = {
  value: TValue;
  label: string;
  description?: string;
};

export type SlugHistoryAction =
  | {
      type: "add";
      item: SlugHistoryItem;
    }
  | {
      type: "remove";
      id: string;
    }
  | {
      type: "clear";
    };