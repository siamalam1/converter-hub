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
  let bestBlob: Blob | null = null;
  let bestDifference = Number.MAX_SAFE_INTEGER;

  let low = minQuality;
  let high = maxQuality;

  for (let i = 0; i < maxIterations; i++) {
    const quality = Math.round((low + high) / 2);

    const blob = await canvasToBlob(
      canvas,
      format,
      quality
    );

    const difference = Math.abs(
      blob.size - targetBytes
    );

    if (difference < bestDifference) {
      bestDifference = difference;
      bestBlob = blob;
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

  if (!bestBlob) {
    throw new Error("Compression failed.");
  }

  return bestBlob;
}