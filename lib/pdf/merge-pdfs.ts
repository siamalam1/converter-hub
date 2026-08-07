import { PDFDocument } from "pdf-lib";
import {
  assertPdfFileSize,
  assertPdfPageCount,
  MAX_MERGED_PDF_TOTAL_BYTES,
  MAX_PDF_PAGE_COUNT,
} from "@/lib/pdf/pdf-limits";

export type MergePdfsOptions = {
  fileName?: string;
};

function createPdfFileName(fileName?: string): string {
  const cleanName = fileName
    ?.trim()
    .replace(/\.pdf$/i, "")
    .replace(/[<>:"/\\|?*\u0000-\u001F]/g, "-");

  return `${cleanName || "merged-document"}.pdf`;
}

function isPdfFile(file: File): boolean {
  return (
    file.type === "application/pdf" ||
    file.name.toLowerCase().endsWith(".pdf")
  );
}

export async function mergePdfs(
  files: File[],
  options: MergePdfsOptions = {},
): Promise<File> {
  if (files.length < 2) {
    throw new Error("Please select at least two PDF files.");
  }

  const invalidFile = files.find((file) => !isPdfFile(file));

  if (invalidFile) {
    throw new Error(`"${invalidFile.name}" is not a valid PDF file.`);
  }

  files.forEach(assertPdfFileSize);

  const totalInputBytes = files.reduce(
    (total, file) =>
      total + file.size,
    0,
  );

  if (
    totalInputBytes >
    MAX_MERGED_PDF_TOTAL_BYTES
  ) {
    throw new Error(
      "Selected PDFs exceed the 150 MB combined browser safety limit.",
    );
  }

  const mergedDocument = await PDFDocument.create();

  mergedDocument.setTitle("Merged PDF");
  mergedDocument.setCreator("AM Converter Tools");
  mergedDocument.setProducer("AM Converter Tools");

  for (const file of files) {
    try {
      const sourceBytes = await file.arrayBuffer();

      const sourceDocument = await PDFDocument.load(sourceBytes, {
        ignoreEncryption: false,
        updateMetadata: false,
      });

      const pageIndices = sourceDocument.getPageIndices();

      assertPdfPageCount(
        file.name,
        pageIndices.length,
      );

      if (
        mergedDocument.getPageCount() +
          pageIndices.length >
        MAX_PDF_PAGE_COUNT
      ) {
        throw new Error(
          `"${file.name}" would make the merged PDF exceed the ${MAX_PDF_PAGE_COUNT}-page browser safety limit.`,
        );
      }

      const copiedPages = await mergedDocument.copyPages(
        sourceDocument,
        pageIndices,
      );

      for (const page of copiedPages) {
        mergedDocument.addPage(page);
      }
    } catch (error) {
      if (error instanceof Error) {
        const message = error.message.toLowerCase();

        if (
          message.includes("encrypted") ||
          message.includes("password")
        ) {
          throw new Error(
            `"${file.name}" is password-protected or encrypted and cannot be merged.`,
          );
        }

        if (error.message.startsWith(`"${file.name}"`)) {
          throw error;
        }
      }

      throw new Error(
        `Unable to read "${file.name}". The PDF may be damaged or unsupported.`,
      );
    }
  }

  const pageCount = mergedDocument.getPageCount();

  if (pageCount === 0) {
    throw new Error("The selected PDFs do not contain any pages.");
  }

  const mergedBytes = await mergedDocument.save();
  const mergedBuffer = new Uint8Array(mergedBytes).buffer;

  return new File(
    [mergedBuffer],
    createPdfFileName(options.fileName),
    {
      type: "application/pdf",
      lastModified: Date.now(),
    },
  );
}
