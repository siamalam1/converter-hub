import { CropArea } from "./types";

export async function cropImage(
  file: File,
  crop: CropArea
): Promise<File> {
  const image = new Image();

  const imageUrl = URL.createObjectURL(file);

  image.src = imageUrl;

  await new Promise<void>((resolve, reject) => {
    image.onload = () => resolve();
    image.onerror = () =>
      reject(new Error("Failed to load image."));
  });

  const canvas = document.createElement("canvas");
  const context = canvas.getContext("2d");

  if (!context) {
    URL.revokeObjectURL(imageUrl);
    throw new Error("Canvas is not supported.");
  }

  canvas.width = crop.width;
  canvas.height = crop.height;

  context.drawImage(
    image,
    crop.x,
    crop.y,
    crop.width,
    crop.height,
    0,
    0,
    crop.width,
    crop.height
  );

  const blob = await new Promise<Blob | null>((resolve) => {
    canvas.toBlob(resolve, file.type, 1);
  });

  URL.revokeObjectURL(imageUrl);

  if (!blob) {
    throw new Error("Crop failed.");
  }

  return new File(
    [blob],
    file.name,
    {
      type: file.type,
    }
  );
}