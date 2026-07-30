export type ResizeOptions = {
  width: number;
  height: number;
  format: "image/jpeg" | "image/png" | "image/webp";
};

const MAX_OUTPUT_DIMENSION = 12_000;
const MAX_OUTPUT_PIXELS = 40_000_000;

export async function resizeImage(
  file: File,
  options: ResizeOptions
): Promise<File> {
  if (!file.type.startsWith("image/") || file.size === 0) {
    throw new Error("Please select a valid non-empty image file.");
  }

  if (
    !Number.isInteger(options.width) ||
    !Number.isInteger(options.height) ||
    options.width <= 0 ||
    options.height <= 0
  ) {
    throw new Error("Width and height must be positive whole numbers.");
  }

  if (
    options.width > MAX_OUTPUT_DIMENSION ||
    options.height > MAX_OUTPUT_DIMENSION ||
    options.width * options.height > MAX_OUTPUT_PIXELS
  ) {
    throw new Error(
      "The requested output is too large. Use dimensions up to 12,000 px and no more than 40 megapixels.",
    );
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

  const canvas = document.createElement("canvas");
  const context = canvas.getContext("2d");

  if (!context) {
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
