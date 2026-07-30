import { CropArea } from "./types";

export async function cropImage(
  file: File,
  crop: CropArea
): Promise<File> {
  if (!file.type.startsWith("image/") || file.size === 0) {
    throw new Error("Please select a valid non-empty image file.");
  }

  if (
    !Number.isFinite(crop.x) ||
    !Number.isFinite(crop.y) ||
    !Number.isFinite(crop.width) ||
    !Number.isFinite(crop.height) ||
    crop.x < 0 ||
    crop.y < 0 ||
    crop.width <= 0 ||
    crop.height <= 0
  ) {
    throw new Error("The crop selection is invalid.");
  }

  const image = new Image();

  const imageUrl = URL.createObjectURL(file);

  image.src = imageUrl;

  try {
    await new Promise<void>((resolve, reject) => {
      image.onload = () => resolve();
      image.onerror = () =>
        reject(new Error("Failed to load image."));
    });
  } finally {
    URL.revokeObjectURL(imageUrl);
  }

  if (
    crop.x + crop.width > image.naturalWidth ||
    crop.y + crop.height > image.naturalHeight
  ) {
    throw new Error("The crop selection extends beyond the image.");
  }

  const canvas = document.createElement("canvas");
  const context = canvas.getContext("2d");

  if (!context) {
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

  if (!blob) {
    throw new Error("Crop failed.");
  }

  const outputType = blob.type || "image/png";
  const outputExtension =
    outputType === "image/jpeg"
      ? ".jpg"
      : outputType === "image/webp"
        ? ".webp"
        : outputType === "image/avif"
          ? ".avif"
          : ".png";
  const outputName =
    file.name.replace(/\.[^/.]+$/, "") || "cropped-image";

  return new File([blob], `${outputName}${outputExtension}`, {
    type: outputType,
  });
}
