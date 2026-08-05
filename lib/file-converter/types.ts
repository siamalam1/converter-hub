export type FileConverterFormat = {
  extension: string;
  label: string;
};

export type FileConverterCategory = {
  slug: string;
  name: string;
  description: string;
  emoji: string;
  formats: readonly FileConverterFormat[];
};

export type ConversionDownload = {
  filename: string;
  size: number | null;
  url: string;
};

export type ConversionJobStatus =
  | "waiting"
  | "processing"
  | "finished"
  | "error";
