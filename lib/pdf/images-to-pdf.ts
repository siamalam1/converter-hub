import { PDFDocument, type PDFImage } from "pdf-lib";

import type {
  PdfMargin,
  PdfOrientation,
  PdfPageSize,
} from "@/components/image-to-pdf/PdfOptions";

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
  const image = await loadImage(file);

  if (image.naturalWidth <= 0 || image.naturalHeight <= 0) {
    throw new Error(`"${file.name}" has invalid image dimensions.`);
  }

  const canvas = document.createElement("canvas");
  const context = canvas.getContext("2d");

  if (!context) {
    throw new Error("Canvas is not supported by this browser.");
  }

  canvas.width = image.naturalWidth;
  canvas.height = image.naturalHeight;

  const shouldUseJpeg = file.type === "image/jpeg";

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

  return {
    bytes: new Uint8Array(await blob.arrayBuffer()),
    type: outputType,
    width: image.naturalWidth,
    height: image.naturalHeight,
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

  const invalidFile = files.find(
    (file) => !file.type.startsWith("image/"),
  );

  if (invalidFile) {
    throw new Error(`"${invalidFile.name}" is not a valid image file.`);
  }

  const pdfDocument = await PDFDocument.create();
  const margin = MARGIN_SIZES[options.margin];

  pdfDocument.setTitle("Images to PDF");
  pdfDocument.setCreator("ConverterHub");
  pdfDocument.setProducer("ConverterHub");

  for (const file of files) {
    const imageData = await prepareImage(file);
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