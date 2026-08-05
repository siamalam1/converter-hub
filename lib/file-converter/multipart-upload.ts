import "server-only";

import { createWriteStream } from "node:fs";
import { pipeline } from "node:stream/promises";
import { Readable } from "node:stream";
import path from "node:path";

import Busboy from "busboy";
import type { NextRequest } from "next/server";

export type ParsedConversionUpload = {
  fields: Record<string, string>;
  filename: string;
  fileSize: number;
  uploadPath: string;
};

export class UploadLimitError extends Error {}

export async function parseConversionUpload(
  request: NextRequest,
  workspace: string,
  options: {
    maxFileBytes?: number | null;
  } = {},
): Promise<ParsedConversionUpload> {
  if (!request.body) {
    throw new Error(
      "The upload body is empty.",
    );
  }

  const fields: Record<
    string,
    string
  > = {};
  const uploadPath = path.join(
    workspace,
    "input-upload",
  );
  let filename = "";
  let fileSize = 0;
  let fileCount = 0;
  let fileTooLarge = false;
  const fileWrites: Promise<void>[] = [];

  const parser = Busboy({
    headers: Object.fromEntries(
      request.headers,
    ),
    limits: {
      files: 1,
      fields: 8,
      fieldSize: 500,
      parts: 10,
      ...(options.maxFileBytes
        ? {
            fileSize:
              options.maxFileBytes,
          }
        : {}),
    },
  });

  parser.on(
    "field",
    (name, value) => {
      if (
        /^[a-zA-Z]+$/.test(name)
      ) {
        fields[name] = value;
      }
    },
  );

  parser.on(
    "file",
    (
      fieldName,
      fileStream,
      info,
    ) => {
      fileCount += 1;

      if (
        fieldName !== "file" ||
        fileCount > 1
      ) {
        fileStream.resume();
        return;
      }

      filename = info.filename;
      fileStream.once("limit", () => {
        fileTooLarge = true;
      });
      fileStream.on(
        "data",
        (chunk: Buffer) => {
          fileSize += chunk.length;
        },
      );
      fileWrites.push(
        pipeline(
          fileStream,
          createWriteStream(
            uploadPath,
            {
              flags: "wx",
              mode: 0o600,
            },
          ),
        ),
      );
    },
  );

  await new Promise<void>(
    (resolve, reject) => {
      parser.once("close", resolve);
      parser.once("error", reject);

      Readable.fromWeb(
        request.body as never,
      ).pipe(parser);
    },
  );
  await Promise.all(fileWrites);

  if (fileTooLarge) {
    throw new UploadLimitError(
      "The file exceeds this API key's upload limit.",
    );
  }

  if (
    fileCount !== 1 ||
    !filename ||
    fileSize < 1
  ) {
    throw new Error(
      "Exactly one non-empty file is required.",
    );
  }

  return {
    fields,
    filename,
    fileSize,
    uploadPath,
  };
}
