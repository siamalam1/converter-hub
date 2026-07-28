import { ImageFormat } from "./types";

export async function loadImage(
  file: File
): Promise<HTMLImageElement> {
  const image = new Image();

  const imageUrl = URL.createObjectURL(file);

  image.src = imageUrl;

  await new Promise<void>((resolve, reject) => {
    image.onload = () => {
      URL.revokeObjectURL(imageUrl);
      resolve();
    };

    image.onerror = () => {
      URL.revokeObjectURL(imageUrl);
      reject(new Error("Failed to load image."));
    };
  });

  return image;
}

export function createCanvas(
  image: HTMLImageElement
) {
  const canvas = document.createElement("canvas");

  const context = canvas.getContext("2d");

  if (!context) {
    throw new Error("Canvas is not supported.");
  }

  canvas.width = image.width;
  canvas.height = image.height;

  context.drawImage(image, 0, 0);

  return { canvas, context };
}

export async function canvasToBlob(
  canvas: HTMLCanvasElement,
  format: ImageFormat,
  quality: number
): Promise<Blob> {
  const blob = await new Promise<Blob | null>((resolve) => {
    canvas.toBlob(resolve, format, quality / 100);
  });

  if (!blob) {
    throw new Error("Image compression failed.");
  }

  return blob;
}