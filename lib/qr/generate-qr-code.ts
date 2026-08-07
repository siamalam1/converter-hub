import QRCode from "qrcode";

import type { QrErrorCorrectionLevel } from "@/components/qr-code-generator/QrOptions";

export type GenerateQrCodeOptions = {
  content: string;
  size: number;
  margin: number;
  errorCorrectionLevel: QrErrorCorrectionLevel;
  foregroundColor: string;
  backgroundColor: string;
  fileName?: string;
};

export type GenerateQrCodeResult = {
  file: File;
  dataUrl: string;
  content: string;
  size: number;
  margin: number;
  foregroundColor: string;
  backgroundColor: string;
  warnings: string[];
};

const MIN_QR_SIZE = 256;
const MAX_QR_SIZE = 1024;
const MIN_MARGIN = 0;
const MAX_MARGIN = 8;
const PNG_MIME_TYPE = "image/png";

function normalizeContent(content: string): string {
  return content.trim();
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

function normalizeSize(size: number): number {
  if (!Number.isFinite(size)) {
    return 512;
  }

  const roundedSize = Math.round(size);

  return Math.min(
    MAX_QR_SIZE,
    Math.max(MIN_QR_SIZE, roundedSize),
  );
}

function normalizeMargin(margin: number): number {
  if (!Number.isFinite(margin)) {
    return 4;
  }

  const roundedMargin = Math.round(margin);

  return Math.min(
    MAX_MARGIN,
    Math.max(MIN_MARGIN, roundedMargin),
  );
}

function createOutputFileName(customFileName?: string): string {
  const sourceName =
    customFileName?.trim() || "am-converter-tools-qr-code";

  const safeName = sourceName
    .replace(/\.png$/i, "")
    .replace(/[<>:"/\\|?*\u0000-\u001F]/g, "-")
    .trim();

  return `${safeName || "am-converter-tools-qr-code"}.png`;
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

async function dataUrlToFile(
  dataUrl: string,
  fileName: string,
): Promise<File> {
  const response = await fetch(dataUrl);

  if (!response.ok) {
    throw new Error(
      "The generated QR image could not be prepared for download.",
    );
  }

  const blob = await response.blob();

  if (blob.size === 0) {
    throw new Error("The generated QR image is empty.");
  }

  return new File([blob], fileName, {
    type: PNG_MIME_TYPE,
    lastModified: Date.now(),
  });
}

function createWarnings(
  foregroundColor: string,
  backgroundColor: string,
  margin: number,
): string[] {
  const warnings: string[] = [];

  const contrastRatio = getContrastRatio(
    foregroundColor,
    backgroundColor,
  );

  if (contrastRatio < 4.5) {
    warnings.push(
      "The selected foreground and background colors have low contrast and may reduce scanning reliability.",
    );
  }

  const foregroundLuminance =
    getRelativeLuminance(foregroundColor);

  const backgroundLuminance =
    getRelativeLuminance(backgroundColor);

  if (foregroundLuminance > backgroundLuminance) {
    warnings.push(
      "Light QR modules on a dark background may not work reliably with every scanner.",
    );
  }

  if (margin === 0) {
    warnings.push(
      "The QR code has no quiet-zone margin, which may make it difficult for scanners to detect.",
    );
  }

  return warnings;
}

export async function generateQrCode(
  options: GenerateQrCodeOptions,
): Promise<GenerateQrCodeResult> {
  const content = normalizeContent(options.content);

  if (!content) {
    throw new Error(
      "Please enter text, a URL, or other content for the QR code.",
    );
  }

  if (content.length > 4000) {
    throw new Error(
      "The QR code content is too long. Please use fewer than 4,000 characters.",
    );
  }

  const size = normalizeSize(options.size);
  const margin = normalizeMargin(options.margin);

  const foregroundColor = normalizeHexColor(
    options.foregroundColor,
    "#000000",
  );

  const backgroundColor = normalizeHexColor(
    options.backgroundColor,
    "#FFFFFF",
  );

  if (
    foregroundColor.toLowerCase() ===
    backgroundColor.toLowerCase()
  ) {
    throw new Error(
      "The QR foreground and background colors must be different.",
    );
  }

  try {
    const dataUrl = await QRCode.toDataURL(content, {
      type: "image/png",
      width: size,
      margin,
      errorCorrectionLevel: options.errorCorrectionLevel,
      color: {
        dark: foregroundColor,
        light: backgroundColor,
      },
    });

    if (!dataUrl.startsWith("data:image/png")) {
      throw new Error(
        "The QR generator returned an invalid PNG image.",
      );
    }

    const file = await dataUrlToFile(
      dataUrl,
      createOutputFileName(options.fileName),
    );

    return {
      file,
      dataUrl,
      content,
      size,
      margin,
      foregroundColor,
      backgroundColor,
      warnings: createWarnings(
        foregroundColor,
        backgroundColor,
        margin,
      ),
    };
  } catch (error) {
    if (error instanceof Error) {
      if (
        error.message.startsWith("Please enter") ||
        error.message.startsWith("The QR")
      ) {
        throw error;
      }

      const normalizedMessage = error.message.toLowerCase();

      if (
        normalizedMessage.includes("too big") ||
        normalizedMessage.includes("amount of data") ||
        normalizedMessage.includes("code length")
      ) {
        throw new Error(
          "The entered content is too large for the selected QR error-correction level.",
        );
      }
    }

    console.error("QR code generation failed:", error);

    throw new Error(
      "Unable to generate the QR code. Please check the content and options, then try again.",
    );
  }
}
