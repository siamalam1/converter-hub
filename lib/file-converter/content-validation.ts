import "server-only";

import { open } from "node:fs/promises";

import { ConversionValidationError } from "@/lib/file-converter/file-validation";

function startsWith(buffer: Buffer, bytes: number[]): boolean {
  return bytes.every((byte, index) => buffer[index] === byte);
}

export async function validateUploadedContent(filePath: string, inputFormat: string): Promise<void> {
  const handle = await open(filePath, "r");
  const buffer = Buffer.alloc(4096);
  const { bytesRead } = await handle.read(buffer, 0, buffer.length, 0).finally(() => handle.close());
  const head = buffer.subarray(0, bytesRead);
  const zip = startsWith(head, [0x50, 0x4b, 0x03, 0x04]) || startsWith(head, [0x50, 0x4b, 0x05, 0x06]);
  const checks: Record<string, boolean> = {
    pdf: head.subarray(0, 5).toString("ascii") === "%PDF-",
    png: startsWith(head, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    jpg: startsWith(head, [0xff, 0xd8, 0xff]), jpeg: startsWith(head, [0xff, 0xd8, 0xff]),
    gif: ["GIF87a", "GIF89a"].includes(head.subarray(0, 6).toString("ascii")),
    webp: head.subarray(0, 4).toString("ascii") === "RIFF" && head.subarray(8, 12).toString("ascii") === "WEBP",
    "7z": startsWith(head, [0x37, 0x7a, 0xbc, 0xaf, 0x27, 0x1c]),
    rar: startsWith(head, [0x52, 0x61, 0x72, 0x21, 0x1a, 0x07]),
    gz: startsWith(head, [0x1f, 0x8b]), tgz: startsWith(head, [0x1f, 0x8b]), "tar.gz": startsWith(head, [0x1f, 0x8b]),
    docx: zip, xlsx: zip, pptx: zip, odt: zip, ods: zip, odp: zip, epub: zip,
    wasm: startsWith(head, [0x00, 0x61, 0x73, 0x6d]),
  };
  if (inputFormat in checks && !checks[inputFormat]) throw new ConversionValidationError(`The uploaded content does not match the .${inputFormat} filename.`);
  if (startsWith(head, [0x4d, 0x5a]) && !["exe", "dll"].includes(inputFormat)) throw new ConversionValidationError("Executable files cannot be uploaded for this conversion.");
}
