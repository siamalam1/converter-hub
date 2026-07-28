export type ResizeOptions = {
  width: number;
  height: number;
  format: "image/jpeg" | "image/png" | "image/webp";
};

export async function resizeImage(
  file: File,
  options: ResizeOptions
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

  canvas.width = options.width;
  canvas.height = options.height;

  context.drawImage(
    image,
    0,
    0,
    options.width,
    options.height
  );

  const blob = await new Promise<Blob | null>((resolve) => {
    canvas.toBlob(resolve, options.format, 1);
  });

  URL.revokeObjectURL(imageUrl);

  if (!blob) {
    throw new Error("Image resize failed.");
  }

  const extension =
    options.format === "image/png"
      ? ".png"
      : options.format === "image/webp"
      ? ".webp"
      : ".jpg";

  return new File(
    [blob],
    file.name.replace(/\.[^.]+$/, extension),
    {
      type: options.format,
    }
  );
}