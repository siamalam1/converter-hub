import { ImageFormat } from "./types";
import { canvasToBlob } from "./canvas";

type BinarySearchOptions = {
  canvas: HTMLCanvasElement;
  format: ImageFormat;
  targetBytes: number;
  minQuality?: number;
  maxQuality?: number;
  maxIterations?: number;
};

export async function binarySearchCompression({
  canvas,
  format,
  targetBytes,
  minQuality = 10,
  maxQuality = 100,
  maxIterations = 8,
}: BinarySearchOptions): Promise<Blob> {
  if (!Number.isFinite(targetBytes) || targetBytes <= 0) {
    throw new Error("The target file size must be greater than zero.");
  }

  if (format === "image/png") {
    throw new Error(
      "Target-size compression is not available for lossless PNG output. Choose JPEG or WebP.",
    );
  }

  let bestBlobWithinTarget: Blob | null = null;
  let bestQualityWithinTarget = -1;
  let smallestBlob: Blob | null = null;

  let low = minQuality;
  let high = maxQuality;

  for (let i = 0; i < maxIterations; i++) {
    const quality = Math.round((low + high) / 2);

    const blob = await canvasToBlob(
      canvas,
      format,
      quality
    );

    if (!smallestBlob || blob.size < smallestBlob.size) {
      smallestBlob = blob;
    }

    if (
      blob.size <= targetBytes &&
      quality > bestQualityWithinTarget
    ) {
      bestQualityWithinTarget = quality;
      bestBlobWithinTarget = blob;
    }

    if (blob.size > targetBytes) {
      high = quality - 1;
    } else {
      low = quality + 1;
    }

    if (low > high) {
      break;
    }
  }

  if (bestBlobWithinTarget) {
    return bestBlobWithinTarget;
  }

  if (smallestBlob) {
    throw new Error(
      "The requested target size could not be reached without resizing the image. Choose a larger target or another output format.",
    );
  }

  throw new Error("Image compression failed.");
}
