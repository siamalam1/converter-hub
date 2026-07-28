export type XmlFormattingMode =
  | "pretty"
  | "minified";

export type XmlIndentationMode =
  | "2-spaces"
  | "4-spaces"
  | "tab";

export type XmlFormattingOptions = {
  mode: XmlFormattingMode;
  indentation: XmlIndentationMode;
  preserveDeclaration: boolean;
  preserveComments: boolean;
};

export type XmlValidationStatus =
  | "idle"
  | "validating"
  | "valid"
  | "invalid";

export type XmlToolStatus =
  | "idle"
  | "processing"
  | "success"
  | "error";

export type XmlFileReadStatus =
  | "idle"
  | "validating"
  | "reading"
  | "success"
  | "error";

export type XmlSourceType =
  | "text"
  | "file";

export type XmlValidationErrorCode =
  | "EMPTY_INPUT"
  | "INPUT_TOO_LONG"
  | "INVALID_XML"
  | "PARSER_ERROR"
  | "MISMATCHED_TAG"
  | "UNCLOSED_TAG"
  | "INVALID_ATTRIBUTE"
  | "MULTIPLE_ROOT_ELEMENTS"
  | "PARSING_FAILED";

export type XmlValidationError = {
  code: XmlValidationErrorCode;
  message: string;
  details?: string;
  position?: number;
  line?: number;
  column?: number;
  snippet?: string;
  pointerLine?: string;
};

export type XmlDocumentInformation = {
  rootElementName: string;
  hasXmlDeclaration: boolean;
  xmlVersion: string | null;
  encoding: string | null;
  standalone: string | null;
  hasDoctype: boolean;
  doctypeName: string | null;
  namespaceUris: string[];
};

export type XmlParserSuccess = {
  success: true;
  normalizedInput: string;
  document: XMLDocument;
  documentInformation: XmlDocumentInformation;
};

export type XmlParserFailure = {
  success: false;
  normalizedInput: string;
  error: XmlValidationError;
};

export type XmlParserResult =
  | XmlParserSuccess
  | XmlParserFailure;

export type XmlStatisticsResult = {
  rootElementName: string;

  elementCount: number;
  attributeCount: number;
  textNodeCount: number;
  commentCount: number;
  cdataSectionCount: number;
  processingInstructionCount: number;
  namespaceCount: number;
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

export type XmlProcessingResult = {
  originalInput: string;
  document: XMLDocument;
  documentInformation: XmlDocumentInformation;

  formattedText: string;
  minifiedText: string;
  outputText: string;

  options: XmlFormattingOptions;
  statistics: XmlStatisticsResult;

  processedAt: string;
};

export type XmlTreeNodeType =
  | "document"
  | "element"
  | "attribute"
  | "text"
  | "cdata"
  | "comment"
  | "processing-instruction"
  | "document-type";

export type XmlTreeAttribute = {
  name: string;
  value: string;
  namespaceUri: string | null;
  prefix: string | null;
  localName: string;
  path: string;
};

export type XmlTreeNodeData = {
  id: string;
  type: XmlTreeNodeType;
  name: string;
  path: string;
  depth: number;
  value: string | null;
  childCount: number;
  attributes: XmlTreeAttribute[];
  namespaceUri: string | null;
  prefix: string | null;
  localName: string | null;
  isExpandable: boolean;
};

export type XmlTreeSearchResult = {
  path: string;
  name: string;
  preview: string;
  type: XmlTreeNodeType;
};

export type XmlFileMetadata = {
  name: string;
  size: number;
  extension: string;
  type: string;
  lastModified: number;
};

export type XmlFileReadErrorCode =
  | "EMPTY_FILE"
  | "FILE_TOO_LARGE"
  | "UNSUPPORTED_FILE_TYPE"
  | "FILE_CONTENT_TOO_LONG"
  | "FILE_READ_FAILED";

export type XmlFileReadError = {
  code: XmlFileReadErrorCode;
  message: string;
  details?: string;
};

export type XmlDownloadType =
  | "formatted-xml"
  | "minified-xml"
  | "text";

export type XmlFormatterState = {
  source: XmlSourceType;

  inputText: string;
  resultText: string;

  options: XmlFormattingOptions;

  validationStatus: XmlValidationStatus;
  toolStatus: XmlToolStatus;

  parserResult: XmlParserResult | null;
  processingResult: XmlProcessingResult | null;

  selectedFile: File | null;
  fileMetadata: XmlFileMetadata | null;
  fileReadStatus: XmlFileReadStatus;
  fileReadProgress: number;
  fileReadError: XmlFileReadError | null;
};

export type XmlIndentationOption = {
  value: XmlIndentationMode;
  label: string;
  description: string;
  preview: string;
};

export type XmlFormattingModeOption = {
  value: XmlFormattingMode;
  label: string;
  description: string;
  icon: string;
};

export type XmlSourceOption = {
  value: XmlSourceType;
  label: string;
  description: string;
  icon: string;
};