import type { FileConverterCategory, FileConverterFormat } from "@/lib/file-converter/types";

const formatNotes: Record<string, string> = {
  pdf: "PDF is a fixed-layout document format commonly used for sharing, printing, and archiving.",
  docx: "DOCX is the modern Microsoft Word document format for editable text, styles, tables, and media.",
  jpg: "JPG is a compact lossy image format widely supported by websites, cameras, and social platforms.",
  png: "PNG is a lossless image format that supports transparency and crisp graphics.",
  webp: "WebP is a modern web image format designed for compact photos and graphics.",
  svg: "SVG is a scalable vector format for logos, illustrations, diagrams, and web graphics.",
  mp4: "MP4 is a widely compatible media container used for web, mobile, and television playback.",
  mp3: "MP3 is a compact audio format supported by most players, editors, and publishing platforms.",
  wav: "WAV is an audio container commonly used for uncompressed editing and production workflows.",
  zip: "ZIP is a broadly supported archive format for packaging one or more files.",
  csv: "CSV stores tabular data as plain text for exchange between spreadsheets, databases, and apps.",
  xlsx: "XLSX is the modern Microsoft Excel workbook format for tables, formulas, charts, and worksheets.",
  pptx: "PPTX is the modern Microsoft PowerPoint format for editable slide presentations.",
  epub: "EPUB is a reflowable ebook format supported by many reading apps and devices.",
};

export function getFormatSeo(category: FileConverterCategory, format: FileConverterFormat) {
  const label = format.label;
  const kind = category.name.toLowerCase();
  const note = formatNotes[format.extension] ?? `${label} is a ${kind} format in the AM Converter Tools conversion catalog.`;
  return {
    title: `${label} Converter: Convert ${label} Files Online | AM Converter Tools`,
    description: `Convert ${label} ${kind} files to supported formats with validated uploads, private job access, and automatic temporary-file cleanup.`,
    intro: `${note} Choose a supported output below to create a new file without sending the upload to a third-party conversion provider.`,
  };
}
