import { PDFDocument, type PDFImage } from "pdf-lib";

import type {
  PdfMargin,
  PdfOrientation,
  PdfPageSize,
} from "@/components/image-to-pdf/PdfOptions";
import { readEncodedImageDimensions } from "@/lib/image/read-image-dimensions";
import {
  MAX_IMAGE_DIMENSION,
  MAX_IMAGE_PIXELS,
  MAX_IMAGE_TO_PDF_FILE_COUNT,
  MAX_IMAGE_TO_PDF_FILE_SIZE_BYTES,
  MAX_IMAGE_TO_PDF_TOTAL_BYTES,
  MAX_TOTAL_IMAGE_PIXELS,
} from "@/lib/pdf/pdf-limits";

export type ImagesToPdfOptions = {
  pageSize: PdfPageSize;
  orientation: PdfOrientation;
  margin: PdfMargin;
  fileName?: string;
};

type ImageData = {
  bytes: Uint8Array;
  type: "image/jpeg" | "image/png";
  width: number;
  height: number;
  pixels: number;
};

const PAGE_SIZES = {
  a4: {
    width: 595.28,
    height: 841.89,
  },
  letter: {
    width: 612,
    height: 792,
  },
} as const;

const MARGIN_SIZES: Record<PdfMargin, number> = {
  none: 0,
  small: 24,
  large: 48,
};

function loadImage(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const imageUrl = URL.createObjectURL(file);
    const image = new Image();

    image.onload = () => {
      URL.revokeObjectURL(imageUrl);
      resolve(image);
    };

    image.onerror = () => {
      URL.revokeObjectURL(imageUrl);
      reject(new Error(`Unable to load "${file.name}".`));
    };

    image.src = imageUrl;
  });
}

function canvasToBlob(
  canvas: HTMLCanvasElement,
  type: "image/jpeg" | "image/png",
  quality?: number,
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error("Unable to process an uploaded image."));
          return;
        }

        resolve(blob);
      },
      type,
      quality,
    );
  });
}

async function prepareImage(file: File): Promise<ImageData> {
  const encodedDimensions =
    await readEncodedImageDimensions(file);

  if (
    encodedDimensions.width > MAX_IMAGE_DIMENSION ||
    encodedDimensions.height > MAX_IMAGE_DIMENSION
  ) {
    throw new Error(
      `"${file.name}" exceeds the ${MAX_IMAGE_DIMENSION.toLocaleString()}-pixel width or height browser safety limit.`,
    );
  }

  const encodedPixels =
    encodedDimensions.width *
    encodedDimensions.height;

  if (
    !Number.isSafeInteger(encodedPixels) ||
    encodedPixels > MAX_IMAGE_PIXELS
  ) {
    throw new Error(
      `"${file.name}" exceeds the ${MAX_IMAGE_PIXELS.toLocaleString()}-pixel browser safety limit.`,
    );
  }

  const image = await loadImage(file);

  if (image.naturalWidth <= 0 || image.naturalHeight <= 0) {
    throw new Error(`"${file.name}" has invalid image dimensions.`);
  }

  if (
    image.naturalWidth > MAX_IMAGE_DIMENSION ||
    image.naturalHeight > MAX_IMAGE_DIMENSION
  ) {
    throw new Error(
      `"${file.name}" exceeds the ${MAX_IMAGE_DIMENSION.toLocaleString()}-pixel width or height browser safety limit.`,
    );
  }

  const pixels =
    image.naturalWidth *
    image.naturalHeight;

  if (
    !Number.isSafeInteger(pixels) ||
    pixels > MAX_IMAGE_PIXELS
  ) {
    throw new Error(
      `"${file.name}" exceeds the ${MAX_IMAGE_PIXELS.toLocaleString()}-pixel browser safety limit.`,
    );
  }

  const canvas = document.createElement("canvas");
  const context = canvas.getContext("2d");

  if (!context) {
    throw new Error("Canvas is not supported by this browser.");
  }

  canvas.width = image.naturalWidth;
  canvas.height = image.naturalHeight;

  const shouldUseJpeg =
    encodedDimensions.mimeType ===
    "image/jpeg";

  if (shouldUseJpeg) {
    context.fillStyle = "#ffffff";
    context.fillRect(0, 0, canvas.width, canvas.height);
  } else {
    context.clearRect(0, 0, canvas.width, canvas.height);
  }

  context.drawImage(
    image,
    0,
    0,
    canvas.width,
    canvas.height,
  );

  const outputType: ImageData["type"] = shouldUseJpeg
    ? "image/jpeg"
    : "image/png";

  const blob = await canvasToBlob(
    canvas,
    outputType,
    shouldUseJpeg ? 0.92 : undefined,
  );

  canvas.width = 1;
  canvas.height = 1;

  return {
    bytes: new Uint8Array(await blob.arrayBuffer()),
    type: outputType,
    width: image.naturalWidth,
    height: image.naturalHeight,
    pixels,
  };
}

async function embedImage(
  pdfDocument: PDFDocument,
  imageData: ImageData,
): Promise<PDFImage> {
  if (imageData.type === "image/jpeg") {
    return pdfDocument.embedJpg(imageData.bytes);
  }

  return pdfDocument.embedPng(imageData.bytes);
}

function getFixedPageDimensions(
  pageSize: Exclude<PdfPageSize, "fit">,
  orientation: PdfOrientation,
) {
  const selectedSize = PAGE_SIZES[pageSize];

  if (orientation === "landscape") {
    return {
      width: selectedSize.height,
      height: selectedSize.width,
    };
  }

  return {
    width: selectedSize.width,
    height: selectedSize.height,
  };
}

function getFitPageDimensions(
  imageWidth: number,
  imageHeight: number,
  margin: number,
) {
  /*
   * Browser image dimensions use pixels, while PDF dimensions use points.
   * Using 0.75 keeps the physical PDF page size reasonably close to a
   * 96-DPI browser image.
   */
  const pixelsToPoints = 0.75;

  return {
    width: imageWidth * pixelsToPoints + margin * 2,
    height: imageHeight * pixelsToPoints + margin * 2,
  };
}

function calculateImagePlacement(
  imageWidth: number,
  imageHeight: number,
  pageWidth: number,
  pageHeight: number,
  margin: number,
) {
  const availableWidth = Math.max(1, pageWidth - margin * 2);
  const availableHeight = Math.max(1, pageHeight - margin * 2);

  const scale = Math.min(
    availableWidth / imageWidth,
    availableHeight / imageHeight,
  );

  const width = imageWidth * scale;
  const height = imageHeight * scale;

  return {
    x: (pageWidth - width) / 2,
    y: (pageHeight - height) / 2,
    width,
    height,
  };
}

function createPdfFileName(fileName?: string): string {
  const cleanName = fileName
    ?.trim()
    .replace(/\.pdf$/i, "")
    .replace(/[<>:"/\\|?*\u0000-\u001F]/g, "-");

  return `${cleanName || "images-to-pdf"}.pdf`;
}

export async function imagesToPdf(
  files: File[],
  options: ImagesToPdfOptions,
): Promise<File> {
  if (files.length === 0) {
    throw new Error("Please select at least one image.");
  }

  if (
    files.length >
    MAX_IMAGE_TO_PDF_FILE_COUNT
  ) {
    throw new Error(
      `Select no more than ${MAX_IMAGE_TO_PDF_FILE_COUNT} images.`,
    );
  }

  const invalidFile = files.find(
    (file) => !file.type.startsWith("image/"),
  );

  if (invalidFile) {
    throw new Error(`"${invalidFile.name}" is not a valid image file.`);
  }

  const oversizedFile = files.find(
    (file) =>
      file.size >
      MAX_IMAGE_TO_PDF_FILE_SIZE_BYTES,
  );

  if (oversizedFile) {
    throw new Error(
      `"${oversizedFile.name}" exceeds the 15 MB browser safety limit.`,
    );
  }

  const totalInputBytes = files.reduce(
    (total, file) =>
      total + file.size,
    0,
  );

  if (
    totalInputBytes >
    MAX_IMAGE_TO_PDF_TOTAL_BYTES
  ) {
    throw new Error(
      "The selected images exceed the 100 MB combined browser safety limit.",
    );
  }

  const pdfDocument = await PDFDocument.create();
  const margin = MARGIN_SIZES[options.margin];

  pdfDocument.setTitle("Images to PDF");
  pdfDocument.setCreator("AM Converter Tools");
  pdfDocument.setProducer("AM Converter Tools");
  let totalImagePixels = 0;

  for (const file of files) {
    const imageData = await prepareImage(file);

    totalImagePixels +=
      imageData.pixels;

    if (
      totalImagePixels >
      MAX_TOTAL_IMAGE_PIXELS
    ) {
      throw new Error(
        `The selected images exceed the ${MAX_TOTAL_IMAGE_PIXELS.toLocaleString()}-pixel combined browser safety limit.`,
      );
    }
    const embeddedImage = await embedImage(
      pdfDocument,
      imageData,
    );

    const pageDimensions =
      options.pageSize === "fit"
        ? getFitPageDimensions(
            imageData.width,
            imageData.height,
            margin,
          )
        : getFixedPageDimensions(
            options.pageSize,
            options.orientation,
          );

    const page = pdfDocument.addPage([
      pageDimensions.width,
      pageDimensions.height,
    ]);

    const placement = calculateImagePlacement(
      embeddedImage.width,
      embeddedImage.height,
      pageDimensions.width,
      pageDimensions.height,
      margin,
    );

    page.drawImage(embeddedImage, placement);
  }

  const pdfBytes = await pdfDocument.save();
  const pdfBuffer = new Uint8Array(pdfBytes).buffer;

  return new File(
    [pdfBuffer],
    createPdfFileName(options.fileName),
    {
      type: "application/pdf",
      lastModified: Date.now(),
    },
  );
}
