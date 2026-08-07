import type {
  FileConverterCategory,
  FileConverterFormat,
} from "@/lib/file-converter/types";

function createFormats(
  extensions: readonly string[],
): readonly FileConverterFormat[] {
  return extensions.map((extension) => ({
    extension: extension.toLowerCase(),
    label: extension.toUpperCase(),
  }));
}

/*
 * These are the formats shown in the original converter tools catalog.
 * Keeping them in one catalog lets every category, route, validation rule,
 * sitemap entry, and UI component use the same source of truth.
 */
export const fileConverterCategories =
  [
    {
      slug: "archive",
      name: "Archive",
      description:
        "Convert compressed archives and packaged file collections.",
      emoji: "🗜️",
      formats: createFormats([
        "7Z",
        "ACE",
        "ALZ",
        "ARC",
        "ARJ",
        "BZ",
        "BZ2",
        "CAB",
        "CPIO",
        "DEB",
        "DMG",
        "EML",
        "GZ",
        "IMG",
        "ISO",
        "JAR",
        "LHA",
        "LZ",
        "LZMA",
        "LZO",
        "RAR",
        "RPM",
        "RZ",
        "TAR",
        "TAR.7Z",
        "TAR.BZ",
        "TAR.BZ2",
        "TAR.GZ",
        "TAR.LZO",
        "TAR.XZ",
        "TAR.Z",
        "TBZ",
        "TBZ2",
        "TGZ",
        "TZ",
        "TZO",
        "XZ",
        "Z",
        "ZIP",
      ]),
    },
    {
      slug: "cad",
      name: "CAD",
      description:
        "Convert common computer-aided design drawing formats.",
      emoji: "📐",
      formats: createFormats([
        "DWF",
        "DWG",
        "DXF",
      ]),
    },
    {
      slug: "ebook",
      name: "Ebook",
      description:
        "Convert ebook, comic-book archive, and reader formats.",
      emoji: "📚",
      formats: createFormats([
        "AZW",
        "AZW3",
        "AZW4",
        "CBC",
        "CBR",
        "CBZ",
        "CHM",
        "EPUB",
        "FB2",
        "HTM",
        "HTMLZ",
        "LIT",
        "LRF",
        "MOBI",
        "OEB",
        "PDB",
        "PML",
        "PRC",
        "RB",
        "SNB",
        "TCR",
        "TXTZ",
      ]),
    },
    {
      slug: "image",
      name: "Image",
      description:
        "Convert raster, camera raw, publishing, and image formats.",
      emoji: "🖼️",
      formats: createFormats([
        "3FR",
        "ARW",
        "AVIF",
        "BMP",
        "CR2",
        "CR3",
        "CRW",
        "DCR",
        "DNG",
        "EPS",
        "ERF",
        "GIF",
        "HEIC",
        "HEIF",
        "ICNS",
        "ICO",
        "JFIF",
        "JPEG",
        "JPG",
        "MOS",
        "MRW",
        "NEF",
        "ODD",
        "ODG",
        "ORF",
        "PEF",
        "PNG",
        "PPM",
        "PS",
        "PSB",
        "PSD",
        "PUB",
        "RAF",
        "RAW",
        "RW2",
        "TGA",
        "TIF",
        "TIFF",
        "WEBP",
        "X3F",
        "XCF",
        "XPS",
      ]),
    },
    {
      slug: "spreadsheet",
      name: "Spreadsheet",
      description:
        "Convert workbook, table, and spreadsheet formats.",
      emoji: "📊",
      formats: createFormats([
        "CSV",
        "ET",
        "NUMBERS",
        "ODS",
        "SDC",
        "XLS",
        "XLSM",
        "XLSX",
      ]),
    },
    {
      slug: "video",
      name: "Video",
      description:
        "Convert video files for playback, editing, and sharing.",
      emoji: "🎬",
      formats: createFormats([
        "3G2",
        "3GP",
        "3GPP",
        "AVI",
        "CAVS",
        "DV",
        "DVR",
        "FLV",
        "M2TS",
        "M4V",
        "MKV",
        "MOD",
        "MOV",
        "MP4",
        "MPEG",
        "MPG",
        "MTS",
        "MXF",
        "OGG",
        "OGV",
        "RM",
        "RMVB",
        "SWF",
        "TS",
        "VOB",
        "WEBM",
        "WMV",
        "WTV",
      ]),
    },
    {
      slug: "audio",
      name: "Audio",
      description:
        "Convert music, speech, lossless, and audio container formats.",
      emoji: "🎵",
      formats: createFormats([
        "AAC",
        "AC3",
        "AIF",
        "AIFC",
        "AIFF",
        "AMR",
        "AU",
        "CAF",
        "DSS",
        "FLAC",
        "M4A",
        "M4B",
        "MP3",
        "OGA",
        "OPUS",
        "SF2",
        "SPARK",
        "VOC",
        "WAV",
        "WEBA",
        "WMA",
      ]),
    },
    {
      slug: "document",
      name: "Document",
      description:
        "Convert word-processing, markup, text, and document formats.",
      emoji: "📄",
      formats: createFormats([
        "ABW",
        "DJVU",
        "DOC",
        "DOCM",
        "DOCX",
        "DOT",
        "DOTX",
        "HTML",
        "HWP",
        "HWPX",
        "LWP",
        "MD",
        "ODT",
        "PAGES",
        "PDF",
        "RST",
        "RTF",
        "SDW",
        "TEX",
        "TXT",
        "WPD",
        "WPS",
        "ZABW",
      ]),
    },
    {
      slug: "font",
      name: "Font",
      description:
        "Convert desktop and web font formats.",
      emoji: "🔤",
      formats: createFormats([
        "EOT",
        "OTF",
        "TTF",
        "WOFF",
        "WOFF2",
      ]),
    },
    {
      slug: "presentation",
      name: "Presentation",
      description:
        "Convert slideshow and presentation formats.",
      emoji: "📽️",
      formats: createFormats([
        "DPS",
        "KEY",
        "ODP",
        "POT",
        "POTX",
        "PPS",
        "PPSX",
        "PPT",
        "PPTM",
        "PPTX",
        "SDA",
      ]),
    },
    {
      slug: "vector",
      name: "Vector",
      description:
        "Convert vector drawings, diagrams, and illustration formats.",
      emoji: "✒️",
      formats: createFormats([
        "AI",
        "CDR",
        "CGM",
        "EMF",
        "SK",
        "SK1",
        "SVG",
        "SVGZ",
        "VSD",
        "WMF",
      ]),
    },
  ] as const satisfies readonly FileConverterCategory[];

export function getFileConverterCategory(
  slug: string,
): FileConverterCategory | undefined {
  return fileConverterCategories.find(
    (category) => category.slug === slug,
  );
}

export function getFileConverterFormat(
  categorySlug: string,
  extension: string,
): FileConverterFormat | undefined {
  return getFileConverterCategory(
    categorySlug,
  )?.formats.find(
    (format) =>
      format.extension ===
      extension.toLowerCase(),
  );
}

export function isCatalogFormat(
  extension: string,
): boolean {
  const normalizedExtension =
    extension.toLowerCase();

  return fileConverterCategories.some(
    (category) =>
      category.formats.some(
        (format) =>
          format.extension ===
          normalizedExtension,
      ),
  );
}

export const allCatalogExtensions =
  Array.from(
    new Set(
      fileConverterCategories.flatMap(
        (category) =>
          category.formats.map(
            (format) =>
              format.extension,
          ),
      ),
    ),
  ).sort();
