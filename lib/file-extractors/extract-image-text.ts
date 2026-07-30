import {
  DEFAULT_OCR_LANGUAGE,
  MAX_OCR_IMAGE_DIMENSION,
  MAX_OCR_IMAGE_PIXELS,
} from "@/lib/file-extractors/file-extractor-constants";

import {
  createFileMetadata,
  validateFile,
} from "@/lib/file-extractors/detect-file-type";
import { readEncodedImageDimensions } from "@/lib/image/read-image-dimensions";

import type {
  FileExtractionError,
  FileExtractionErrorCode,
  FileExtractionOptions,
  FileExtractionResult,
} from "@/lib/file-extractors/file-extractor-types";

type TesseractLoggerMessage = {
  status?: string;
  progress?: number;
  userJobId?: string;
};

type TesseractRecognitionResult = {
  data: {
    text?: string;
    confidence?: number;
  };
};

type TesseractWorkerLike = {
  recognize: (
    image: File,
  ) => Promise<TesseractRecognitionResult>;

  terminate: () => Promise<unknown>;
};

type CreateWorkerOptions = {
  workerPath?: string;
  corePath?: string;
  langPath?: string;
  gzip?: boolean;
  logger?: (
    message: TesseractLoggerMessage,
  ) => void;
};

type CreateWorkerFunction = (
  languages?: string | string[],
  oem?: number,
  options?: CreateWorkerOptions,
) => Promise<TesseractWorkerLike>;

type TesseractModuleLike = {
  createWorker: CreateWorkerFunction;
};

/*
 * These same-origin assets are pinned from tesseract.js 7.0.0,
 * tesseract.js-core 7.0.0, and
 * @tesseract.js-data/eng 1.0.0 (4.0.0_best_int).
 */
const OCR_WORKER_PATH =
  "/ocr/worker.min.js";

const OCR_CORE_PATH = "/ocr/core";

const OCR_LANGUAGE_PATH = "/ocr/lang";

export class ImageTextExtractionError extends Error {
  readonly code: FileExtractionErrorCode;
  readonly details?: string;

  constructor(
    error: FileExtractionError,
  ) {
    super(error.message);

    this.name =
      "ImageTextExtractionError";

    this.code = error.code;
    this.details = error.details;
  }
}

function createImageTextExtractionError(
  code: FileExtractionErrorCode,
  message: string,
  details?: string,
): ImageTextExtractionError {
  return new ImageTextExtractionError({
    code,
    message,
    details,
  });
}

function normalizeExtractedText(
  value: string,
  preserveLineBreaks: boolean,
): string {
  const normalizedLineEndings =
    value.replace(/\r\n?/g, "\n");

  if (!preserveLineBreaks) {
    return normalizedLineEndings
      .replace(/\s+/gu, " ")
      .trim();
  }

  return normalizedLineEndings
    .split("\n")
    .map((line) =>
      line
        .replace(/[^\S\n]+/gu, " ")
        .trimEnd(),
    )
    .join("\n")
    .replace(/\n{3,}/gu, "\n\n")
    .trim();
}

function normalizeProgress(
  progress: number | undefined,
): number {
  if (
    typeof progress !== "number" ||
    !Number.isFinite(progress)
  ) {
    return 0;
  }

  return Math.min(
    100,
    Math.max(
      0,
      Math.round(progress * 100),
    ),
  );
}

function getOcrProgress(
  message: TesseractLoggerMessage,
): number {
  const workerProgress =
    normalizeProgress(
      message.progress,
    );

  /*
   * Reserve:
   * 0–20%  for validation and image reading
   * 20–95% for OCR worker activity
   * 100%   for successful completion
   */
  return Math.min(
    95,
    20 +
      Math.round(
        workerProgress * 0.75,
      ),
  );
}

function getOcrStatusMessage(
  status: string | undefined,
): string {
  if (
    typeof status !== "string" ||
    status.trim().length === 0
  ) {
    return "Running OCR";
  }

  return status
    .trim()
    .replace(/[_-]+/gu, " ")
    .replace(/\b\p{L}/gu, (letter) =>
      letter.toLocaleUpperCase(),
    );
}

function isImageDecodeError(
  error: unknown,
): boolean {
  if (
    !error ||
    typeof error !== "object"
  ) {
    return false;
  }

  const possibleError =
    error as {
      name?: unknown;
      message?: unknown;
    };

  const errorName =
    typeof possibleError.name ===
    "string"
      ? possibleError.name
      : "";

  const errorMessage =
    typeof possibleError.message ===
    "string"
      ? possibleError.message
      : "";

  return (
    /encoding|decode|image/iu.test(
      errorName,
    ) ||
    /decode|invalid image|unsupported image|image format/iu.test(
      errorMessage,
    )
  );
}

function isWorkerLoadError(
  error: unknown,
): boolean {
  if (
    !error ||
    typeof error !== "object"
  ) {
    return false;
  }

  const possibleError =
    error as {
      name?: unknown;
      message?: unknown;
    };

  const errorName =
    typeof possibleError.name ===
    "string"
      ? possibleError.name
      : "";

  const errorMessage =
    typeof possibleError.message ===
    "string"
      ? possibleError.message
      : "";

  return (
    /worker|network|fetch/iu.test(
      errorName,
    ) ||
    /worker|network|fetch|language data|traineddata|wasm/iu.test(
      errorMessage,
    )
  );
}

async function validateImageDecode(
  file: File,
): Promise<void> {
  if (
    typeof createImageBitmap !==
    "function"
  ) {
    /*
     * Older browsers may not support createImageBitmap.
     * Tesseract.js will perform the final image decoding.
     */
    return;
  }

  let bitmap: ImageBitmap | null = null;

  try {
    bitmap =
      await createImageBitmap(file);

    if (
      bitmap.width <= 0 ||
      bitmap.height <= 0
    ) {
      throw createImageTextExtractionError(
        "READ_FAILED",
        "The selected image has invalid dimensions.",
        "Choose a valid image containing readable text.",
      );
    }

    if (
      bitmap.width >
        MAX_OCR_IMAGE_DIMENSION ||
      bitmap.height >
        MAX_OCR_IMAGE_DIMENSION ||
      bitmap.width * bitmap.height >
        MAX_OCR_IMAGE_PIXELS
    ) {
      throw createImageTextExtractionError(
        "FILE_TOO_LARGE",
        "The selected image dimensions are too large for safe OCR processing.",
        `Use an image up to ${MAX_OCR_IMAGE_DIMENSION.toLocaleString()} pixels per side and ${MAX_OCR_IMAGE_PIXELS.toLocaleString()} total pixels.`,
      );
    }
  } catch (error) {
    if (
      error instanceof
      ImageTextExtractionError
    ) {
      throw error;
    }

    throw createImageTextExtractionError(
      "READ_FAILED",
      "The selected image could not be decoded.",
      "The image may be corrupted or use an unsupported encoding.",
    );
  } finally {
    bitmap?.close();
  }
}

async function loadTesseract(): Promise<TesseractModuleLike> {
  try {
    const importedModule =
      await import("tesseract.js");

    const possibleModule =
      importedModule as unknown as {
        createWorker?: CreateWorkerFunction;

        default?: {
          createWorker?: CreateWorkerFunction;
        };
      };

    if (
      typeof possibleModule
        .createWorker === "function"
    ) {
      return {
        createWorker:
          possibleModule.createWorker,
      };
    }

    if (
      possibleModule.default &&
      typeof possibleModule.default
        .createWorker === "function"
    ) {
      return {
        createWorker:
          possibleModule.default
            .createWorker,
      };
    }

    throw new Error(
      "Tesseract createWorker API is unavailable.",
    );
  } catch {
    throw createImageTextExtractionError(
      "OCR_FAILED",
      "The OCR processing library could not be loaded.",
      "Confirm that tesseract.js is installed and restart the development server.",
    );
  }
}

export async function extractImageText(
  file: File,
  options: FileExtractionOptions = {},
): Promise<FileExtractionResult> {
  const {
    onProgress,
    ocrLanguage =
      DEFAULT_OCR_LANGUAGE,
    preserveLineBreaks = true,
  } = options;

  if (
    ocrLanguage !==
    DEFAULT_OCR_LANGUAGE
  ) {
    throw createImageTextExtractionError(
      "UNSUPPORTED_FILE_TYPE",
      "Only English OCR is currently available.",
      "Use the eng OCR language or add the matching self-hosted trained-data file before enabling another language.",
    );
  }

  onProgress?.(
    "validating",
    0,
  );

  const detectedType =
    validateFile(file);

  if (
    detectedType.category !==
    "image"
  ) {
    throw createImageTextExtractionError(
      "UNSUPPORTED_FILE_TYPE",
      "This file cannot be processed by the image OCR extractor.",
      `Detected category: ${detectedType.category}`,
    );
  }

  const supportedExtensions =
    new Set([
      "png",
      "jpg",
      "jpeg",
      "webp",
    ]);

  if (
    !supportedExtensions.has(
      detectedType.extension,
    )
  ) {
    throw createImageTextExtractionError(
      "UNSUPPORTED_FILE_TYPE",
      "This image format is not supported.",
      `Detected extension: .${detectedType.extension}`,
    );
  }

  let encodedDimensions;

  try {
    encodedDimensions =
      await readEncodedImageDimensions(file);
  } catch {
    throw createImageTextExtractionError(
      "READ_FAILED",
      "The selected file is not a valid supported image.",
      "Use a valid PNG, JPG, JPEG, or WebP image.",
    );
  }

  if (
    encodedDimensions.mimeType === "image/avif" ||
    encodedDimensions.mimeType === "image/gif" ||
    encodedDimensions.mimeType === "image/bmp"
  ) {
    throw createImageTextExtractionError(
      "UNSUPPORTED_FILE_TYPE",
      "This image format is not supported for OCR.",
      "Use a valid PNG, JPG, JPEG, or WebP image.",
    );
  }

  if (
    encodedDimensions.width >
      MAX_OCR_IMAGE_DIMENSION ||
    encodedDimensions.height >
      MAX_OCR_IMAGE_DIMENSION ||
    encodedDimensions.width *
        encodedDimensions.height >
      MAX_OCR_IMAGE_PIXELS
  ) {
    throw createImageTextExtractionError(
      "FILE_TOO_LARGE",
      "The selected image dimensions are too large for safe OCR processing.",
      `Use an image up to ${MAX_OCR_IMAGE_DIMENSION.toLocaleString()} pixels per side and ${MAX_OCR_IMAGE_PIXELS.toLocaleString()} total pixels.`,
    );
  }

  onProgress?.(
    "reading",
    10,
  );

  await validateImageDecode(file);

  onProgress?.(
    "ocr",
    20,
  );

  const tesseract =
    await loadTesseract();

  let worker:
    | TesseractWorkerLike
    | null = null;

  let latestOcrStatus =
    "Running OCR";

  try {
    worker =
      await tesseract.createWorker(
        ocrLanguage,
        1,
        {
          workerPath: OCR_WORKER_PATH,
          corePath: OCR_CORE_PATH,
          langPath: OCR_LANGUAGE_PATH,
          gzip: true,
          logger: (message) => {
            latestOcrStatus =
              getOcrStatusMessage(
                message.status,
              );

            onProgress?.(
              "ocr",
              getOcrProgress(
                message,
              ),
            );
          },
        },
      );

    const recognitionResult =
      await worker.recognize(file);

    const rawText =
      recognitionResult.data.text ??
      "";

    const extractedText =
      normalizeExtractedText(
        rawText,
        preserveLineBreaks,
      );

    if (!extractedText) {
      throw createImageTextExtractionError(
        "NO_TEXT_FOUND",
        "No readable text was found in this image.",
        "Try a clearer image with larger text, stronger contrast, and less rotation or background noise.",
      );
    }

    const warnings: string[] = [];

    const confidence =
      recognitionResult.data
        .confidence;

    if (
      typeof confidence ===
        "number" &&
      Number.isFinite(confidence) &&
      confidence < 60
    ) {
      warnings.push(
        "OCR confidence was low. Review and correct the extracted text before relying on the word count.",
      );
    }

    warnings.push(
      "OCR output may contain recognition mistakes. Review the extracted text before final use.",
    );

    const metadata =
      createFileMetadata(
        file,
        detectedType,
      );

    onProgress?.(
      "success",
      100,
    );

    return {
      text: extractedText,

      metadata,

      extractedCharacterCount:
        Array.from(
          extractedText,
        ).length,

      extractedAt:
        new Date().toISOString(),

      warnings,
    };
  } catch (error) {
    if (
      error instanceof
      ImageTextExtractionError
    ) {
      throw error;
    }

    if (
      isImageDecodeError(error)
    ) {
      throw createImageTextExtractionError(
        "READ_FAILED",
        "The selected image could not be decoded.",
        "The image may be corrupted or use an unsupported encoding.",
      );
    }

    if (
      isWorkerLoadError(error)
    ) {
      throw createImageTextExtractionError(
        "OCR_FAILED",
        "The OCR worker or language data could not be loaded.",
        "Check the internet connection, browser permissions, Content Security Policy, and installed Tesseract.js package.",
      );
    }

    throw createImageTextExtractionError(
      "OCR_FAILED",
      "Text recognition failed for this image.",
      `${latestOcrStatus}. Try a clearer image or a supported image format.`,
    );
  } finally {
    if (worker) {
      try {
        await worker.terminate();
      } catch {
        /*
         * Worker cleanup failure must not replace the OCR result.
         */
      }
    }
  }
}

export function isImageTextExtractionError(
  error: unknown,
): error is ImageTextExtractionError {
  return (
    error instanceof
    ImageTextExtractionError
  );
}

export function getImageTextExtractionError(
  error: unknown,
): ImageTextExtractionError {
  if (
    error instanceof
    ImageTextExtractionError
  ) {
    return error;
  }

  return createImageTextExtractionError(
    "OCR_FAILED",
    "Text recognition failed for this image.",
    "An unexpected image OCR error occurred.",
  );
}
