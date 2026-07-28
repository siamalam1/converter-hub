import { ImageFormat, SizeUnit } from "./types";

export function convertToBytes(
  value: number,
  unit: SizeUnit
): number {
  return unit === "MB"
    ? value * 1024 * 1024
    : value * 1024;
}

export function formatBytes(bytes: number): string {
  if (bytes >= 1024 * 1024) {
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  }

  return `${(bytes / 1024).toFixed(2)} KB`;
}

export function getExtension(
  format: ImageFormat
): string {
  switch (format) {
    case "image/png":
      return ".png";

    case "image/webp":
      return ".webp";

    default:
      return ".jpg";
  }
}