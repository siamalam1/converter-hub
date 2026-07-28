export type JsonPrimitive =
  | string
  | number
  | boolean
  | null;

export type JsonObject = {
  [key: string]: JsonValue;
};

export type JsonArray =
  JsonValue[];

export type JsonValue =
  | JsonPrimitive
  | JsonObject
  | JsonArray;

export type JsonRootType =
  | "object"
  | "array"
  | "string"
  | "number"
  | "boolean"
  | "null";

export type JsonFormattingMode =
  | "pretty"
  | "minified";

export type JsonIndentationMode =
  | "2-spaces"
  | "4-spaces"
  | "tab";

export type JsonFormattingOptions = {
  mode: JsonFormattingMode;
  indentation: JsonIndentationMode;
  sortKeys: boolean;
};

export type JsonValidationStatus =
  | "idle"
  | "validating"
  | "valid"
  | "invalid";

export type JsonToolStatus =
  | "idle"
  | "processing"
  | "success"
  | "error";

export type JsonFileReadStatus =
  | "idle"
  | "validating"
  | "reading"
  | "success"
  | "error";

export type JsonValidationErrorCode =
  | "EMPTY_INPUT"
  | "INPUT_TOO_LONG"
  | "INVALID_JSON"
  | "UNEXPECTED_TOKEN"
  | "UNEXPECTED_END"
  | "INVALID_NUMBER"
  | "INVALID_STRING"
  | "TRAILING_COMMA"
  | "PARSING_FAILED";

export type JsonValidationError = {
  code: JsonValidationErrorCode;
  message: string;
  details?: string;
  position?: number;
  line?: number;
  column?: number;
  snippet?: string;
  pointerLine?: string;
};

export type JsonParserSuccess = {
  success: true;
  value: JsonValue;
  normalizedInput: string;
  rootType: JsonRootType;
};

export type JsonParserFailure = {
  success: false;
  normalizedInput: string;
  error: JsonValidationError;
};

export type JsonParserResult =
  | JsonParserSuccess
  | JsonParserFailure;

export type JsonStatisticsResult = {
  rootType: JsonRootType;

  totalKeys: number;
  totalValues: number;

  objectCount: number;
  arrayCount: number;

  stringCount: number;
  numberCount: number;
  booleanCount: number;
  nullCount: number;

  maximumDepth: number;

  inputCharacterCount: number;
  formattedCharacterCount: number;
  minifiedCharacterCount: number;

  inputLineCount: number;
  formattedLineCount: number;
  minifiedLineCount: number;

  characterDifference: number;
  compressionPercentage: number;
};

export type JsonProcessingResult = {
  originalInput: string;
  parsedValue: JsonValue;
  formattedText: string;
  minifiedText: string;
  outputText: string;
  options: JsonFormattingOptions;
  statistics: JsonStatisticsResult;
  processedAt: string;
};

export type JsonTreeNodeType =
  | "object"
  | "array"
  | "string"
  | "number"
  | "boolean"
  | "null";

export type JsonTreeNodeData = {
  id: string;
  keyName: string;
  path: string;
  depth: number;
  type: JsonTreeNodeType;
  value: JsonValue;
  childCount: number;
  isExpandable: boolean;
};

export type JsonTreeSearchResult = {
  path: string;
  keyName: string;
  preview: string;
  type: JsonTreeNodeType;
};

export type JsonFileMetadata = {
  name: string;
  size: number;
  extension: string;
  type: string;
  lastModified: number;
};

export type JsonFileReadErrorCode =
  | "EMPTY_FILE"
  | "FILE_TOO_LARGE"
  | "UNSUPPORTED_FILE_TYPE"
  | "FILE_READ_FAILED";

export type JsonFileReadError = {
  code: JsonFileReadErrorCode;
  message: string;
  details?: string;
};

export type JsonDownloadType =
  | "formatted-json"
  | "minified-json"
  | "text";

export type JsonSourceType =
  | "text"
  | "file";

export type JsonFormatterState = {
  source: JsonSourceType;

  inputText: string;
  resultText: string;

  options: JsonFormattingOptions;

  validationStatus: JsonValidationStatus;
  toolStatus: JsonToolStatus;

  parserResult: JsonParserResult | null;
  processingResult: JsonProcessingResult | null;

  selectedFile: File | null;
  fileMetadata: JsonFileMetadata | null;
  fileReadStatus: JsonFileReadStatus;
  fileReadProgress: number;
  fileReadError: JsonFileReadError | null;
};

export type JsonIndentationOption = {
  value: JsonIndentationMode;
  label: string;
  description: string;
  preview: string;
};

export type JsonFormattingModeOption = {
  value: JsonFormattingMode;
  label: string;
  description: string;
  icon: string;
};

export type JsonSourceOption = {
  value: JsonSourceType;
  label: string;
  description: string;
  icon: string;
};