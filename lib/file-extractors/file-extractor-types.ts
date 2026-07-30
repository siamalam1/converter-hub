export type SupportedFileCategory =
  | "plain-text"
  | "pdf"
  | "document"
  | "spreadsheet"
  | "image";

export type SupportedFileExtension =
  | "txt"
  | "md"
  | "csv"
  | "json"
  | "xml"
  | "html"
  | "htm"
  | "css"
  | "js"
  | "jsx"
  | "ts"
  | "tsx"
  | "pdf"
  | "docx"
  | "xlsx"
  | "xls"
  | "png"
  | "jpg"
  | "jpeg"
  | "webp";

export type FileExtractionStatus =
  | "idle"
  | "validating"
  | "reading"
  | "extracting"
  | "ocr"
  | "success"
  | "error";

export type FileExtractionErrorCode =
  | "NO_FILE"
  | "UNSUPPORTED_FILE_TYPE"
  | "FILE_TOO_LARGE"
  | "EMPTY_FILE"
  | "READ_FAILED"
  | "EXTRACTION_FAILED"
  | "NO_TEXT_FOUND"
  | "PASSWORD_PROTECTED"
  | "OCR_FAILED";

export type FileExtractionError = {
  code: FileExtractionErrorCode;
  message: string;
  details?: string;
};

export type FileMetadata = {
  name: string;
  size: number;
  mimeType: string;
  extension: string;
  category: SupportedFileCategory;
  lastModified: number;
};

export type OCRProgress = {
  status: string;
  progress: number;
};

export type FileExtractionResult = {
  text: string;
  metadata: FileMetadata;
  extractedCharacterCount: number;
  extractedAt: string;
  warnings: string[];
};

export type DetectedFileType = {
  category: SupportedFileCategory;
  extension: SupportedFileExtension;
  mimeType: string;
};

export type FileExtractorProgressCallback = (
  status: FileExtractionStatus,
  progress?: number,
) => void;

export type SupportedOcrLanguage =
  "eng";

export type FileExtractionOptions = {
  onProgress?: FileExtractorProgressCallback;
  ocrLanguage?: SupportedOcrLanguage;
  preserveLineBreaks?: boolean;
};

export type SupportedFileDefinition = {
  category: SupportedFileCategory;
  extensions: readonly SupportedFileExtension[];
  mimeTypes: readonly string[];
  maximumSizeBytes: number;
  description: string;
};
