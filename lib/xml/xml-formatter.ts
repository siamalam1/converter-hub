import {
  parseXmlInput,
} from "@/lib/xml/xml-parser";

import type {
  XmlDocumentInformation,
  XmlFormattingOptions,
  XmlParserFailure,
} from "@/lib/xml/xml-formatter-types";

export type XmlFormattingEngineResult = {
  originalInput: string;
  document: XMLDocument;
  documentInformation: XmlDocumentInformation;

  formattedText: string;
  minifiedText: string;
  outputText: string;

  options: XmlFormattingOptions;
  processedAt: string;
};

export class XmlFormatterEngineError extends Error {
  parserFailure: XmlParserFailure | null;

  details: string;

  constructor({
    message,
    details,
    parserFailure = null,
  }: {
    message: string;
    details: string;
    parserFailure?: XmlParserFailure | null;
  }) {
    super(message);

    this.name =
      "XmlFormatterEngineError";

    this.details =
      details;

    this.parserFailure =
      parserFailure;
  }
}

type SerializeContext = {
  indentation: string;
  preserveComments: boolean;
};

const ELEMENT_NODE = 1;
const TEXT_NODE = 3;
const CDATA_SECTION_NODE = 4;
const PROCESSING_INSTRUCTION_NODE = 7;
const COMMENT_NODE = 8;
const DOCUMENT_NODE = 9;
const DOCUMENT_TYPE_NODE = 10;

function getIndentation(
  options: XmlFormattingOptions,
): string {
  switch (options.indentation) {
    case "4-spaces":
      return "    ";

    case "tab":
      return "\t";

    case "2-spaces":
    default:
      return "  ";
  }
}

function escapeXmlText(
  value: string,
): string {
  return value
    .replace(/&/gu, "&amp;")
    .replace(/</gu, "&lt;")
    .replace(/>/gu, "&gt;");
}

function escapeXmlAttribute(
  value: string,
): string {
  return escapeXmlText(value)
    .replace(/"/gu, "&quot;")
    .replace(/\r/gu, "&#13;")
    .replace(/\n/gu, "&#10;")
    .replace(/\t/gu, "&#9;");
}

function serializeAttributes(
  element: Element,
): string {
  const attributes =
    Array.from(
      element.attributes,
    );

  if (attributes.length === 0) {
    return "";
  }

  return attributes
    .map(
      (attribute) =>
        ` ${attribute.name}="${escapeXmlAttribute(
          attribute.value,
        )}"`,
    )
    .join("");
}

function sanitizeCommentValue(
  value: string,
): string {
  return value.replace(
    /--/gu,
    "- -",
  );
}

function sanitizeCdataValue(
  value: string,
): string {
  return value.replace(
    /\]\]>/gu,
    "]]]]><![CDATA[>",
  );
}

function serializeProcessingInstruction(
  node: ProcessingInstruction,
): string {
  const data =
    node.data.trim();

  return data.length > 0
    ? `<?${node.target} ${data}?>`
    : `<?${node.target}?>`;
}

function serializeDocumentType(
  doctype: DocumentType,
): string {
  const publicId =
    doctype.publicId;

  const systemId =
    doctype.systemId;

  const internalSubset =
    "internalSubset" in doctype &&
    typeof doctype.internalSubset ===
      "string"
      ? doctype.internalSubset
      : "";

  if (publicId) {
    const baseDeclaration =
      `<!DOCTYPE ${doctype.name} PUBLIC "${publicId}" "${systemId}">`;

    if (!internalSubset) {
      return baseDeclaration;
    }

    return `<!DOCTYPE ${doctype.name} PUBLIC "${publicId}" "${systemId}" [${internalSubset}]>`;
  }

  if (systemId) {
    if (!internalSubset) {
      return `<!DOCTYPE ${doctype.name} SYSTEM "${systemId}">`;
    }

    return `<!DOCTYPE ${doctype.name} SYSTEM "${systemId}" [${internalSubset}]>`;
  }

  if (internalSubset) {
    return `<!DOCTYPE ${doctype.name} [${internalSubset}]>`;
  }

  return `<!DOCTYPE ${doctype.name}>`;
}

function getMeaningfulChildNodes(
  node: Node,
  preserveComments: boolean,
): Node[] {
  return Array.from(
    node.childNodes,
  ).filter((childNode) => {
    if (
      childNode.nodeType ===
      COMMENT_NODE
    ) {
      return preserveComments;
    }

    if (
      childNode.nodeType ===
      TEXT_NODE
    ) {
      return (
        childNode.nodeValue
          ?.trim()
          .length ?? 0
      ) > 0;
    }

    return true;
  });
}

function containsStructuralChild(
  childNodes: Node[],
): boolean {
  return childNodes.some(
    (childNode) =>
      childNode.nodeType ===
        ELEMENT_NODE ||
      childNode.nodeType ===
        COMMENT_NODE ||
      childNode.nodeType ===
        PROCESSING_INSTRUCTION_NODE,
  );
}

function normalizeTextForPrettyOutput(
  value: string,
): string {
  return value
    .replace(/\s+/gu, " ")
    .trim();
}

function serializeInlineNode(
  node: Node,
  preserveComments: boolean,
): string {
  switch (node.nodeType) {
    case TEXT_NODE:
      return escapeXmlText(
        node.nodeValue ?? "",
      );

    case CDATA_SECTION_NODE:
      return `<![CDATA[${sanitizeCdataValue(
        node.nodeValue ?? "",
      )}]]>`;

    case COMMENT_NODE:
      return preserveComments
        ? `<!--${sanitizeCommentValue(
            node.nodeValue ?? "",
          )}-->`
        : "";

    case PROCESSING_INSTRUCTION_NODE:
      return serializeProcessingInstruction(
        node as ProcessingInstruction,
      );

    case ELEMENT_NODE:
      return serializeMinifiedElement(
        node as Element,
        preserveComments,
      );

    default:
      return "";
  }
}

function serializeMinifiedElement(
  element: Element,
  preserveComments: boolean,
): string {
  const tagName =
    element.nodeName;

  const attributes =
    serializeAttributes(element);

  const childNodes =
    getMeaningfulChildNodes(
      element,
      preserveComments,
    );

  if (childNodes.length === 0) {
    return `<${tagName}${attributes}/>`;
  }

  const childContent =
    childNodes
      .map((childNode) =>
        serializeInlineNode(
          childNode,
          preserveComments,
        ),
      )
      .join("");

  return `<${tagName}${attributes}>${childContent}</${tagName}>`;
}

function serializePrettyElement({
  element,
  depth,
  context,
}: {
  element: Element;
  depth: number;
  context: SerializeContext;
}): string {
  const indentationPrefix =
    context.indentation.repeat(
      depth,
    );

  const tagName =
    element.nodeName;

  const attributes =
    serializeAttributes(element);

  const childNodes =
    getMeaningfulChildNodes(
      element,
      context.preserveComments,
    );

  if (childNodes.length === 0) {
    return `${indentationPrefix}<${tagName}${attributes}/>`;
  }

  const hasStructuralChild =
    containsStructuralChild(
      childNodes,
    );

  if (!hasStructuralChild) {
    const inlineContent =
      childNodes
        .map((childNode) => {
          if (
            childNode.nodeType ===
            TEXT_NODE
          ) {
            return escapeXmlText(
              normalizeTextForPrettyOutput(
                childNode.nodeValue ??
                  "",
              ),
            );
          }

          return serializeInlineNode(
            childNode,
            context.preserveComments,
          );
        })
        .join("");

    return `${indentationPrefix}<${tagName}${attributes}>${inlineContent}</${tagName}>`;
  }

  const serializedChildren =
    childNodes
      .map((childNode) =>
        serializePrettyNode({
          node: childNode,
          depth: depth + 1,
          context,
        }),
      )
      .filter(
        (value) =>
          value.length > 0,
      );

  if (
    serializedChildren.length ===
    0
  ) {
    return `${indentationPrefix}<${tagName}${attributes}/>`;
  }

  return [
    `${indentationPrefix}<${tagName}${attributes}>`,
    ...serializedChildren,
    `${indentationPrefix}</${tagName}>`,
  ].join("\n");
}

function serializePrettyNode({
  node,
  depth,
  context,
}: {
  node: Node;
  depth: number;
  context: SerializeContext;
}): string {
  const indentationPrefix =
    context.indentation.repeat(
      depth,
    );

  switch (node.nodeType) {
    case ELEMENT_NODE:
      return serializePrettyElement({
        element:
          node as Element,

        depth,
        context,
      });

    case TEXT_NODE: {
      const textValue =
        normalizeTextForPrettyOutput(
          node.nodeValue ?? "",
        );

      return textValue.length > 0
        ? `${indentationPrefix}${escapeXmlText(
            textValue,
          )}`
        : "";
    }

    case CDATA_SECTION_NODE:
      return `${indentationPrefix}<![CDATA[${sanitizeCdataValue(
        node.nodeValue ?? "",
      )}]]>`;

    case COMMENT_NODE:
      return context.preserveComments
        ? `${indentationPrefix}<!--${sanitizeCommentValue(
            node.nodeValue ?? "",
          )}-->`
        : "";

    case PROCESSING_INSTRUCTION_NODE:
      return `${indentationPrefix}${serializeProcessingInstruction(
        node as ProcessingInstruction,
      )}`;

    case DOCUMENT_TYPE_NODE:
      return `${indentationPrefix}${serializeDocumentType(
        node as DocumentType,
      )}`;

    default:
      return "";
  }
}

function createXmlDeclaration(
  documentInformation: XmlDocumentInformation,
): string {
  const version =
    documentInformation.xmlVersion ??
    "1.0";

  const declarationParts = [
    `version="${version}"`,
  ];

  if (
    documentInformation.encoding
  ) {
    declarationParts.push(
      `encoding="${documentInformation.encoding}"`,
    );
  }

  if (
    documentInformation.standalone
  ) {
    declarationParts.push(
      `standalone="${documentInformation.standalone}"`,
    );
  }

  return `<?xml ${declarationParts.join(
    " ",
  )}?>`;
}

function serializePrettyDocument({
  document,
  documentInformation,
  options,
}: {
  document: XMLDocument;
  documentInformation: XmlDocumentInformation;
  options: XmlFormattingOptions;
}): string {
  const context: SerializeContext = {
    indentation:
      getIndentation(options),

    preserveComments:
      options.preserveComments,
  };

  const outputParts: string[] =
    [];

  if (
    options.preserveDeclaration &&
    documentInformation.hasXmlDeclaration
  ) {
    outputParts.push(
      createXmlDeclaration(
        documentInformation,
      ),
    );
  }

  for (
    const childNode of
    Array.from(document.childNodes)
  ) {
    if (
      childNode.nodeType ===
      DOCUMENT_TYPE_NODE
    ) {
      outputParts.push(
        serializeDocumentType(
          childNode as DocumentType,
        ),
      );

      continue;
    }

    if (
      childNode.nodeType ===
      PROCESSING_INSTRUCTION_NODE
    ) {
      const processingInstruction =
        childNode as ProcessingInstruction;

      if (
        processingInstruction.target.toLowerCase() ===
        "xml"
      ) {
        continue;
      }

      outputParts.push(
        serializeProcessingInstruction(
          processingInstruction,
        ),
      );

      continue;
    }

    if (
      childNode.nodeType ===
      COMMENT_NODE
    ) {
      if (
        options.preserveComments
      ) {
        outputParts.push(
          `<!--${sanitizeCommentValue(
            childNode.nodeValue ??
              "",
          )}-->`,
        );
      }

      continue;
    }

    if (
      childNode.nodeType ===
      ELEMENT_NODE
    ) {
      outputParts.push(
        serializePrettyElement({
          element:
            childNode as Element,

          depth: 0,
          context,
        }),
      );
    }
  }

  return outputParts
    .filter(
      (part) =>
        part.trim().length > 0,
    )
    .join("\n");
}

function serializeMinifiedDocument({
  document,
  documentInformation,
  options,
}: {
  document: XMLDocument;
  documentInformation: XmlDocumentInformation;
  options: XmlFormattingOptions;
}): string {
  const outputParts: string[] =
    [];

  if (
    options.preserveDeclaration &&
    documentInformation.hasXmlDeclaration
  ) {
    outputParts.push(
      createXmlDeclaration(
        documentInformation,
      ),
    );
  }

  for (
    const childNode of
    Array.from(document.childNodes)
  ) {
    switch (childNode.nodeType) {
      case DOCUMENT_TYPE_NODE:
        outputParts.push(
          serializeDocumentType(
            childNode as DocumentType,
          ),
        );

        break;

      case PROCESSING_INSTRUCTION_NODE: {
        const processingInstruction =
          childNode as ProcessingInstruction;

        if (
          processingInstruction.target.toLowerCase() !==
          "xml"
        ) {
          outputParts.push(
            serializeProcessingInstruction(
              processingInstruction,
            ),
          );
        }

        break;
      }

      case COMMENT_NODE:
        if (
          options.preserveComments
        ) {
          outputParts.push(
            `<!--${sanitizeCommentValue(
              childNode.nodeValue ??
                "",
            )}-->`,
          );
        }

        break;

      case ELEMENT_NODE:
        outputParts.push(
          serializeMinifiedElement(
            childNode as Element,
            options.preserveComments,
          ),
        );

        break;

      default:
        break;
    }
  }

  return outputParts.join("");
}

export function formatXmlDocument({
  document,
  documentInformation,
  options,
}: {
  document: XMLDocument;
  documentInformation: XmlDocumentInformation;
  options: XmlFormattingOptions;
}): {
  formattedText: string;
  minifiedText: string;
} {
  return {
    formattedText:
      serializePrettyDocument({
        document,
        documentInformation,
        options,
      }),

    minifiedText:
      serializeMinifiedDocument({
        document,
        documentInformation,
        options,
      }),
  };
}

export function formatXmlInput(
  input: string,
  options: XmlFormattingOptions,
): XmlFormattingEngineResult {
  const parserResult =
    parseXmlInput(input);

  if (!parserResult.success) {
    throw new XmlFormatterEngineError({
      message:
        "XML formatting failed.",

      details:
        parserResult.error.details ||
        parserResult.error.message,

      parserFailure:
        parserResult,
    });
  }

  const {
    formattedText,
    minifiedText,
  } = formatXmlDocument({
    document:
      parserResult.document,

    documentInformation:
      parserResult.documentInformation,

    options,
  });

  return {
    originalInput:
      parserResult.normalizedInput,

    document:
      parserResult.document,

    documentInformation:
      parserResult.documentInformation,

    formattedText,
    minifiedText,

    outputText:
      options.mode === "minified"
        ? minifiedText
        : formattedText,

    options: {
      ...options,
    },

    processedAt:
      new Date().toISOString(),
  };
}

export function getXmlFormatterEngineError(
  error: unknown,
): XmlFormatterEngineError {
  if (
    error instanceof
    XmlFormatterEngineError
  ) {
    return error;
  }

  if (error instanceof Error) {
    return new XmlFormatterEngineError({
      message:
        "An unexpected XML formatter error occurred.",

      details:
        error.message,
    });
  }

  return new XmlFormatterEngineError({
    message:
      "An unexpected XML formatter error occurred.",

    details:
      "The XML formatter received an unknown error.",
  });
}