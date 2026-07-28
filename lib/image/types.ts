export type ImageFormat =
  | "image/jpeg"
  | "image/png"
  | "image/webp";

export type SizeUnit = "KB" | "MB";

export interface CompressOptions {
  quality: number;

  format: ImageFormat;

  targetSize?: number;

  targetUnit?: SizeUnit;
}

export type CropArea = {
  x: number;
  y: number;
  width: number;
  height: number;
};