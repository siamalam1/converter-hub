import type {
  XmlFormattingModeOption,
  XmlFormattingOptions,
  XmlIndentationOption,
  XmlSourceOption,
} from "@/lib/xml/xml-formatter-types";

export const XML_FORMATTER_MAX_INPUT_LENGTH =
  2_000_000;

export const XML_FORMATTER_MAX_FILE_SIZE =
  Number.POSITIVE_INFINITY;

export const XML_FORMATTER_ACCEPTED_EXTENSIONS =
  [".xml", ".txt"] as const;

export const XML_FORMATTER_ACCEPTED_MIME_TYPES =
  [
    "application/xml",
    "text/xml",
    "application/xhtml+xml",
    "text/plain",
    "",
  ] as const;

export const XML_FORMATTER_FILE_ACCEPT =
  ".xml,.txt,application/xml,text/xml,application/xhtml+xml,text/plain";

export const XML_FORMATTER_FORMATTED_FILENAME =
  "formatted-xml.xml";

export const XML_FORMATTER_MINIFIED_FILENAME =
  "minified-xml.xml";

export const XML_FORMATTER_TEXT_FILENAME =
  "xml-result.txt";

export const XML_TREE_DEFAULT_EXPANDED_DEPTH =
  2;

export const XML_TREE_MAX_RENDER_DEPTH =
  100;

export const XML_TREE_INITIAL_VISIBLE_RESULTS =
  20;

export const DEFAULT_XML_FORMATTING_OPTIONS: XmlFormattingOptions =
  {
    mode: "pretty",
    indentation: "2-spaces",
    preserveDeclaration: true,
    preserveComments: true,
  };

export const XML_SOURCE_OPTIONS: XmlSourceOption[] =
  [
    {
      value: "text",
      label: "Write or paste XML",
      description:
        "Enter XML directly in the editor or paste it from the clipboard.",
      icon: "📝",
    },
    {
      value: "file",
      label: "Upload XML file",
      description:
        "Load XML content from a supported .xml or .txt file.",
      icon: "📁",
    },
  ];

export const XML_FORMATTING_MODE_OPTIONS: XmlFormattingModeOption[] =
  [
    {
      value: "pretty",
      label: "Pretty format",
      description:
        "Add indentation and line breaks to make XML easier to read.",
      icon: "✨",
    },
    {
      value: "minified",
      label: "Minify XML",
      description:
        "Remove unnecessary formatting whitespace to reduce output size.",
      icon: "📦",
    },
  ];

export const XML_INDENTATION_OPTIONS: XmlIndentationOption[] =
  [
    {
      value: "2-spaces",
      label: "2 spaces",
      description:
        "Use two spaces for every nested XML level.",
      preview: "··",
    },
    {
      value: "4-spaces",
      label: "4 spaces",
      description:
        "Use four spaces for every nested XML level.",
      preview: "····",
    },
    {
      value: "tab",
      label: "Tab",
      description:
        "Use one tab character for every nested XML level.",
      preview: "→",
    },
  ];

export const XML_FORMATTER_SAMPLE_XML = `<?xml version="1.0" encoding="UTF-8"?>
<catalog xmlns="https://example.com/catalog">
  <!-- Product catalogue -->
  <product id="1" category="jersey">
    <name>Argentina 2026 Home Kit</name>
    <price currency="BDT">1200</price>
    <stock>true</stock>
    <description><![CDATA[
      Player Edition jersey with breathable fabric.
    ]]></description>
  </product>
  <product id="2" category="jersey">
    <name>Argentina 2026 Away Kit</name>
    <price currency="BDT">1300</price>
    <stock>false</stock>
  </product>
</catalog>`;

export const XML_FORMATTER_STATUS_MESSAGES =
  {
    idle:
      "Enter XML or upload a supported file to begin.",

    processing:
      "Validating, formatting and analysing the XML content.",

    success:
      "XML validation and formatting completed.",

    error:
      "The XML content could not be processed.",
  } as const;

export const XML_VALIDATION_STATUS_MESSAGES =
  {
    idle:
      "XML has not been validated yet.",

    validating:
      "Checking XML syntax and document structure.",

    valid:
      "The supplied content is valid XML.",

    invalid:
      "The supplied content contains invalid XML syntax.",
  } as const;

export const XML_FILE_STATUS_MESSAGES =
  {
    idle:
      "Choose an XML or text file.",

    validating:
      "Checking the selected file.",

    reading:
      "Reading XML content from the file.",

    success:
      "The file content was loaded successfully.",

    error:
      "The selected file could not be read.",
  } as const;

export const XML_ERROR_MESSAGES =
  {
    emptyInput:
      "Enter, paste, or upload XML content first.",

    inputTooLong:
      "The XML content exceeds the maximum supported length.",

    invalidXml:
      "The supplied content is not valid XML.",

    parserError:
      "The browser XML parser reported a syntax error.",

    mismatchedTag:
      "An XML closing tag does not match its opening tag.",

    unclosedTag:
      "An XML element or structure was not closed correctly.",

    invalidAttribute:
      "An XML attribute contains invalid syntax.",

    multipleRootElements:
      "An XML document can contain only one root element.",

    fileTooLarge:
      "The selected file exceeds the maximum supported size.",

    unsupportedFile:
      "Select a supported .xml or .txt file.",

    fileReadFailed:
      "The selected file could not be read.",
  } as const;
