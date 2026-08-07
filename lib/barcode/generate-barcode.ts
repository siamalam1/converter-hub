import JsBarcode from "jsbarcode";

import type { BarcodeFormat } from "@/components/barcode-generator/BarcodeOptions";

export type GenerateBarcodeOptions = {
  value: string;
  format: BarcodeFormat;
  barWidth: number;
  height: number;
  margin: number;
  displayValue: boolean;
  foregroundColor: string;
  backgroundColor: string;
  fileName?: string;
};

export type GenerateBarcodeResult = {
  file: File;
  dataUrl: string;
  value: string;
  format: BarcodeFormat;
  width: number;
  height: number;
  barWidth: number;
  margin: number;
  displayValue: boolean;
  foregroundColor: string;
  backgroundColor: string;
  warnings: string[];
};

const PNG_MIME_TYPE = "image/png";

const MIN_BAR_WIDTH = 1;
const MAX_BAR_WIDTH = 5;

const MIN_BARCODE_HEIGHT = 40;
const MAX_BARCODE_HEIGHT = 200;

const MIN_MARGIN = 0;
const MAX_MARGIN = 40;

function normalizeBarcodeValue(
  value: string,
  format: BarcodeFormat,
): string {
  const trimmedValue = value.trim();

  if (format === "CODE39") {
    return trimmedValue.toUpperCase();
  }

  return trimmedValue;
}

function isValidHexColor(color: string): boolean {
  return /^#[0-9a-fA-F]{6}$/.test(color.trim());
}

function normalizeHexColor(
  color: string,
  fallback: string,
): string {
  const normalizedColor = color.trim().toUpperCase();

  return isValidHexColor(normalizedColor)
    ? normalizedColor
    : fallback;
}

function normalizeBarWidth(width: number): number {
  if (!Number.isFinite(width)) {
    return 2;
  }

  const roundedWidth = Math.round(width * 2) / 2;

  return Math.min(
    MAX_BAR_WIDTH,
    Math.max(MIN_BAR_WIDTH, roundedWidth),
  );
}

function normalizeHeight(height: number): number {
  if (!Number.isFinite(height)) {
    return 100;
  }

  return Math.min(
    MAX_BARCODE_HEIGHT,
    Math.max(MIN_BARCODE_HEIGHT, Math.round(height)),
  );
}

function normalizeMargin(margin: number): number {
  if (!Number.isFinite(margin)) {
    return 10;
  }

  return Math.min(
    MAX_MARGIN,
    Math.max(MIN_MARGIN, Math.round(margin)),
  );
}

function createOutputFileName(customFileName?: string): string {
  const sourceName =
    customFileName?.trim() || "am-converter-tools-barcode";

  const safeName = sourceName
    .replace(/\.png$/i, "")
    .replace(/[<>:"/\\|?*\u0000-\u001F]/g, "-")
    .trim();

  return `${safeName || "am-converter-tools-barcode"}.png`;
}

function validateNumericValue(
  value: string,
  formatLabel: string,
): void {
  if (!/^\d+$/.test(value)) {
    throw new Error(
      `${formatLabel} accepts numeric digits only.`,
    );
  }
}

function validateExactLengths(
  value: string,
  formatLabel: string,
  allowedLengths: number[],
): void {
  if (!allowedLengths.includes(value.length)) {
    const formattedLengths = allowedLengths.join(" or ");

    throw new Error(
      `${formatLabel} requires exactly ${formattedLengths} digits.`,
    );
  }
}

function validateBarcodeValue(
  value: string,
  format: BarcodeFormat,
): void {
  if (!value) {
    throw new Error(
      "Please enter a value to encode in the barcode.",
    );
  }

  switch (format) {
    case "CODE128": {
      if (value.length > 200) {
        throw new Error(
          "Code 128 content must not exceed 200 characters.",
        );
      }

      if (/[\u0000-\u001F\u007F]/.test(value)) {
        throw new Error(
          "Code 128 content contains unsupported control characters.",
        );
      }

      return;
    }

    case "CODE39": {
      if (value.length > 100) {
        throw new Error(
          "Code 39 content must not exceed 100 characters.",
        );
      }

      if (!/^[0-9A-Z .$/+%-]+$/.test(value)) {
        throw new Error(
          "Code 39 supports uppercase letters, numbers, spaces, and these symbols: - . $ / + %.",
        );
      }

      return;
    }

    case "EAN13": {
      validateNumericValue(value, "EAN-13");
      validateExactLengths(value, "EAN-13", [12, 13]);
      return;
    }

    case "EAN8": {
      validateNumericValue(value, "EAN-8");
      validateExactLengths(value, "EAN-8", [7, 8]);
      return;
    }

    case "UPC": {
      validateNumericValue(value, "UPC-A");
      validateExactLengths(value, "UPC-A", [11, 12]);
      return;
    }

    case "ITF14": {
      validateNumericValue(value, "ITF-14");
      validateExactLengths(value, "ITF-14", [13, 14]);
      return;
    }

    case "MSI": {
      validateNumericValue(value, "MSI");

      if (value.length > 50) {
        throw new Error(
          "MSI content must not exceed 50 digits.",
        );
      }

      return;
    }

    case "pharmacode": {
      validateNumericValue(value, "Pharmacode");

      const numericValue = Number(value);

      if (
        !Number.isSafeInteger(numericValue) ||
        numericValue < 3 ||
        numericValue > 131070
      ) {
        throw new Error(
          "Pharmacode requires a whole number from 3 to 131070.",
        );
      }

      return;
    }

    default:
      throw new Error("The selected barcode format is unsupported.");
  }
}

function hexToRgb(hexColor: string): {
  red: number;
  green: number;
  blue: number;
} {
  const normalizedHex = hexColor.replace("#", "");

  return {
    red: Number.parseInt(normalizedHex.slice(0, 2), 16),
    green: Number.parseInt(normalizedHex.slice(2, 4), 16),
    blue: Number.parseInt(normalizedHex.slice(4, 6), 16),
  };
}

function convertRgbChannelToLinear(channel: number): number {
  const normalizedChannel = channel / 255;

  return normalizedChannel <= 0.04045
    ? normalizedChannel / 12.92
    : ((normalizedChannel + 0.055) / 1.055) ** 2.4;
}

function getRelativeLuminance(hexColor: string): number {
  const { red, green, blue } = hexToRgb(hexColor);

  return (
    0.2126 * convertRgbChannelToLinear(red) +
    0.7152 * convertRgbChannelToLinear(green) +
    0.0722 * convertRgbChannelToLinear(blue)
  );
}

function getContrastRatio(
  firstColor: string,
  secondColor: string,
): number {
  const firstLuminance = getRelativeLuminance(firstColor);
  const secondLuminance = getRelativeLuminance(secondColor);

  const lighterColor = Math.max(
    firstLuminance,
    secondLuminance,
  );

  const darkerColor = Math.min(
    firstLuminance,
    secondLuminance,
  );

  return (lighterColor + 0.05) / (darkerColor + 0.05);
}

function createWarnings(
  foregroundColor: string,
  backgroundColor: string,
  margin: number,
  barWidth: number,
): string[] {
  const warnings: string[] = [];

  const contrastRatio = getContrastRatio(
    foregroundColor,
    backgroundColor,
  );

  if (contrastRatio < 4.5) {
    warnings.push(
      "The selected bar and background colors have low contrast and may reduce scanning reliability.",
    );
  }

  const foregroundLuminance =
    getRelativeLuminance(foregroundColor);

  const backgroundLuminance =
    getRelativeLuminance(backgroundColor);

  if (foregroundLuminance > backgroundLuminance) {
    warnings.push(
      "Light bars on a dark background may not work reliably with every barcode scanner.",
    );
  }

  if (margin === 0) {
    warnings.push(
      "The barcode has no outer margin, which may make it harder for scanners to detect.",
    );
  }

  if (barWidth < 1.5) {
    warnings.push(
      "Very narrow bars may lose clarity when the image is resized or printed.",
    );
  }

  return warnings;
}

function canvasToPngFile(
  canvas: HTMLCanvasElement,
  fileName: string,
): Promise<File> {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (!blob) {
        reject(
          new Error(
            "The browser could not create the barcode PNG image.",
          ),
        );

        return;
      }

      if (blob.size === 0) {
        reject(
          new Error("The generated barcode image is empty."),
        );

        return;
      }

      resolve(
        new File([blob], fileName, {
          type: PNG_MIME_TYPE,
          lastModified: Date.now(),
        }),
      );
    }, PNG_MIME_TYPE);
  });
}

function createGenerationError(
  format: BarcodeFormat,
  error: unknown,
): Error {
  if (error instanceof Error) {
    if (
      error.message.startsWith("Please enter") ||
      error.message.startsWith("Code 128") ||
      error.message.startsWith("Code 39") ||
      error.message.startsWith("EAN-13") ||
      error.message.startsWith("EAN-8") ||
      error.message.startsWith("UPC-A") ||
      error.message.startsWith("ITF-14") ||
      error.message.startsWith("MSI") ||
      error.message.startsWith("Pharmacode") ||
      error.message.startsWith("The selected") ||
      error.message.startsWith("The browser") ||
      error.message.startsWith("The generated")
    ) {
      return error;
    }

    const normalizedMessage = error.message.toLowerCase();

    if (
      normalizedMessage.includes("invalid input") ||
      normalizedMessage.includes("not valid") ||
      normalizedMessage.includes("not a valid")
    ) {
      return new Error(
        `The entered value is invalid for the ${format} barcode format. Check its characters, length, and check digit.`,
      );
    }
  }

  return new Error(
    "Unable to generate the barcode. Please check the value and selected options.",
  );
}

export async function generateBarcode(
  options: GenerateBarcodeOptions,
): Promise<GenerateBarcodeResult> {
  const value = normalizeBarcodeValue(
    options.value,
    options.format,
  );

  validateBarcodeValue(value, options.format);

  const barWidth = normalizeBarWidth(options.barWidth);
  const height = normalizeHeight(options.height);
  const margin = normalizeMargin(options.margin);

  const foregroundColor = normalizeHexColor(
    options.foregroundColor,
    "#000000",
  );

  const backgroundColor = normalizeHexColor(
    options.backgroundColor,
    "#FFFFFF",
  );

  if (foregroundColor === backgroundColor) {
    throw new Error(
      "The barcode bar and background colors must be different.",
    );
  }

  try {
    const canvas = document.createElement("canvas");

    let isBarcodeValid = true;

    JsBarcode(canvas, value, {
      format: options.format,
      width: barWidth,
      height,
      margin,
      displayValue: options.displayValue,
      lineColor: foregroundColor,
      background: backgroundColor,
      font: "Arial",
      fontSize: 20,
      textMargin: 4,
      textAlign: "center",
      textPosition: "bottom",
      valid: (valid) => {
        isBarcodeValid = valid;
      },
    });

    if (!isBarcodeValid) {
      throw new Error(
        `The entered value is invalid for the ${options.format} barcode format. Check its characters, length, and check digit.`,
      );
    }

    if (canvas.width <= 0 || canvas.height <= 0) {
      throw new Error(
        "The generated barcode image has invalid dimensions.",
      );
    }

    const dataUrl = canvas.toDataURL(PNG_MIME_TYPE);

    if (!dataUrl.startsWith("data:image/png")) {
      throw new Error(
        "The barcode generator returned an invalid PNG image.",
      );
    }

    const file = await canvasToPngFile(
      canvas,
      createOutputFileName(options.fileName),
    );

    return {
      file,
      dataUrl,
      value,
      format: options.format,
      width: canvas.width,
      height: canvas.height,
      barWidth,
      margin,
      displayValue: options.displayValue,
      foregroundColor,
      backgroundColor,
      warnings: createWarnings(
        foregroundColor,
        backgroundColor,
        margin,
        barWidth,
      ),
    };
  } catch (error) {
    console.error("Barcode generation failed:", error);

    throw createGenerationError(options.format, error);
  }
}
