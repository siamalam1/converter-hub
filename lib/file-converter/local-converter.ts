import "server-only";

import { existsSync } from "node:fs";
import {
  mkdir,
  readFile,
  readdir,
  rename,
  stat,
  writeFile,
} from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";

import { getEnginePath } from "@/lib/file-converter/local-engines";
import { runProcess } from "@/lib/file-converter/process-runner";

const MAX_EXPANDED_ARCHIVE_BYTES =
  500 * 1024 * 1024;
const MAX_OUTPUT_BYTES =
  500 * 1024 * 1024;

function requireEngine(
  name: Parameters<
    typeof getEnginePath
  >[0],
): string {
  const executable =
    getEnginePath(name);

  if (!executable) {
    throw new Error(
      `${name} is not installed on this server.`,
    );
  }

  return executable;
}

async function directorySize(
  directory: string,
): Promise<number> {
  let total = 0;

  for (const entry of await readdir(
    /* turbopackIgnore: true */
    directory,
    { withFileTypes: true },
  )) {
    const entryPath = path.join(
      /* turbopackIgnore: true */
      directory,
      entry.name,
    );

    total += entry.isDirectory()
      ? await directorySize(entryPath)
      : (
          await stat(
            /* turbopackIgnore: true */
            entryPath,
          )
        ).size;

    if (
      total >
      MAX_EXPANDED_ARCHIVE_BYTES
    ) {
      break;
    }
  }

  return total;
}

async function convertArchive({
  inputPath,
  outputPath,
  outputFormat,
  workspace,
}: ConversionOptions): Promise<void> {
  const sevenZip =
    requireEngine("sevenzip");
  const extractedPath = path.join(
    /* turbopackIgnore: true */
    workspace,
    "extracted",
  );

  await mkdir(
    /* turbopackIgnore: true */
    extractedPath,
  );
  await runProcess({
    executable: sevenZip,
    args: [
      "x",
      inputPath,
      `-o${extractedPath}`,
      "-y",
      "-bd",
      "-bso0",
      "-bsp0",
    ],
    cwd: workspace,
    timeoutMs: 180_000,
  });

  if (
    (await directorySize(
      extractedPath,
    )) > MAX_EXPANDED_ARCHIVE_BYTES
  ) {
    throw new Error(
      "The expanded archive exceeds the 500 MB safety limit.",
    );
  }

  const sourceGlob = path.join(
    /* turbopackIgnore: true */
    extractedPath,
    "*",
  );
  const simpleType: Record<
    string,
    string
  > = {
    "7z": "7z",
    zip: "zip",
    tar: "tar",
  };

  if (simpleType[outputFormat]) {
    await runProcess({
      executable: sevenZip,
      args: [
        "a",
        `-t${simpleType[outputFormat]}`,
        outputPath,
        sourceGlob,
        "-y",
        "-bd",
        "-bso0",
        "-bsp0",
      ],
      cwd: workspace,
      timeoutMs: 180_000,
    });
    return;
  }

  const tarPath = path.join(
    /* turbopackIgnore: true */
    workspace,
    "intermediate.tar",
  );
  const compressionType: Record<
    string,
    string
  > = {
    tgz: "gzip",
    "tar.gz": "gzip",
    "tar.bz2": "bzip2",
    "tar.xz": "xz",
  };

  await runProcess({
    executable: sevenZip,
    args: [
      "a",
      "-ttar",
      tarPath,
      sourceGlob,
      "-y",
      "-bd",
      "-bso0",
      "-bsp0",
    ],
    cwd: workspace,
    timeoutMs: 180_000,
  });
  await runProcess({
    executable: sevenZip,
    args: [
      "a",
      `-t${compressionType[outputFormat]}`,
      outputPath,
      tarPath,
      "-y",
      "-bd",
      "-bso0",
      "-bsp0",
    ],
    cwd: workspace,
    timeoutMs: 180_000,
  });
}

type ConversionOptions = {
  category: string;
  inputPath: string;
  outputPath: string;
  outputFormat: string;
  workspace: string;
};

export async function convertLocally(
  options: ConversionOptions,
): Promise<void> {
  const {
    category,
    inputPath,
    outputPath,
    workspace,
  } = options;

  if (category === "archive") {
    await convertArchive(options);
  } else if (
    category === "video" ||
    category === "audio"
  ) {
    await runProcess({
      executable:
        requireEngine("ffmpeg"),
      args: [
        "-nostdin",
        "-y",
        "-i",
        inputPath,
        "-map_metadata",
        "-1",
        outputPath,
      ],
      cwd: workspace,
      timeoutMs: 15 * 60_000,
    });
  } else if (category === "image") {
    await runProcess({
      executable: requireEngine(
        "imagemagick",
      ),
      args: [
        inputPath,
        "-strip",
        outputPath,
      ],
      cwd: workspace,
      timeoutMs: 180_000,
    });
  } else if (
    category === "document" ||
    category === "spreadsheet" ||
    category === "presentation" ||
    (category === "vector" &&
      [".cdr", ".cgm", ".vsd"].includes(
        path.extname(inputPath).toLowerCase(),
      ))
  ) {
    await runProcess({
      executable:
        requireEngine("libreoffice"),
      args: [
        "--headless",
        "--nologo",
        "--nodefault",
        "--nolockcheck",
        `-env:UserInstallation=${pathToFileURL(
          path.join(
            /* turbopackIgnore: true */
            workspace,
            "libreoffice-profile",
          ),
        ).href}`,
        "--convert-to",
        options.outputFormat,
        "--outdir",
        workspace,
        inputPath,
      ],
      cwd: workspace,
      timeoutMs: 300_000,
    });

    const generatedPath = path.join(
      /* turbopackIgnore: true */
      workspace,
      `${path.parse(inputPath).name}.${options.outputFormat}`,
    );

    if (
      generatedPath !== outputPath &&
      existsSync(
        /* turbopackIgnore: true */
        generatedPath,
      )
    ) {
      await rename(
        /* turbopackIgnore: true */
        generatedPath,
        outputPath,
      );
    }
  } else if (category === "ebook") {
    await runProcess({
      executable:
        requireEngine("calibre"),
      args: [inputPath, outputPath],
      cwd: workspace,
      timeoutMs: 600_000,
    });
  } else if (category === "font") {
    const {
      createFont,
      woff2,
    } = await import(
      "fonteditor-core"
    );

    if (
      path.extname(inputPath) ===
        ".woff2" ||
      options.outputFormat === "woff2"
    ) {
      await woff2.init();
    }

    const inputType = path
      .extname(inputPath)
      .slice(1) as
      | "eot"
      | "otf"
      | "ttf"
      | "woff"
      | "woff2";
    const font = createFont(
      await readFile(
        /* turbopackIgnore: true */
        inputPath,
      ),
      {
        type: inputType,
        hinting: true,
        kerning: true,
      },
    );
    const output = font.write({
      type: options.outputFormat as
        | "eot"
        | "svg"
        | "ttf"
        | "woff"
        | "woff2",
      hinting: true,
      kerning: true,
    });

    await writeFile(
      /* turbopackIgnore: true */
      outputPath,
      typeof output === "string"
        ? output
        : output instanceof ArrayBuffer
          ? Buffer.from(output)
          : output,
    );
  } else if (
    category === "vector" ||
    category === "cad"
  ) {
    await runProcess({
      executable:
        requireEngine("inkscape"),
      args: [
        inputPath,
        `--export-filename=${outputPath}`,
      ],
      cwd: workspace,
      timeoutMs: 300_000,
    });
  } else {
    throw new Error(
      "No local conversion engine is available for this category.",
    );
  }

  const output = await stat(
    /* turbopackIgnore: true */
    outputPath,
  ).catch(() => null);

  if (!output || output.size < 1) {
    throw new Error(
      "The conversion engine did not produce an output file.",
    );
  }

  if (output.size > MAX_OUTPUT_BYTES) {
    throw new Error(
      "The converted output exceeds the 500 MB safety limit.",
    );
  }
}
