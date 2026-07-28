import {
  XML_ERROR_MESSAGES,
  XML_FORMATTER_MAX_INPUT_LENGTH,
} from "@/lib/xml/xml-formatter-constants";

import type {
  XmlDocumentInformation,
  XmlParserFailure,
  XmlParserResult,
  XmlParserSuccess,
  XmlValidationError,
  XmlValidationErrorCode,
} from "@/lib/xml/xml-formatter-types";

type XmlDeclarationInformation = {
  hasDeclaration: boolean;
  version: string | null;
  encoding: string | null;
  standalone: string | null;
};

type XmlErrorLocation = {
  line: number | null;
  column: number | null;
};

const PARSER_ERROR_TAG_NAME =
  "parsererror";

const DEFAULT_XML_VERSION =
  "1.0";

function normalizeLineEndings(
  value: string,
): string {
  return value.replace(
    /\r\n?|\u2028|\u2029/gu,
    "\n",
  );
}

function removeByteOrderMark(
  value: string,
): string {
  return value.replace(
    /^\uFEFF/u,
    "",
  );
}

export function normalizeXmlInput(
  input: string,
): string {
  return removeByteOrderMark(
    normalizeLineEndings(input),
  );
}

function parseXmlDeclaration(
  input: string,
): XmlDeclarationInformation {
  const declarationMatch =
    input.match(
      /^\s*<\?xml\s+([^?]+)\?>/iu,
    );

  if (!declarationMatch) {
    return {
      hasDeclaration: false,
      version: null,
      encoding: null,
      standalone: null,
    };
  }

  const declarationBody =
    declarationMatch[1] ?? "";

  const versionMatch =
    declarationBody.match(
      /\bversion\s*=\s*["']([^"']+)["']/iu,
    );

  const encodingMatch =
    declarationBody.match(
      /\bencoding\s*=\s*["']([^"']+)["']/iu,
    );

  const standaloneMatch =
    declarationBody.match(
      /\bstandalone\s*=\s*["']([^"']+)["']/iu,
    );

  return {
    hasDeclaration: true,

    version:
      versionMatch?.[1]?.trim() ||
      DEFAULT_XML_VERSION,

    encoding:
      encodingMatch?.[1]?.trim() ??
      null,

    standalone:
      standaloneMatch?.[1]?.trim() ??
      null,
  };
}

function getParserErrorElement(
  document: XMLDocument,
): Element | null {
  const directParserError =
    document.getElementsByTagName(
      PARSER_ERROR_TAG_NAME,
    )[0];

  if (directParserError) {
    return directParserError;
  }

  const namespacedParserErrors =
    document.getElementsByTagNameNS(
      "*",
      PARSER_ERROR_TAG_NAME,
    );

  return (
    namespacedParserErrors[0] ??
    null
  );
}

function cleanParserMessage(
  value: string,
): string {
  return value
    .replace(/\s+/gu, " ")
    .replace(
      /^error on line \d+ at column \d+:\s*/iu,
      "",
    )
    .trim();
}

function extractErrorLocation(
  parserMessage: string,
): XmlErrorLocation {
  const lineColumnPatterns = [
    /line\s+number\s+(\d+),?\s*column\s+(\d+)/iu,
    /line\s+(\d+)\s+at\s+column\s+(\d+)/iu,
    /line\s+(\d+),?\s*column\s+(\d+)/iu,
    /line\s+(\d+):(\d+)/iu,
    /(\d+):(\d+)/u,
  ];

  for (
    const pattern of
    lineColumnPatterns
  ) {
    const match =
      parserMessage.match(pattern);

    if (!match) {
      continue;
    }

    const parsedLine =
      Number.parseInt(
        match[1] ?? "",
        10,
      );

    const parsedColumn =
      Number.parseInt(
        match[2] ?? "",
        10,
      );

    return {
      line:
        Number.isFinite(parsedLine) &&
        parsedLine > 0
          ? parsedLine
          : null,

      column:
        Number.isFinite(
          parsedColumn,
        ) &&
        parsedColumn > 0
          ? parsedColumn
          : null,
    };
  }

  return {
    line: null,
    column: null,
  };
}

function classifyParserError(
  parserMessage: string,
): XmlValidationErrorCode {
  const normalizedMessage =
    parserMessage.toLowerCase();

  if (
    normalizedMessage.includes(
      "mismatched tag",
    ) ||
    normalizedMessage.includes(
      "opening and ending tag mismatch",
    ) ||
    normalizedMessage.includes(
      "expected closing tag",
    )
  ) {
    return "MISMATCHED_TAG";
  }

  if (
    normalizedMessage.includes(
      "unclosed",
    ) ||
    normalizedMessage.includes(
      "premature end",
    ) ||
    normalizedMessage.includes(
      "unexpected end",
    ) ||
    normalizedMessage.includes(
      "end of document",
    )
  ) {
    return "UNCLOSED_TAG";
  }

  if (
    normalizedMessage.includes(
      "attribute",
    ) ||
    normalizedMessage.includes(
      "quote",
    ) ||
    normalizedMessage.includes(
      "equal",
    )
  ) {
    return "INVALID_ATTRIBUTE";
  }

  if (
    normalizedMessage.includes(
      "extra content",
    ) ||
    normalizedMessage.includes(
      "multiple root",
    ) ||
    normalizedMessage.includes(
      "junk after document element",
    )
  ) {
    return "MULTIPLE_ROOT_ELEMENTS";
  }

  return "PARSER_ERROR";
}

function getFriendlyErrorMessage(
  errorCode: XmlValidationErrorCode,
): string {
  switch (errorCode) {
    case "EMPTY_INPUT":
      return XML_ERROR_MESSAGES.emptyInput;

    case "INPUT_TOO_LONG":
      return XML_ERROR_MESSAGES.inputTooLong;

    case "MISMATCHED_TAG":
      return XML_ERROR_MESSAGES.mismatchedTag;

    case "UNCLOSED_TAG":
      return XML_ERROR_MESSAGES.unclosedTag;

    case "INVALID_ATTRIBUTE":
      return XML_ERROR_MESSAGES.invalidAttribute;

    case "MULTIPLE_ROOT_ELEMENTS":
      return XML_ERROR_MESSAGES.multipleRootElements;

    case "INVALID_XML":
      return XML_ERROR_MESSAGES.invalidXml;

    case "PARSER_ERROR":
      return XML_ERROR_MESSAGES.parserError;

    case "PARSING_FAILED":
    default:
      return XML_ERROR_MESSAGES.invalidXml;
  }
}

function getCharacterPosition({
  input,
  line,
  column,
}: {
  input: string;
  line: number | null;
  column: number | null;
}): number | undefined {
  if (
    line === null ||
    column === null ||
    line < 1 ||
    column < 1
  ) {
    return undefined;
  }

  const lines =
    input.split("\n");

  if (line > lines.length) {
    return undefined;
  }

  let position = 0;

  for (
    let index = 0;
    index < line - 1;
    index += 1
  ) {
    position +=
      (lines[index]?.length ?? 0) +
      1;
  }

  position += column - 1;

  return Math.min(
    Math.max(position, 0),
    input.length,
  );
}

function createErrorSnippet({
  input,
  line,
  column,
}: {
  input: string;
  line: number | null;
  column: number | null;
}): {
  snippet?: string;
  pointerLine?: string;
} {
  if (
    line === null ||
    line < 1
  ) {
    const compactInput =
      input.trim();

    if (
      compactInput.length === 0
    ) {
      return {};
    }

    return {
      snippet:
        compactInput.slice(
          0,
          240,
        ),
    };
  }

  const lines =
    input.split("\n");

  const errorLineIndex =
    line - 1;

  if (
    errorLineIndex < 0 ||
    errorLineIndex >=
      lines.length
  ) {
    return {};
  }

  const startIndex =
    Math.max(
      errorLineIndex - 2,
      0,
    );

  const endIndex =
    Math.min(
      errorLineIndex + 2,
      lines.length - 1,
    );

  const lineNumberWidth =
    String(endIndex + 1).length;

  const snippetLines: string[] =
    [];

  for (
    let index = startIndex;
    index <= endIndex;
    index += 1
  ) {
    const marker =
      index === errorLineIndex
        ? ">"
        : " ";

    const lineNumber =
      String(index + 1).padStart(
        lineNumberWidth,
        " ",
      );

    snippetLines.push(
      `${marker} ${lineNumber} | ${
        lines[index] ?? ""
      }`,
    );
  }

  const safeColumn =
    Math.max(
      (column ?? 1) - 1,
      0,
    );

  return {
    snippet:
      snippetLines.join("\n"),

    pointerLine:
      `${" ".repeat(
        lineNumberWidth + 4,
      )}${" ".repeat(
        safeColumn,
      )}^`,
  };
}

function collectNamespaceUris(
  document: XMLDocument,
): string[] {
  const namespaceUris =
    new Set<string>();

  const allElements =
    document.getElementsByTagName(
      "*",
    );

  for (
    const element of
    Array.from(allElements)
  ) {
    if (element.namespaceURI) {
      namespaceUris.add(
        element.namespaceURI,
      );
    }

    for (
      const attribute of
      Array.from(element.attributes)
    ) {
      const isNamespaceDeclaration =
        attribute.name === "xmlns" ||
        attribute.prefix === "xmlns";

      if (
        isNamespaceDeclaration &&
        attribute.value.trim().length >
          0
      ) {
        namespaceUris.add(
          attribute.value.trim(),
        );
      }

      if (
        attribute.namespaceURI &&
        attribute.namespaceURI !==
          "http://www.w3.org/2000/xmlns/"
      ) {
        namespaceUris.add(
          attribute.namespaceURI,
        );
      }
    }
  }

  return Array.from(
    namespaceUris,
  ).sort((firstUri, secondUri) =>
    firstUri.localeCompare(
      secondUri,
    ),
  );
}

function createDocumentInformation({
  document,
  input,
}: {
  document: XMLDocument;
  input: string;
}): XmlDocumentInformation {
  const declarationInformation =
    parseXmlDeclaration(input);

  const rootElement =
    document.documentElement;

  const doctype =
    document.doctype;

  return {
    rootElementName:
      rootElement?.nodeName ?? "",

    hasXmlDeclaration:
      declarationInformation.hasDeclaration,

    xmlVersion:
      declarationInformation.version,

    encoding:
      declarationInformation.encoding,

    standalone:
      declarationInformation.standalone,

    hasDoctype:
      doctype !== null,

    doctypeName:
      doctype?.name ?? null,

    namespaceUris:
      collectNamespaceUris(
        document,
      ),
  };
}

function createParserFailure({
  normalizedInput,
  code,
  details,
  line = null,
  column = null,
}: {
  normalizedInput: string;
  code: XmlValidationErrorCode;
  details?: string;
  line?: number | null;
  column?: number | null;
}): XmlParserFailure {
  const position =
    getCharacterPosition({
      input: normalizedInput,
      line,
      column,
    });

  const {
    snippet,
    pointerLine,
  } = createErrorSnippet({
    input: normalizedInput,
    line,
    column,
  });

  const error: XmlValidationError = {
    code,

    message:
      getFriendlyErrorMessage(
        code,
      ),

    details,

    position,
    line:
      line ?? undefined,

    column:
      column ?? undefined,

    snippet,
    pointerLine,
  };

  return {
    success: false,
    normalizedInput,
    error,
  };
}

export function parseXmlInput(
  input: string,
): XmlParserResult {
  const normalizedInput =
    normalizeXmlInput(input);

  if (
    normalizedInput.trim().length ===
    0
  ) {
    return createParserFailure({
      normalizedInput,
      code: "EMPTY_INPUT",
    });
  }

  if (
    normalizedInput.length >
    XML_FORMATTER_MAX_INPUT_LENGTH
  ) {
    return createParserFailure({
      normalizedInput,
      code: "INPUT_TOO_LONG",

      details:
        `Maximum supported length is ${XML_FORMATTER_MAX_INPUT_LENGTH.toLocaleString()} characters.`,
    });
  }

  if (
    typeof DOMParser ===
    "undefined"
  ) {
    return createParserFailure({
      normalizedInput,
      code: "PARSING_FAILED",

      details:
        "The browser XML parser is unavailable in the current environment.",
    });
  }

  try {
    const parser =
      new DOMParser();

    const document =
      parser.parseFromString(
        normalizedInput,
        "application/xml",
      );

    const parserErrorElement =
      getParserErrorElement(
        document,
      );

    if (parserErrorElement) {
      const rawParserMessage =
        parserErrorElement.textContent ??
        XML_ERROR_MESSAGES.parserError;

      const cleanedParserMessage =
        cleanParserMessage(
          rawParserMessage,
        );

      const {
        line,
        column,
      } = extractErrorLocation(
        rawParserMessage,
      );

      const errorCode =
        classifyParserError(
          cleanedParserMessage,
        );

      return createParserFailure({
        normalizedInput,
        code: errorCode,

        details:
          cleanedParserMessage ||
          XML_ERROR_MESSAGES.parserError,

        line,
        column,
      });
    }

    if (!document.documentElement) {
      return createParserFailure({
        normalizedInput,
        code: "INVALID_XML",

        details:
          "The XML document does not contain a root element.",
      });
    }

    const parserSuccess:
      XmlParserSuccess = {
        success: true,
        normalizedInput,
        document,

        documentInformation:
          createDocumentInformation({
            document,
            input:
              normalizedInput,
          }),
      };

    return parserSuccess;
  } catch (error) {
    const errorMessage =
      error instanceof Error
        ? error.message
        : "An unexpected XML parsing error occurred.";

    return createParserFailure({
      normalizedInput,
      code: "PARSING_FAILED",
      details: errorMessage,
    });
  }
}

export function isValidXml(
  input: string,
): boolean {
  return parseXmlInput(
    input,
  ).success;
}