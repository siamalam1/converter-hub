import {
  GlobalWorkerOptions,
  getDocument,
  type PDFDocumentLoadingTask,
  type PDFDocumentProxy,
} from "pdfjs-dist/legacy/build/pdf.mjs";

import {
  Document,
  HeadingLevel,
  Packer,
  Paragraph,
  TextRun,
} from "docx";

import type {
  PdfWordLayoutMode,
  PdfWordParagraphSpacing,
} from "@/components/pdf-to-word/ConversionOptions";
import {
  assertPdfFileSize,
  assertPdfPageCount,
  MAX_PDF_TEXT_ITEMS_PER_PAGE,
  MAX_PDF_TO_WORD_CHARACTERS,
} from "@/lib/pdf/pdf-limits";

GlobalWorkerOptions.workerSrc = new URL(
  "pdfjs-dist/legacy/build/pdf.worker.min.mjs",
  import.meta.url,
).toString();

export type PdfToWordOptions = {
  layoutMode: PdfWordLayoutMode;
  paragraphSpacing: PdfWordParagraphSpacing;
  preservePageBreaks: boolean;
  includePageHeadings: boolean;
  onProgress?: (
    completedPages: number,
    totalPages: number,
  ) => void;
};

export type PdfToWordResult = {
  file: File;
  totalPages: number;
  pagesWithText: number;
  extractedParagraphs: number;
  warnings: string[];
};

type LoadedPdfDocument = {
  loadingTask: PDFDocumentLoadingTask;
  pdfDocument: PDFDocumentProxy;
};

type ExtractedTextItem = {
  text: string;
  x: number;
  y: number;
  width: number;
  height: number;
  hasEndOfLine: boolean;
};

type ExtractedLine = {
  text: string;
  y: number;
  height: number;
};

type ExtractedPage = {
  pageNumber: number;
  lines: ExtractedLine[];
  characterCount: number;
};

const LINE_Y_TOLERANCE = 3;
const WORD_GAP_TOLERANCE = 2;

function isPdfFile(file: File): boolean {
  return (
    file.type === "application/pdf" ||
    file.name.toLowerCase().endsWith(".pdf")
  );
}

function createOutputFileName(fileName: string): string {
  const nameWithoutExtension =
    fileName.replace(/\.pdf$/i, "").trim() || "pdf-document";

  const safeName = nameWithoutExtension.replace(
    /[<>:"/\\|?*\u0000-\u001F]/g,
    "-",
  );

  return `${safeName}.docx`;
}

function normalizeText(text: string): string {
  return text
    .replace(/\u00A0/g, " ")
    .replace(/[ \t]+/g, " ")
    .trim();
}



function getParagraphSpacingAfter(
  spacing: PdfWordParagraphSpacing,
): number {
  switch (spacing) {
    case "compact":
      return 80;

    case "relaxed":
      return 280;

    case "normal":
    default:
      return 160;
  }
}

function getLineSpacingAfter(
  spacing: PdfWordParagraphSpacing,
): number {
  switch (spacing) {
    case "compact":
      return 20;

    case "relaxed":
      return 100;

    case "normal":
    default:
      return 60;
  }
}

function shouldInsertSpace(
  previousItem: ExtractedTextItem,
  currentItem: ExtractedTextItem,
): boolean {
  if (
    previousItem.text.endsWith(" ") ||
    currentItem.text.startsWith(" ")
  ) {
    return false;
  }

  const previousRightEdge =
    previousItem.x + Math.max(0, previousItem.width);

  const horizontalGap = currentItem.x - previousRightEdge;

  return horizontalGap > WORD_GAP_TOLERANCE;
}

function groupItemsIntoLines(
  items: ExtractedTextItem[],
): ExtractedLine[] {
  const sortedItems = [...items].sort((first, second) => {
    const verticalDifference = second.y - first.y;

    if (Math.abs(verticalDifference) > LINE_Y_TOLERANCE) {
      return verticalDifference;
    }

    return first.x - second.x;
  });

  const lineGroups: ExtractedTextItem[][] = [];

  for (const item of sortedItems) {
    const existingGroup =
      lineGroups[lineGroups.length - 1];
    const referenceItem =
      existingGroup?.[0];

    if (
      existingGroup &&
      referenceItem &&
      Math.abs(referenceItem.y - item.y) <=
        LINE_Y_TOLERANCE
    ) {
      existingGroup.push(item);
      continue;
    }

    lineGroups.push([item]);
  }

  return lineGroups
    .map((group) => {
      const sortedGroup = [...group].sort(
        (first, second) => first.x - second.x,
      );

      let lineText = "";

      sortedGroup.forEach((item, index) => {
        const text = normalizeText(item.text);

        if (!text) {
          return;
        }

        const previousItem = sortedGroup[index - 1];

        if (
          lineText &&
          previousItem &&
          shouldInsertSpace(previousItem, item)
        ) {
          lineText += " ";
        }

        lineText += text;
      });

      return {
        text: normalizeText(lineText),
        y: sortedGroup[0]?.y ?? 0,
        height: sortedGroup.reduce(
          (maximumHeight, item) =>
            Math.max(
              maximumHeight,
              item.height,
              1,
            ),
          1,
        ),
      };
    })
    .filter((line) => line.text.length > 0)
    .sort((first, second) => second.y - first.y);
}

function shouldJoinLines(
  currentLine: ExtractedLine,
  nextLine: ExtractedLine,
): boolean {
  const verticalGap =
    currentLine.y - nextLine.y - currentLine.height;

  const estimatedLineHeight = Math.max(
    currentLine.height,
    nextLine.height,
    8,
  );

  const looksLikeParagraphGap =
    verticalGap > estimatedLineHeight * 0.9;

  const currentEndsSentence =
    /[.!?;:]["')\]]?$/.test(currentLine.text);

  const nextStartsLowercase =
    /^[a-zà-ÿ]/.test(nextLine.text);

  if (looksLikeParagraphGap) {
    return false;
  }

  if (currentLine.text.endsWith("-")) {
    return true;
  }

  if (!currentEndsSentence) {
    return true;
  }

  return nextStartsLowercase;
}

function joinParagraphLines(lines: ExtractedLine[]): string {
  return lines.reduce((paragraph, line, index) => {
    if (index === 0) {
      return line.text;
    }

    if (paragraph.endsWith("-")) {
      return `${paragraph.slice(0, -1)}${line.text}`;
    }

    return `${paragraph} ${line.text}`;
  }, "");
}

function groupLinesIntoParagraphs(
  lines: ExtractedLine[],
): string[] {
  if (lines.length === 0) {
    return [];
  }

  const paragraphGroups: ExtractedLine[][] = [];
  let currentGroup: ExtractedLine[] = [lines[0]];

  for (let index = 1; index < lines.length; index += 1) {
    const previousLine = lines[index - 1];
    const currentLine = lines[index];

    if (
      previousLine &&
      currentLine &&
      shouldJoinLines(previousLine, currentLine)
    ) {
      currentGroup.push(currentLine);
      continue;
    }

    paragraphGroups.push(currentGroup);
    currentGroup = [currentLine];
  }

  paragraphGroups.push(currentGroup);

  return paragraphGroups
    .map(joinParagraphLines)
    .map(normalizeText)
    .filter(Boolean);
}

function createSimpleParagraphs(
  page: ExtractedPage,
  spacing: PdfWordParagraphSpacing,
): Paragraph[] {
  const spacingAfter = getLineSpacingAfter(spacing);

  return page.lines.map(
    (line) =>
      new Paragraph({
        spacing: {
          after: spacingAfter,
          line: 276,
        },
        children: [
          new TextRun({
            text: line.text,
            size: 22,
          }),
        ],
      }),
  );
}

function createStructuredParagraphs(
  page: ExtractedPage,
  spacing: PdfWordParagraphSpacing,
): Paragraph[] {
  const spacingAfter = getParagraphSpacingAfter(spacing);
  const paragraphs = groupLinesIntoParagraphs(page.lines);

  return paragraphs.map(
    (text) =>
      new Paragraph({
        spacing: {
          after: spacingAfter,
          line: 276,
        },
        children: [
          new TextRun({
            text,
            size: 22,
          }),
        ],
      }),
  );
}

function createPageHeading(pageNumber: number): Paragraph {
  return new Paragraph({
    heading: HeadingLevel.HEADING_2,
    spacing: {
      before: 120,
      after: 160,
    },
    children: [
      new TextRun({
        text: `Page ${pageNumber}`,
        bold: true,
        size: 28,
      }),
    ],
  });
}

function createNoTextParagraph(pageNumber: number): Paragraph {
  return new Paragraph({
    spacing: {
      after: 160,
    },
    children: [
      new TextRun({
        text: `[No selectable text found on PDF page ${pageNumber}]`,
        italics: true,
        color: "666666",
        size: 20,
      }),
    ],
  });
}

async function loadPdfDocument(
  file: File,
): Promise<LoadedPdfDocument> {
  const sourceBytes = new Uint8Array(await file.arrayBuffer());

  const loadingTask = getDocument({
    data: sourceBytes,
    useWorkerFetch: true,
    useSystemFonts: true,
  });

  const pdfDocument = await loadingTask.promise;

  return {
    loadingTask,
    pdfDocument,
  };
}

async function extractPageText(
  pdfDocument: PDFDocumentProxy,
  pageNumber: number,
  fileName: string,
): Promise<ExtractedPage> {
  const page = await pdfDocument.getPage(pageNumber);

  try {
    const textContent = await page.getTextContent({
      includeMarkedContent: false,
      disableNormalization: false,
    });

    if (
      textContent.items.length >
      MAX_PDF_TEXT_ITEMS_PER_PAGE
    ) {
      throw new Error(
        `"${fileName}" has more than ${MAX_PDF_TEXT_ITEMS_PER_PAGE.toLocaleString()} text elements on page ${pageNumber}.`,
      );
    }

    let characterCount = 0;

    const textItems: ExtractedTextItem[] =
  textContent.items.flatMap((item) => {
    /*
     * PDF.js types textContent.items as:
     * TextItem | TextMarkedContent.
     *
     * Only TextItem contains str, transform, width,
     * height, and hasEOL.
     */
    if (!("str" in item)) {
      return [];
    }

    const normalizedText = normalizeText(item.str);

    if (!normalizedText) {
      return [];
    }

    characterCount +=
      normalizedText.length;

    return [
      {
        text: normalizedText,
        x: item.transform[4] ?? 0,
        y: item.transform[5] ?? 0,
        width: item.width,
        height: item.height,
        hasEndOfLine: item.hasEOL,
      },
    ];
  });

    return {
      pageNumber,
      lines: groupItemsIntoLines(textItems),
      characterCount,
    };
  } finally {
    page.cleanup();
  }
}

function createPdfError(
  fileName: string,
  error: unknown,
): Error {
  if (error instanceof Error) {
    const normalizedMessage = error.message.toLowerCase();
    const normalizedName = error.name.toLowerCase();

    if (
      normalizedName.includes("password") ||
      normalizedMessage.includes("password") ||
      normalizedMessage.includes("encrypted")
    ) {
      return new Error(
        `"${fileName}" is password-protected or encrypted and cannot be converted.`,
      );
    }

    if (
      normalizedName.includes("invalidpdf") ||
      normalizedMessage.includes("invalid pdf") ||
      normalizedMessage.includes("invalidpdf")
    ) {
      return new Error(
        `"${fileName}" is damaged or is not a valid PDF document.`,
      );
    }

    if (
      normalizedName.includes("missingpdf") ||
      normalizedMessage.includes("missing pdf")
    ) {
      return new Error(`Unable to read "${fileName}".`);
    }

    if (
      error.message.startsWith(`"${fileName}"`) ||
      error.message.startsWith("The generated Word")
    ) {
      return error;
    }
  }

  return new Error(
    `Unable to convert "${fileName}" to Word. The PDF may be damaged or unsupported.`,
  );
}

export async function getPdfPageCount(
  file: File,
): Promise<number> {
  if (!isPdfFile(file)) {
    throw new Error(`"${file.name}" is not a valid PDF file.`);
  }

  if (file.size === 0) {
    throw new Error(`"${file.name}" is empty.`);
  }

  assertPdfFileSize(file);

  let loadingTask: PDFDocumentLoadingTask | null = null;

  try {
    const loadedPdf = await loadPdfDocument(file);

    loadingTask = loadedPdf.loadingTask;

    assertPdfPageCount(
      file.name,
      loadedPdf.pdfDocument.numPages,
    );

    return loadedPdf.pdfDocument.numPages;
  } catch (error) {
    throw createPdfError(file.name, error);
  } finally {
    if (loadingTask) {
      await loadingTask.destroy();
    }
  }
}

export async function convertPdfToWord(
  file: File,
  options: PdfToWordOptions,
): Promise<PdfToWordResult> {
  if (!isPdfFile(file)) {
    throw new Error(`"${file.name}" is not a valid PDF file.`);
  }

  if (file.size === 0) {
    throw new Error(`"${file.name}" is empty.`);
  }

  assertPdfFileSize(file);

  let loadingTask: PDFDocumentLoadingTask | null = null;

  try {
    const loadedPdf = await loadPdfDocument(file);

    loadingTask = loadedPdf.loadingTask;

    const { pdfDocument } = loadedPdf;
    const totalPages = pdfDocument.numPages;
    assertPdfPageCount(
      file.name,
      totalPages,
    );

    if (totalPages <= 0) {
      throw new Error(
        `"${file.name}" does not contain any pages.`,
      );
    }

    const extractedPages: ExtractedPage[] = [];
    let totalExtractedCharacters = 0;

    options.onProgress?.(0, totalPages);

    for (
      let pageNumber = 1;
      pageNumber <= totalPages;
      pageNumber += 1
    ) {
      const extractedPage = await extractPageText(
        pdfDocument,
        pageNumber,
        file.name,
      );

      totalExtractedCharacters +=
        extractedPage.characterCount;

      if (
        totalExtractedCharacters >
        MAX_PDF_TO_WORD_CHARACTERS
      ) {
        throw new Error(
          `"${file.name}" contains more than ${MAX_PDF_TO_WORD_CHARACTERS.toLocaleString()} selectable characters. Convert a smaller page range.`,
        );
      }

      extractedPages.push(extractedPage);

      options.onProgress?.(pageNumber, totalPages);
    }

    const pagesWithText = extractedPages.filter(
      (page) => page.lines.length > 0,
    ).length;

    if (pagesWithText === 0) {
      throw new Error(
        `"${file.name}" does not contain selectable text. It may be a scanned or image-only PDF.`,
      );
    }

    const documentChildren: Paragraph[] = [];
    let extractedParagraphs = 0;

    extractedPages.forEach((page, pageIndex) => {
      if (pageIndex > 0 && options.preservePageBreaks) {
        documentChildren.push(
          new Paragraph({
            pageBreakBefore: true,
          }),
        );
      }

      if (options.includePageHeadings) {
        documentChildren.push(
          createPageHeading(page.pageNumber),
        );
      }

      if (page.lines.length === 0) {
        documentChildren.push(
          createNoTextParagraph(page.pageNumber),
        );

        return;
      }

      const pageParagraphs =
        options.layoutMode === "structured"
          ? createStructuredParagraphs(
              page,
              options.paragraphSpacing,
            )
          : createSimpleParagraphs(
              page,
              options.paragraphSpacing,
            );

      extractedParagraphs += pageParagraphs.length;
      documentChildren.push(...pageParagraphs);
    });

    const wordDocument = new Document({
      creator: "AM Converter Tools",
      title:
        file.name.replace(/\.pdf$/i, "") ||
        "Converted PDF document",
      description:
        "Editable Word document converted from a PDF file.",
      sections: [
        {
          properties: {},
          children: documentChildren,
        },
      ],
    });

    const outputBlob = await Packer.toBlob(wordDocument);

    if (outputBlob.size === 0) {
      throw new Error(
        "The generated Word document is empty.",
      );
    }

    const outputFile = new File(
      [outputBlob],
      createOutputFileName(file.name),
      {
        type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        lastModified: Date.now(),
      },
    );

    const warnings: string[] = [];

    if (pagesWithText < totalPages) {
      const pagesWithoutText = totalPages - pagesWithText;

      warnings.push(
        `${pagesWithoutText} ${
          pagesWithoutText === 1 ? "page does" : "pages do"
        } not contain selectable text and may contain scanned images.`,
      );
    }

    if (options.layoutMode === "structured") {
      warnings.push(
        "Paragraph grouping is estimated from PDF text positions and may differ from the original layout.",
      );
    }

    warnings.push(
      "Complex tables, columns, images, fonts, and exact PDF positioning may not be preserved.",
    );

    return {
      file: outputFile,
      totalPages,
      pagesWithText,
      extractedParagraphs,
      warnings,
    };
  } catch (error) {
    console.error("PDF to Word conversion engine failed:", error);

    throw createPdfError(file.name, error);
  } finally {
    if (loadingTask) {
      await loadingTask.destroy();
    }
  }
}
