import "server-only";

import {
  existsSync,
  readdirSync,
} from "node:fs";
import path from "node:path";

export type EngineName =
  | "ffmpeg"
  | "imagemagick"
  | "sevenzip"
  | "libreoffice"
  | "calibre"
  | "inkscape";

const WINDOWS_PROGRAM_FILES =
  process.env.ProgramFiles ??
  "C:\\Program Files";

const PROJECT_ENGINE_ROOT = path.resolve(
  process.cwd(),
  "..",
  "engines",
);

function firstExisting(
  candidates: Array<
    string | null | undefined
  >,
): string | null {
  return (
    candidates.find(
      (candidate): candidate is string =>
        Boolean(
          candidate &&
            existsSync(
              /* turbopackIgnore: true */
              candidate,
            ),
        ),
    ) ?? null
  );
}

function findWingetFfmpeg(
  executable: "ffmpeg.exe" | "ffprobe.exe",
): string | null {
  const packageRoot = path.join(
    /* turbopackIgnore: true */
    process.env.LOCALAPPDATA ?? "",
    "Microsoft",
    "WinGet",
    "Packages",
    "Gyan.FFmpeg_Microsoft.Winget.Source_8wekyb3d8bbwe",
  );

  try {
    for (const entry of readdirSync(
      /* turbopackIgnore: true */
      packageRoot,
      { withFileTypes: true },
    )) {
      if (
        !entry.isDirectory() ||
        !entry.name.startsWith("ffmpeg-")
      ) {
        continue;
      }

      const candidate = path.join(
        /* turbopackIgnore: true */
        packageRoot,
        entry.name,
        "bin",
        executable,
      );

      if (
        existsSync(
          /* turbopackIgnore: true */
          candidate,
        )
      ) {
        return candidate;
      }
    }
  } catch {
    return null;
  }

  return null;
}

export function getEnginePath(
  engine: EngineName,
): string | null {
  const configuredPaths: Record<
    EngineName,
    string | undefined
  > = {
    ffmpeg:
      process.env.FILE_CONVERTER_FFMPEG_PATH,
    imagemagick:
      process.env
        .FILE_CONVERTER_IMAGEMAGICK_PATH,
    sevenzip:
      process.env
        .FILE_CONVERTER_7ZIP_PATH,
    libreoffice:
      process.env
        .FILE_CONVERTER_LIBREOFFICE_PATH,
    calibre:
      process.env
        .FILE_CONVERTER_CALIBRE_PATH,
    inkscape:
      process.env
        .FILE_CONVERTER_INKSCAPE_PATH,
  };

  const commonPaths: Record<
    EngineName,
    Array<string | null | undefined>
  > = {
    ffmpeg: [
      findWingetFfmpeg("ffmpeg.exe"),
    ],
    imagemagick: [
      path.join(
        WINDOWS_PROGRAM_FILES,
        "ImageMagick-7.1.2-Q16-HDRI",
        "magick.exe",
      ),
    ],
    sevenzip: [
      path.join(
        WINDOWS_PROGRAM_FILES,
        "7-Zip",
        "7z.exe",
      ),
    ],
    libreoffice: [
      path.join(
        PROJECT_ENGINE_ROOT,
        "LibreOffice",
        "program",
        "soffice.exe",
      ),
      path.join(
        process.env.USERPROFILE ?? "",
        "AMConverterToolsEngines",
        "LibreOffice",
        "program",
        "soffice.exe",
      ),
      path.join(
        WINDOWS_PROGRAM_FILES,
        "LibreOffice",
        "program",
        "soffice.exe",
      ),
    ],
    calibre: [
      path.join(
        PROJECT_ENGINE_ROOT,
        "Calibre",
        "PFiles64",
        "Calibre2",
        "ebook-convert.exe",
      ),
      path.join(
        process.env.USERPROFILE ?? "",
        "AMConverterToolsEngines",
        "Calibre",
        "PFiles64",
        "Calibre2",
        "ebook-convert.exe",
      ),
      path.join(
        WINDOWS_PROGRAM_FILES,
        "Calibre2",
        "ebook-convert.exe",
      ),
    ],
    inkscape: [
      path.join(
        PROJECT_ENGINE_ROOT,
        "Inkscape",
        "PFiles64",
        "Inkscape",
        "bin",
        "inkscape.exe",
      ),
      path.join(
        process.env.USERPROFILE ?? "",
        "AMConverterToolsEngines",
        "Inkscape",
        "PFiles64",
        "Inkscape",
        "bin",
        "inkscape.exe",
      ),
      path.join(
        WINDOWS_PROGRAM_FILES,
        "Inkscape",
        "bin",
        "inkscape.exe",
      ),
    ],
  };

  return firstExisting([
    configuredPaths[engine],
    ...commonPaths[engine],
  ]);
}

export function getInstalledEngines():
  Record<EngineName, boolean> {
  return {
    ffmpeg: Boolean(
      getEnginePath("ffmpeg"),
    ),
    imagemagick: Boolean(
      getEnginePath("imagemagick"),
    ),
    sevenzip: Boolean(
      getEnginePath("sevenzip"),
    ),
    libreoffice: Boolean(
      getEnginePath("libreoffice"),
    ),
    calibre: Boolean(
      getEnginePath("calibre"),
    ),
    inkscape: Boolean(
      getEnginePath("inkscape"),
    ),
  };
}
