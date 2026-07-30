import { binarySearchCompression } from "./binary-search";
import { canvasToBlob, createCanvas, loadImage } from "./canvas";
import { getExtension, convertToBytes } from "./image-utils";
import { CompressOptions } from "./types";

export async function compressImage(
  file: File,
  options: CompressOptions
): Promise<File> {
  const hasTargetSize =
    options.targetSize !== undefined ||
    options.targetUnit !== undefined;

  if (hasTargetSize) {
    if (
      options.targetSize === undefined ||
      options.targetUnit === undefined ||
      !Number.isFinite(options.targetSize) ||
      options.targetSize <= 0
    ) {
      throw new Error(
        "Enter a valid target file size greater than zero.",
      );
    }

    if (options.format === "image/png") {
      throw new Error(
        "Target-size compression is not available for lossless PNG output. Choose JPEG or WebP.",
      );
    }
  } else if (
    !Number.isFinite(options.quality) ||
    options.quality < 1 ||
    options.quality > 100
  ) {
    throw new Error("Image quality must be between 1 and 100.");
  }

  const image = await loadImage(file);

  const { canvas } = createCanvas(image);

  let blob: Blob;

  if (
    options.targetSize !== undefined &&
    options.targetUnit !== undefined
  ) {
    const targetBytes = convertToBytes(
      options.targetSize,
      options.targetUnit
    );

    blob = await binarySearchCompression({
      canvas,
      format: options.format,
      targetBytes,
    });
  } else {
    blob = await canvasToBlob(
      canvas,
      options.format,
      options.quality
    );
  }

  return new File(
    [blob],
    file.name.replace(
      /\.[^.]+$/,
      getExtension(options.format)
    ),
    {
      type: options.format,
    }
  );
}
