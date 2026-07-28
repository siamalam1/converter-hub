import type { ImageOutputFormat } from "@/components/image-converter/ConversionOptions";

export type ConvertImageOptions = {
  format: ImageOutputFormat;
  quality?: number;
};

const FILE_EXTENSIONS: Record<ImageOutputFormat, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/avif": "avif",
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
      reject(new Error("Unable to load the selected image."));
    };

    image.src = imageUrl;
  });
}

function canvasToBlob(
  canvas: HTMLCanvasElement,
  format: ImageOutputFormat,
  quality: number,
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(
            new Error(
              format === "image/avif"
                ? "AVIF conversion is not supported by this browser."
                : "Unable to convert the image.",
            ),
          );

          return;
        }

        if (blob.type && blob.type !== format) {
          reject(
            new Error(
              `${format.replace("image/", "").toUpperCase()} conversion is not supported by this browser.`,
            ),
          );

          return;
        }

        resolve(blob);
      },
      format,
      quality,
    );
  });
}

function createOutputFileName(
  originalName: string,
  format: ImageOutputFormat,
): string {
  const nameWithoutExtension =
    originalName.replace(/\.[^/.]+$/, "") || "converted-image";

  return `${nameWithoutExtension}.${FILE_EXTENSIONS[format]}`;
}

export async function convertImage(
  file: File,
  options: ConvertImageOptions,
): Promise<File> {
  if (!file.type.startsWith("image/")) {
    throw new Error("Please select a valid image file.");
  }

  const image = await loadImage(file);

  if (image.naturalWidth <= 0 || image.naturalHeight <= 0) {
    throw new Error("The selected image has invalid dimensions.");
  }

  const canvas = document.createElement("canvas");
  const context = canvas.getContext("2d");

  if (!context) {
    throw new Error("Canvas is not supported by this browser.");
  }

  canvas.width = image.naturalWidth;
  canvas.height = image.naturalHeight;

  if (options.format === "image/jpeg") {
    context.fillStyle = "#ffffff";
    context.fillRect(0, 0, canvas.width, canvas.height);
  } else {
    context.clearRect(0, 0, canvas.width, canvas.height);
  }

  context.drawImage(image, 0, 0, canvas.width, canvas.height);

  const normalizedQuality = Math.min(
    1,
    Math.max(0.1, (options.quality ?? 90) / 100),
  );

  const blob = await canvasToBlob(
    canvas,
    options.format,
    normalizedQuality,
  );

  return new File(
    [blob],
    createOutputFileName(file.name, options.format),
    {
      type: options.format,
      lastModified: Date.now(),
    },
  );
}