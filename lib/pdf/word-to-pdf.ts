import * as mammoth from "mammoth";
import {
  PDFDocument,
  StandardFonts,
  rgb,
  type PDFFont,
  type PDFPage,
} from "pdf-lib";

import type {
  WordPdfMargin,
  WordPdfOrientation,
  WordPdfPageSize,
} from "@/components/word-to-pdf/PdfOptions";

export type WordToPdfOptions = {
  pageSize: WordPdfPageSize;
  orientation: WordPdfOrientation;
  margin: WordPdfMargin;
};

export type WordToPdfResult = {
  file: File;
  pageCount: number;
  warnings: string[];
};

type DocumentBlockType =
  | "paragraph"
  | "heading-1"
  | "heading-2"
  | "heading-3"
  | "heading-4"
  | "heading-5"
  | "heading-6"
  | "list-item"
  | "blockquote";

type DocumentBlock = {
  type: DocumentBlockType;
  text: string;
  orderedList: boolean;
  listIndex?: number;
};

type TextStyle = {
  font: PDFFont;
  fontSize: number;
  lineHeight: number;
  spaceBefore: number;
  spaceAfter: number;
  indent: number;
};

type PageDimensions = {
  width: number;
  height: number;
};

const A4_PAGE: PageDimensions = {
  width: 595.28,
  height: 841.89,
};

const LETTER_PAGE: PageDimensions = {
  width: 612,
  height: 792,
};

const TEXT_COLOR = rgb(0.12, 0.12, 0.14);
const MUTED_TEXT_COLOR = rgb(0.3, 0.32, 0.36);

function isDocxFile(file: File): boolean {
  const normalizedName = file.name.toLowerCase();

  return (
    normalizedName.endsWith(".docx") ||
    file.type ===
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
  );
}

function createOutputFileName(fileName: string): string {
  const nameWithoutExtension =
    fileName.replace(/\.docx$/i, "").trim() || "word-document";

  const safeName = nameWithoutExtension.replace(
    /[<>:"/\\|?*\u0000-\u001F]/g,
    "-",
  );

  return `${safeName}.pdf`;
}

function getPageDimensions(
  pageSize: WordPdfPageSize,
  orientation: WordPdfOrientation,
): PageDimensions {
  const baseDimensions =
    pageSize === "letter" ? LETTER_PAGE : A4_PAGE;

  if (orientation === "landscape") {
    return {
      width: baseDimensions.height,
      height: baseDimensions.width,
    };
  }

  return baseDimensions;
}

function getMarginSize(margin: WordPdfMargin): number {
  switch (margin) {
    case "narrow":
      return 36;

    case "wide":
      return 72;

    case "normal":
    default:
      return 54;
  }
}

function normalizeText(text: string): string {
  return text
    .replace(/\u00A0/g, " ")
    .replace(/[ \t]+/g, " ")
    .replace(/\s+\n/g, "\n")
    .replace(/\n\s+/g, "\n")
    .trim();
}

/**
 * Standard PDF fonts use WinAnsi encoding. Common punctuation is
 * normalized, but unsupported characters must be rejected explicitly
 * instead of silently corrupting document text.
 */
function makeStandardFontSafe(text: string): string {
  const normalizedText = text
    .normalize("NFKC")
    .replace(/[“”„‟]/g, '"')
    .replace(/[‘’‚‛]/g, "'")
    .replace(/[–—]/g, "-")
    .replace(/…/g, "...")
    .replace(/\u2022/g, "-");

  if (
    /[^\x09\x0A\x0D\x20-\x7E\xA0-\xFF]/u.test(
      normalizedText,
    )
  ) {
    throw new Error(
      "This document contains characters that the current PDF font cannot represent. Convert the document to PDF in Word or use Latin-based text only; the converter will not replace unsupported text silently.",
    );
  }

  return normalizedText;
}

function parseDocumentBlocks(html: string): DocumentBlock[] {
  const parser = new DOMParser();
  const documentNode = parser.parseFromString(
    `<main>${html}</main>`,
    "text/html",
  );

  const root = documentNode.querySelector("main");

  if (!root) {
    return [];
  }

  const blocks: DocumentBlock[] = [];

  const supportedElements = root.querySelectorAll(
    "h1, h2, h3, h4, h5, h6, p, li, blockquote",
  );

  supportedElements.forEach((element) => {
    const text = normalizeText(element.textContent ?? "");

    if (!text) {
      return;
    }

    const tagName = element.tagName.toLowerCase();

    if (/^h[1-6]$/.test(tagName)) {
      blocks.push({
        type: `heading-${tagName.slice(1)}` as DocumentBlockType,
        text,
        orderedList: false,
      });

      return;
    }

    if (tagName === "li") {
      const parentList = element.closest("ol, ul");
      const orderedList = parentList?.tagName.toLowerCase() === "ol";

      let listIndex: number | undefined;

      if (orderedList && parentList) {
        const listItems = Array.from(parentList.children).filter(
          (child) => child.tagName.toLowerCase() === "li",
        );

        listIndex = listItems.indexOf(element) + 1;
      }

      blocks.push({
        type: "list-item",
        text,
        orderedList,
        listIndex,
      });

      return;
    }

    if (tagName === "blockquote") {
      blocks.push({
        type: "blockquote",
        text,
        orderedList: false,
      });

      return;
    }

    /*
     * A paragraph inside a list item is already represented by the
     * parent <li>, so it should not be added a second time.
     */
    if (element.closest("li")) {
      return;
    }

    blocks.push({
      type: "paragraph",
      text,
      orderedList: false,
    });
  });

  return blocks;
}

function getTextStyle(
  block: DocumentBlock,
  regularFont: PDFFont,
  boldFont: PDFFont,
  italicFont: PDFFont,
): TextStyle {
  switch (block.type) {
    case "heading-1":
      return {
        font: boldFont,
        fontSize: 24,
        lineHeight: 31,
        spaceBefore: 8,
        spaceAfter: 12,
        indent: 0,
      };

    case "heading-2":
      return {
        font: boldFont,
        fontSize: 20,
        lineHeight: 27,
        spaceBefore: 7,
        spaceAfter: 10,
        indent: 0,
      };

    case "heading-3":
      return {
        font: boldFont,
        fontSize: 17,
        lineHeight: 23,
        spaceBefore: 6,
        spaceAfter: 8,
        indent: 0,
      };

    case "heading-4":
      return {
        font: boldFont,
        fontSize: 15,
        lineHeight: 21,
        spaceBefore: 5,
        spaceAfter: 7,
        indent: 0,
      };

    case "heading-5":
    case "heading-6":
      return {
        font: boldFont,
        fontSize: 13,
        lineHeight: 19,
        spaceBefore: 4,
        spaceAfter: 6,
        indent: 0,
      };

    case "list-item":
      return {
        font: regularFont,
        fontSize: 11,
        lineHeight: 17,
        spaceBefore: 0,
        spaceAfter: 3,
        indent: 18,
      };

    case "blockquote":
      return {
        font: italicFont,
        fontSize: 11,
        lineHeight: 17,
        spaceBefore: 3,
        spaceAfter: 7,
        indent: 18,
      };

    case "paragraph":
    default:
      return {
        font: regularFont,
        fontSize: 11,
        lineHeight: 17,
        spaceBefore: 0,
        spaceAfter: 7,
        indent: 0,
      };
  }
}

function splitLongWord(
  word: string,
  font: PDFFont,
  fontSize: number,
  maxWidth: number,
): string[] {
  const fragments: string[] = [];
  let currentFragment = "";

  for (const character of word) {
    const nextFragment = currentFragment + character;
    const nextWidth = font.widthOfTextAtSize(
      nextFragment,
      fontSize,
    );

    if (nextWidth <= maxWidth || currentFragment.length === 0) {
      currentFragment = nextFragment;
      continue;
    }

    fragments.push(currentFragment);
    currentFragment = character;
  }

  if (currentFragment) {
    fragments.push(currentFragment);
  }

  return fragments;
}

function wrapText(
  text: string,
  font: PDFFont,
  fontSize: number,
  maxWidth: number,
): string[] {
  const safeText = makeStandardFontSafe(text);
  const paragraphs = safeText.split(/\r?\n/);
  const lines: string[] = [];

  paragraphs.forEach((paragraph, paragraphIndex) => {
    const words = paragraph.split(/\s+/).filter(Boolean);
    let currentLine = "";

    words.forEach((word) => {
      const wordParts =
        font.widthOfTextAtSize(word, fontSize) > maxWidth
          ? splitLongWord(word, font, fontSize, maxWidth)
          : [word];

      wordParts.forEach((wordPart) => {
        const proposedLine = currentLine
          ? `${currentLine} ${wordPart}`
          : wordPart;

        const proposedWidth = font.widthOfTextAtSize(
          proposedLine,
          fontSize,
        );

        if (proposedWidth <= maxWidth) {
          currentLine = proposedLine;
          return;
        }

        if (currentLine) {
          lines.push(currentLine);
        }

        currentLine = wordPart;
      });
    });

    if (currentLine) {
      lines.push(currentLine);
      currentLine = "";
    }

    if (
      paragraphIndex < paragraphs.length - 1 &&
      lines.at(-1) !== ""
    ) {
      lines.push("");
    }
  });

  return lines.length > 0 ? lines : [""];
}

function createPdfPage(
  pdfDocument: PDFDocument,
  dimensions: PageDimensions,
): PDFPage {
  return pdfDocument.addPage([
    dimensions.width,
    dimensions.height,
  ]);
}

export async function convertWordToPdf(
  file: File,
  options: WordToPdfOptions,
): Promise<WordToPdfResult> {
  if (!isDocxFile(file)) {
    throw new Error(
      `"${file.name}" is not a valid DOCX Word document.`,
    );
  }

  if (file.size === 0) {
    throw new Error(`"${file.name}" is empty.`);
  }

  try {
    const sourceBuffer = await file.arrayBuffer();

    const mammothResult = await mammoth.convertToHtml({
      arrayBuffer: sourceBuffer,
    });

    const blocks = parseDocumentBlocks(mammothResult.value);

    if (blocks.length === 0) {
      throw new Error(
        `"${file.name}" does not contain readable document text.`,
      );
    }

    try {
      blocks.forEach((block) => {
        makeStandardFontSafe(block.text);
      });
    } catch (encodingError) {
      throw new Error(
        `"${file.name}" cannot be converted safely. ${
          encodingError instanceof Error
            ? encodingError.message
            : "The document contains unsupported text."
        }`,
      );
    }

    const pdfDocument = await PDFDocument.create();

    const regularFont = await pdfDocument.embedFont(
      StandardFonts.Helvetica,
    );

    const boldFont = await pdfDocument.embedFont(
      StandardFonts.HelveticaBold,
    );

    const italicFont = await pdfDocument.embedFont(
      StandardFonts.HelveticaOblique,
    );

    const dimensions = getPageDimensions(
      options.pageSize,
      options.orientation,
    );

    const margin = getMarginSize(options.margin);
    const contentWidth = dimensions.width - margin * 2;
    const pageBottom = margin;

    if (contentWidth <= 0) {
      throw new Error("The selected PDF margins are too large.");
    }

    let currentPage = createPdfPage(pdfDocument, dimensions);
    let currentY = dimensions.height - margin;

    const addNewPage = () => {
      currentPage = createPdfPage(pdfDocument, dimensions);
      currentY = dimensions.height - margin;
    };

    blocks.forEach((block) => {
      const style = getTextStyle(
        block,
        regularFont,
        boldFont,
        italicFont,
      );

      let prefix = "";

      if (block.type === "list-item") {
        prefix = block.orderedList
          ? `${block.listIndex ?? 1}. `
          : "- ";
      }

      if (block.type === "blockquote") {
        prefix = "| ";
      }

      const availableWidth = contentWidth - style.indent;

      const lines = wrapText(
        `${prefix}${block.text}`,
        style.font,
        style.fontSize,
        availableWidth,
      );

      const requiredFirstLineSpace =
        style.spaceBefore + style.lineHeight;

      if (currentY - requiredFirstLineSpace < pageBottom) {
        addNewPage();
      } else {
        currentY -= style.spaceBefore;
      }

      lines.forEach((line) => {
        if (currentY - style.lineHeight < pageBottom) {
          addNewPage();
        }

        if (line) {
          currentPage.drawText(line, {
            x: margin + style.indent,
            y: currentY - style.fontSize,
            size: style.fontSize,
            font: style.font,
            color:
              block.type === "blockquote"
                ? MUTED_TEXT_COLOR
                : TEXT_COLOR,
            maxWidth: availableWidth,
          });
        }

        currentY -= style.lineHeight;
      });

      currentY -= style.spaceAfter;
    });

    pdfDocument.setTitle(
      file.name.replace(/\.docx$/i, "") || "Word document",
    );

    pdfDocument.setCreator("AM Converter Tools");
    pdfDocument.setProducer("AM Converter Tools");
    pdfDocument.setCreationDate(new Date());
    pdfDocument.setModificationDate(new Date());

    const outputBytes = await pdfDocument.save({
      useObjectStreams: true,
      addDefaultPage: false,
      updateFieldAppearances: false,
    });

    const outputBuffer = new Uint8Array(outputBytes).buffer;

    const outputFile = new File(
      [outputBuffer],
      createOutputFileName(file.name),
      {
        type: "application/pdf",
        lastModified: Date.now(),
      },
    );

    const warnings = mammothResult.messages.map((message) =>
      typeof message.message === "string"
        ? message.message
        : "Some Word document formatting could not be preserved.",
    );

    return {
      file: outputFile,
      pageCount: pdfDocument.getPageCount(),
      warnings,
    };
  } catch (error) {
    if (
      error instanceof Error &&
      error.message.startsWith(`"${file.name}"`)
    ) {
      throw error;
    }

    console.error("Word to PDF conversion engine failed:", error);

    throw new Error(
      `Unable to convert "${file.name}" to PDF. The Word document may be damaged, password-protected, or unsupported.`,
    );
  }
}
