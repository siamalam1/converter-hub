export const MAX_PDF_FILE_SIZE_BYTES =
  Number.POSITIVE_INFINITY;

export const MAX_PDF_PAGE_COUNT = 200;

export const MAX_MERGED_PDF_TOTAL_BYTES =
  Number.POSITIVE_INFINITY;

export const MAX_SPLIT_PDF_OUTPUT_FILES =
  50;

export const MAX_SPLIT_PDF_TOTAL_OUTPUT_BYTES =
  150 * 1024 * 1024;

export const MAX_RENDER_PIXELS_PER_PAGE =
  40_000_000;

export const MAX_TOTAL_RENDER_PIXELS =
  250_000_000;

export const MAX_IMAGE_TO_PDF_FILE_SIZE_BYTES =
  Number.POSITIVE_INFINITY;

export const MAX_IMAGE_TO_PDF_FILE_COUNT = 20;

export const MAX_IMAGE_TO_PDF_TOTAL_BYTES =
  Number.POSITIVE_INFINITY;

export const MAX_IMAGE_PIXELS = 40_000_000;

export const MAX_IMAGE_DIMENSION = 16_384;

export const MAX_TOTAL_IMAGE_PIXELS =
  200_000_000;

export const MAX_PDF_TEXT_ITEMS_PER_PAGE =
  50_000;

export const MAX_PDF_TO_WORD_CHARACTERS =
  2_000_000;

export function assertPdfPageCount(
  fileName: string,
  pageCount: number,
): void {
  if (pageCount <= 0) {
    throw new Error(
      `"${fileName}" does not contain any pages.`,
    );
  }

  if (pageCount > MAX_PDF_PAGE_COUNT) {
    throw new Error(
      `"${fileName}" contains ${pageCount} pages. The browser safety limit is ${MAX_PDF_PAGE_COUNT} pages.`,
    );
  }
}

export function assertPdfFileSize(
  file: File,
): void {
  if (
    file.size >
    MAX_PDF_FILE_SIZE_BYTES
  ) {
    throw new Error(
      `"${file.name}" exceeds the 50 MB browser safety limit.`,
    );
  }
}

export function getSafeRenderPixelTotal(
  fileName: string,
  width: number,
  height: number,
  currentTotal: number,
): number {
  if (
    width > MAX_IMAGE_DIMENSION ||
    height > MAX_IMAGE_DIMENSION
  ) {
    throw new Error(
      `"${fileName}" contains a page whose rendered width or height exceeds the ${MAX_IMAGE_DIMENSION.toLocaleString()}-pixel browser safety limit.`,
    );
  }

  const pagePixels =
    Math.ceil(width) * Math.ceil(height);

  if (
    !Number.isSafeInteger(pagePixels) ||
    pagePixels <= 0 ||
    pagePixels >
      MAX_RENDER_PIXELS_PER_PAGE
  ) {
    throw new Error(
      `"${fileName}" contains a page whose rendered dimensions exceed the ${MAX_RENDER_PIXELS_PER_PAGE.toLocaleString()}-pixel browser safety limit.`,
    );
  }

  const nextTotal =
    currentTotal + pagePixels;

  if (
    nextTotal >
    MAX_TOTAL_RENDER_PIXELS
  ) {
    throw new Error(
      `"${fileName}" exceeds the ${MAX_TOTAL_RENDER_PIXELS.toLocaleString()}-pixel total rendering safety limit.`,
    );
  }

  return nextTotal;
}
