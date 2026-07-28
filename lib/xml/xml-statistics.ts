import type {
  XmlStatisticsResult,
} from "@/lib/xml/xml-formatter-types";

type CreateXmlStatisticsArguments = {
  document: XMLDocument;
  originalInput: string;
  formattedText: string;
  minifiedText: string;
};

type XmlNodeCounters = {
  elementCount: number;
  attributeCount: number;
  textNodeCount: number;
  commentCount: number;
  cdataSectionCount: number;
  processingInstructionCount: number;
  maximumDepth: number;
};

const ELEMENT_NODE = 1;
const TEXT_NODE = 3;
const CDATA_SECTION_NODE = 4;
const PROCESSING_INSTRUCTION_NODE = 7;
const COMMENT_NODE = 8;

function countLines(
  value: string,
): number {
  if (value.length === 0) {
    return 0;
  }

  return value.split(/\r\n?|\n/u)
    .length;
}

function calculateCompressionPercentage({
  originalLength,
  minifiedLength,
}: {
  originalLength: number;
  minifiedLength: number;
}): number {
  if (originalLength === 0) {
    return 0;
  }

  const difference =
    originalLength -
    minifiedLength;

  const percentage =
    (difference /
      originalLength) *
    100;

  return Number(
    percentage.toFixed(2),
  );
}

function collectElementNamespaces({
  element,
  namespaceUris,
}: {
  element: Element;
  namespaceUris: Set<string>;
}): void {
  if (
    element.namespaceURI &&
    element.namespaceURI.trim()
      .length > 0
  ) {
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

function analyseNode({
  node,
  elementDepth,
  counters,
  namespaceUris,
}: {
  node: Node;
  elementDepth: number;
  counters: XmlNodeCounters;
  namespaceUris: Set<string>;
}): void {
  switch (node.nodeType) {
    case ELEMENT_NODE: {
      const element =
        node as Element;

      counters.elementCount += 1;

      counters.attributeCount +=
        element.attributes.length;

      counters.maximumDepth =
        Math.max(
          counters.maximumDepth,
          elementDepth,
        );

      collectElementNamespaces({
        element,
        namespaceUris,
      });

      for (
        const childNode of
        Array.from(
          element.childNodes,
        )
      ) {
        analyseNode({
          node: childNode,
          elementDepth:
            childNode.nodeType ===
            ELEMENT_NODE
              ? elementDepth + 1
              : elementDepth,
          counters,
          namespaceUris,
        });
      }

      break;
    }

    case TEXT_NODE: {
      const textValue =
        node.nodeValue?.trim() ?? "";

      if (textValue.length > 0) {
        counters.textNodeCount += 1;
      }

      break;
    }

    case CDATA_SECTION_NODE:
      counters.cdataSectionCount +=
        1;

      break;

    case COMMENT_NODE:
      counters.commentCount += 1;

      break;

    case PROCESSING_INSTRUCTION_NODE: {
      const processingInstruction =
        node as ProcessingInstruction;

      /*
       * XML declaration DOMParser-এর
       * child processing instruction
       * হিসেবে সাধারণত থাকে না।
       * তবুও target "xml" হলে সেটি
       * statistics থেকে বাদ দেওয়া হচ্ছে।
       */
      if (
        processingInstruction.target
          .toLowerCase() !== "xml"
      ) {
        counters.processingInstructionCount +=
          1;
      }

      break;
    }

    default:
      for (
        const childNode of
        Array.from(node.childNodes)
      ) {
        analyseNode({
          node: childNode,
          elementDepth,
          counters,
          namespaceUris,
        });
      }

      break;
  }
}

export function createXmlStatistics({
  document,
  originalInput,
  formattedText,
  minifiedText,
}: CreateXmlStatisticsArguments): XmlStatisticsResult {
  const counters: XmlNodeCounters = {
    elementCount: 0,
    attributeCount: 0,
    textNodeCount: 0,
    commentCount: 0,
    cdataSectionCount: 0,
    processingInstructionCount:
      0,
    maximumDepth: 0,
  };

  const namespaceUris =
    new Set<string>();

  for (
    const childNode of
    Array.from(document.childNodes)
  ) {
    analyseNode({
      node: childNode,

      elementDepth:
        childNode.nodeType ===
        ELEMENT_NODE
          ? 1
          : 0,

      counters,
      namespaceUris,
    });
  }

  const inputCharacterCount =
    originalInput.length;

  const formattedCharacterCount =
    formattedText.length;

  const minifiedCharacterCount =
    minifiedText.length;

  const characterDifference =
    inputCharacterCount -
    minifiedCharacterCount;

  return {
    rootElementName:
      document.documentElement
        ?.nodeName ?? "",

    elementCount:
      counters.elementCount,

    attributeCount:
      counters.attributeCount,

    textNodeCount:
      counters.textNodeCount,

    commentCount:
      counters.commentCount,

    cdataSectionCount:
      counters.cdataSectionCount,

    processingInstructionCount:
      counters.processingInstructionCount,

    namespaceCount:
      namespaceUris.size,

    maximumDepth:
      counters.maximumDepth,

    inputCharacterCount,

    formattedCharacterCount,

    minifiedCharacterCount,

    inputLineCount:
      countLines(originalInput),

    formattedLineCount:
      countLines(formattedText),

    minifiedLineCount:
      countLines(minifiedText),

    characterDifference,

    compressionPercentage:
      calculateCompressionPercentage({
        originalLength:
          inputCharacterCount,

        minifiedLength:
          minifiedCharacterCount,
      }),
  };
}