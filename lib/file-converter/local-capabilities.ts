import "server-only";

import {
  getEnginePath,
  type EngineName,
} from "@/lib/file-converter/local-engines";

type CategoryCapability = {
  engine: EngineName | "fonteditor";
  outputs: readonly string[];
  supportedInputs?: readonly string[];
};

const capabilities: Record<
  string,
  CategoryCapability
> = {
  archive: {
    engine: "sevenzip",
    outputs: [
      "7z",
      "zip",
      "tar",
      "tgz",
      "tar.gz",
      "tar.bz2",
      "tar.xz",
    ],
  },
  image: {
    engine: "imagemagick",
    outputs: [
      "avif",
      "bmp",
      "eps",
      "gif",
      "ico",
      "jpeg",
      "jpg",
      "pdf",
      "png",
      "ppm",
      "ps",
      "tga",
      "tif",
      "tiff",
      "webp",
    ],
  },
  video: {
    engine: "ffmpeg",
    outputs: [
      "avi",
      "flv",
      "m4v",
      "mkv",
      "mov",
      "mp4",
      "mpeg",
      "mpg",
      "ogv",
      "ts",
      "webm",
      "wmv",
    ],
  },
  audio: {
    engine: "ffmpeg",
    outputs: [
      "aac",
      "ac3",
      "aiff",
      "au",
      "flac",
      "m4a",
      "mp3",
      "oga",
      "ogg",
      "opus",
      "wav",
      "wma",
    ],
  },
  document: {
    engine: "libreoffice",
    outputs: [
      "doc",
      "docx",
      "html",
      "odt",
      "pdf",
      "rtf",
      "txt",
    ],
  },
  spreadsheet: {
    engine: "libreoffice",
    outputs: [
      "csv",
      "ods",
      "pdf",
      "xls",
      "xlsx",
    ],
  },
  presentation: {
    engine: "libreoffice",
    outputs: [
      "odp",
      "pdf",
      "ppt",
      "pptx",
    ],
  },
  ebook: {
    engine: "calibre",
    outputs: [
      "azw3",
      "docx",
      "epub",
      "fb2",
      "htmlz",
      "mobi",
      "pdf",
      "rtf",
      "txt",
      "txtz",
    ],
  },
  font: {
    engine: "fonteditor",
    outputs: [
      "eot",
      "svg",
      "ttf",
      "woff",
      "woff2",
    ],
  },
  vector: {
    engine: "inkscape",
    supportedInputs: [
      "ai",
      "emf",
      "svg",
      "svgz",
      "wmf",
    ],
    outputs: [
      "eps",
      "pdf",
      "png",
      "ps",
      "svg",
    ],
  },
  cad: {
    engine: "inkscape",
    supportedInputs: ["dxf"],
    outputs: [
      "pdf",
      "png",
      "svg",
    ],
  },
};

export function getLocalCapability(
  category: string,
  inputFormat: string,
): {
  engine: EngineName | "fonteditor";
  installed: boolean;
  supported: boolean;
  outputFormats: string[];
} | null {
  /* LibreOffice Draw provides import filters for these legacy vector formats. */
  if (
    category === "vector" &&
    ["cdr", "cgm", "vsd"].includes(inputFormat)
  ) {
    return {
      engine: "libreoffice",
      installed: Boolean(getEnginePath("libreoffice")),
      supported: true,
      outputFormats: ["pdf"],
    };
  }

  const capability =
    capabilities[category];

  if (!capability) {
    return null;
  }

  return {
    engine: capability.engine,
    installed:
      capability.engine ===
      "fonteditor"
        ? true
        : Boolean(
            getEnginePath(
              capability.engine,
            ),
          ),
    supported:
      !capability.supportedInputs ||
      capability.supportedInputs.includes(
        inputFormat,
      ),
    outputFormats:
      capability.supportedInputs &&
      !capability.supportedInputs.includes(
        inputFormat,
      )
        ? []
        : capability.outputs.filter(
            (format) =>
              format !== inputFormat,
          ),
  };
}
