import { PDFDocument } from "pdf-lib";

import type { PdfCompressionLevel } from "@/components/pdf-compressor/CompressionOptions";

export type CompressPdfOptions = {
  level: PdfCompressionLevel;
  fileName?: string;
};

export type CompressPdfResult = {
  file: File;
  originalSize: number;
  compressedSize: number;
  savedBytes: number;
  savedPercentage: number;
  wasReduced: boolean;
};

function isPdfFile(file: File): boolean {
  return (
    file.type === "application/pdf" ||
    file.name.toLowerCase().endsWith(".pdf")
  );
}

function createOutputFileName(
  originalFileName: string,
  customFileName?: string,
): string {
  const sourceName =
    customFileName?.trim() ||
    originalFileName.replace(/\.pdf$/i, "") ||
    "compressed-document";

  const cleanName = sourceName
    .replace(/\.pdf$/i, "")
    .replace(/[<>:"/\\|?*\u0000-\u001F]/g, "-");

  return `${cleanName}-compressed.pdf`;
}

function getObjectsPerTick(level: PdfCompressionLevel): number {
  switch (level) {
    case "high":
      return 25;

    case "medium":
      return 50;

    case "low":
    default:
      return 100;
  }
}

function calculateSavedPercentage(
  originalSize: number,
  compressedSize: number,
): number {
  if (originalSize <= 0 || compressedSize >= originalSize) {
    return 0;
  }

  return Number(
    (((originalSize - compressedSize) / originalSize) * 100).toFixed(2),
  );
}

export async function compressPdf(
  file: File,
  options: CompressPdfOptions,
): Promise<CompressPdfResult> {
  if (!isPdfFile(file)) {
    throw new Error(`"${file.name}" is not a valid PDF file.`);
  }

  if (file.size === 0) {
    throw new Error(`"${file.name}" is empty.`);
  }

  try {
    const sourceBytes = await file.arrayBuffer();

    const pdfDocument = await PDFDocument.load(sourceBytes, {
      ignoreEncryption: false,
      updateMetadata: false,
      throwOnInvalidObject: true,
    });

    if (pdfDocument.getPageCount() === 0) {
      throw new Error(`"${file.name}" does not contain any pages.`);
    }

    if (options.level === "medium" || options.level === "high") {
      pdfDocument.setTitle("");
      pdfDocument.setAuthor("");
      pdfDocument.setSubject("");
      pdfDocument.setKeywords([]);
      pdfDocument.setProducer("ConverterHub");
      pdfDocument.setCreator("ConverterHub");
    }

    const compressedBytes = await pdfDocument.save({
      useObjectStreams: true,
      addDefaultPage: false,
      objectsPerTick: getObjectsPerTick(options.level),
      updateFieldAppearances: false,
    });

    const compressedBuffer = new Uint8Array(compressedBytes).buffer;

    const compressedFile = new File(
      [compressedBuffer],
      createOutputFileName(file.name, options.fileName),
      {
        type: "application/pdf",
        lastModified: Date.now(),
      },
    );

    const savedBytes = Math.max(0, file.size - compressedFile.size);
    const savedPercentage = calculateSavedPercentage(
      file.size,
      compressedFile.size,
    );

    return {
      file: compressedFile,
      originalSize: file.size,
      compressedSize: compressedFile.size,
      savedBytes,
      savedPercentage,
      wasReduced: compressedFile.size < file.size,
    };
  } catch (error) {
    if (error instanceof Error) {
      const message = error.message.toLowerCase();

      if (
        message.includes("encrypted") ||
        message.includes("password")
      ) {
        throw new Error(
          `"${file.name}" is password-protected or encrypted and cannot be compressed.`,
        );
      }

      if (error.message.startsWith(`"${file.name}"`)) {
        throw error;
      }
    }

    throw new Error(
      `Unable to compress "${file.name}". The PDF may be damaged or unsupported.`,
    );
  }
}