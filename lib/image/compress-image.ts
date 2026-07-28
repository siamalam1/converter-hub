import { binarySearchCompression } from "./binary-search";
import { canvasToBlob, createCanvas, loadImage } from "./canvas";
import { getExtension, convertToBytes } from "./image-utils";
import { CompressOptions } from "./types";

export async function compressImage(
  file: File,
  options: CompressOptions
): Promise<File> {
  const image = await loadImage(file);

  const { canvas } = createCanvas(image);

  let blob: Blob;

  if (options.targetSize && options.targetUnit) {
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