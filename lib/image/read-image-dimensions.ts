export type SupportedEncodedImageType =
  | "image/jpeg"
  | "image/png"
  | "image/webp"
  | "image/avif"
  | "image/gif"
  | "image/bmp";

export type EncodedImageDimensions = {
  width: number;
  height: number;
  mimeType: SupportedEncodedImageType;
};

const MAX_HEADER_BYTES = 1024 * 1024;

function readUint16BigEndian(
  bytes: Uint8Array,
  offset: number,
): number {
  return (
    (bytes[offset] ?? 0) * 0x100 +
    (bytes[offset + 1] ?? 0)
  );
}

function readUint16LittleEndian(
  bytes: Uint8Array,
  offset: number,
): number {
  return (
    (bytes[offset] ?? 0) +
    (bytes[offset + 1] ?? 0) * 0x100
  );
}

function readUint24LittleEndian(
  bytes: Uint8Array,
  offset: number,
): number {
  return (
    (bytes[offset] ?? 0) +
    (bytes[offset + 1] ?? 0) * 0x100 +
    (bytes[offset + 2] ?? 0) * 0x10000
  );
}

function readUint32BigEndian(
  bytes: Uint8Array,
  offset: number,
): number {
  return (
    (bytes[offset] ?? 0) * 0x1000000 +
    (bytes[offset + 1] ?? 0) * 0x10000 +
    (bytes[offset + 2] ?? 0) * 0x100 +
    (bytes[offset + 3] ?? 0)
  );
}

function readInt32LittleEndian(
  bytes: Uint8Array,
  offset: number,
): number {
  const unsignedValue =
    (bytes[offset] ?? 0) +
    (bytes[offset + 1] ?? 0) * 0x100 +
    (bytes[offset + 2] ?? 0) * 0x10000 +
    (bytes[offset + 3] ?? 0) * 0x1000000;

  return unsignedValue > 0x7fffffff
    ? unsignedValue - 0x100000000
    : unsignedValue;
}

function matchesAscii(
  bytes: Uint8Array,
  offset: number,
  value: string,
): boolean {
  if (
    offset < 0 ||
    offset + value.length > bytes.length
  ) {
    return false;
  }

  for (
    let index = 0;
    index < value.length;
    index += 1
  ) {
    if (
      bytes[offset + index] !==
      value.charCodeAt(index)
    ) {
      return false;
    }
  }

  return true;
}

function createDimensions(
  width: number,
  height: number,
  mimeType: SupportedEncodedImageType,
): EncodedImageDimensions | null {
  if (
    !Number.isSafeInteger(width) ||
    !Number.isSafeInteger(height) ||
    width <= 0 ||
    height <= 0
  ) {
    return null;
  }

  return {
    width,
    height,
    mimeType,
  };
}

function readPngDimensions(
  bytes: Uint8Array,
): EncodedImageDimensions | null {
  const pngSignature = [
    0x89, 0x50, 0x4e, 0x47,
    0x0d, 0x0a, 0x1a, 0x0a,
  ];

  if (
    bytes.length < 24 ||
    !pngSignature.every(
      (value, index) =>
        bytes[index] === value,
    ) ||
    !matchesAscii(bytes, 12, "IHDR")
  ) {
    return null;
  }

  return createDimensions(
    readUint32BigEndian(bytes, 16),
    readUint32BigEndian(bytes, 20),
    "image/png",
  );
}

function readGifDimensions(
  bytes: Uint8Array,
): EncodedImageDimensions | null {
  if (
    bytes.length < 10 ||
    (!matchesAscii(bytes, 0, "GIF87a") &&
      !matchesAscii(bytes, 0, "GIF89a"))
  ) {
    return null;
  }

  return createDimensions(
    readUint16LittleEndian(bytes, 6),
    readUint16LittleEndian(bytes, 8),
    "image/gif",
  );
}

function readBmpDimensions(
  bytes: Uint8Array,
): EncodedImageDimensions | null {
  if (
    bytes.length < 26 ||
    !matchesAscii(bytes, 0, "BM")
  ) {
    return null;
  }

  const dibHeaderSize =
    (bytes[14] ?? 0) +
    (bytes[15] ?? 0) * 0x100 +
    (bytes[16] ?? 0) * 0x10000 +
    (bytes[17] ?? 0) * 0x1000000;

  if (dibHeaderSize === 12) {
    return createDimensions(
      readUint16LittleEndian(bytes, 18),
      readUint16LittleEndian(bytes, 20),
      "image/bmp",
    );
  }

  if (dibHeaderSize < 40) {
    return null;
  }

  return createDimensions(
    Math.abs(
      readInt32LittleEndian(bytes, 18),
    ),
    Math.abs(
      readInt32LittleEndian(bytes, 22),
    ),
    "image/bmp",
  );
}

function readJpegDimensions(
  bytes: Uint8Array,
): EncodedImageDimensions | null {
  if (
    bytes.length < 4 ||
    bytes[0] !== 0xff ||
    bytes[1] !== 0xd8
  ) {
    return null;
  }

  const startOfFrameMarkers =
    new Set([
      0xc0, 0xc1, 0xc2, 0xc3,
      0xc5, 0xc6, 0xc7,
      0xc9, 0xca, 0xcb,
      0xcd, 0xce, 0xcf,
    ]);

  let offset = 2;

  while (offset + 3 < bytes.length) {
    while (
      offset < bytes.length &&
      bytes[offset] !== 0xff
    ) {
      offset += 1;
    }

    while (
      offset < bytes.length &&
      bytes[offset] === 0xff
    ) {
      offset += 1;
    }

    const marker = bytes[offset];
    offset += 1;

    if (
      marker === undefined ||
      marker === 0xd9 ||
      marker === 0xda
    ) {
      break;
    }

    if (
      marker === 0x01 ||
      (marker >= 0xd0 && marker <= 0xd7)
    ) {
      continue;
    }

    if (offset + 1 >= bytes.length) {
      break;
    }

    const segmentLength =
      readUint16BigEndian(bytes, offset);

    if (
      segmentLength < 2 ||
      offset + segmentLength > bytes.length
    ) {
      break;
    }

    if (
      startOfFrameMarkers.has(marker) &&
      segmentLength >= 7
    ) {
      return createDimensions(
        readUint16BigEndian(bytes, offset + 5),
        readUint16BigEndian(bytes, offset + 3),
        "image/jpeg",
      );
    }

    offset += segmentLength;
  }

  return null;
}

function readWebpDimensions(
  bytes: Uint8Array,
): EncodedImageDimensions | null {
  if (
    bytes.length < 30 ||
    !matchesAscii(bytes, 0, "RIFF") ||
    !matchesAscii(bytes, 8, "WEBP")
  ) {
    return null;
  }

  let offset = 12;

  while (offset + 8 <= bytes.length) {
    const chunkSize =
      (bytes[offset + 4] ?? 0) +
      (bytes[offset + 5] ?? 0) * 0x100 +
      (bytes[offset + 6] ?? 0) * 0x10000 +
      (bytes[offset + 7] ?? 0) * 0x1000000;
    const dataOffset = offset + 8;

    if (
      chunkSize < 0 ||
      dataOffset + chunkSize > bytes.length
    ) {
      return null;
    }

    if (
      matchesAscii(bytes, offset, "VP8X") &&
      chunkSize >= 10
    ) {
      return createDimensions(
        readUint24LittleEndian(
          bytes,
          dataOffset + 4,
        ) + 1,
        readUint24LittleEndian(
          bytes,
          dataOffset + 7,
        ) + 1,
        "image/webp",
      );
    }

    if (
      matchesAscii(bytes, offset, "VP8L") &&
      chunkSize >= 5 &&
      bytes[dataOffset] === 0x2f
    ) {
      const byte1 =
        bytes[dataOffset + 1] ?? 0;
      const byte2 =
        bytes[dataOffset + 2] ?? 0;
      const byte3 =
        bytes[dataOffset + 3] ?? 0;
      const byte4 =
        bytes[dataOffset + 4] ?? 0;

      return createDimensions(
        1 + byte1 + ((byte2 & 0x3f) << 8),
        1 +
          (byte2 >> 6) +
          (byte3 << 2) +
          ((byte4 & 0x0f) << 10),
        "image/webp",
      );
    }

    if (
      matchesAscii(bytes, offset, "VP8 ") &&
      chunkSize >= 10 &&
      bytes[dataOffset + 3] === 0x9d &&
      bytes[dataOffset + 4] === 0x01 &&
      bytes[dataOffset + 5] === 0x2a
    ) {
      return createDimensions(
        readUint16LittleEndian(
          bytes,
          dataOffset + 6,
        ) & 0x3fff,
        readUint16LittleEndian(
          bytes,
          dataOffset + 8,
        ) & 0x3fff,
        "image/webp",
      );
    }

    offset =
      dataOffset +
      chunkSize +
      (chunkSize % 2);
  }

  return null;
}

function readAvifDimensions(
  bytes: Uint8Array,
): EncodedImageDimensions | null {
  if (
    bytes.length < 24 ||
    !matchesAscii(bytes, 4, "ftyp")
  ) {
    return null;
  }

  const firstBoxSize =
    readUint32BigEndian(bytes, 0);

  if (
    firstBoxSize < 16 ||
    firstBoxSize > bytes.length
  ) {
    return null;
  }

  let hasAvifBrand = false;

  for (
    let offset = 8;
    offset + 4 <= firstBoxSize;
    offset += 4
  ) {
    if (
      matchesAscii(bytes, offset, "avif") ||
      matchesAscii(bytes, offset, "avis")
    ) {
      hasAvifBrand = true;
      break;
    }
  }

  if (!hasAvifBrand) {
    return null;
  }

  for (
    let offset = 4;
    offset + 16 <= bytes.length;
    offset += 1
  ) {
    if (!matchesAscii(bytes, offset, "ispe")) {
      continue;
    }

    const boxSize =
      readUint32BigEndian(bytes, offset - 4);

    if (
      boxSize < 20 ||
      offset - 4 + boxSize > bytes.length
    ) {
      continue;
    }

    const dimensions = createDimensions(
      readUint32BigEndian(bytes, offset + 8),
      readUint32BigEndian(bytes, offset + 12),
      "image/avif",
    );

    if (dimensions) {
      return dimensions;
    }
  }

  return null;
}

export async function readEncodedImageDimensions(
  file: Blob,
): Promise<EncodedImageDimensions> {
  const headerBytes = new Uint8Array(
    await file
      .slice(
        0,
        Math.min(file.size, MAX_HEADER_BYTES),
      )
      .arrayBuffer(),
  );

  const dimensions =
    readPngDimensions(headerBytes) ??
    readJpegDimensions(headerBytes) ??
    readWebpDimensions(headerBytes) ??
    readAvifDimensions(headerBytes) ??
    readGifDimensions(headerBytes) ??
    readBmpDimensions(headerBytes);

  if (!dimensions) {
    throw new Error(
      "The selected file is not a supported or valid JPG, PNG, WebP, AVIF, GIF, or BMP image.",
    );
  }

  return dimensions;
}
