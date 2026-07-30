import { converterTools } from "@/data/converter-tools";
import { imageTools } from "@/data/image-tools";
import { pdfTools } from "@/data/pdf-tools";
import { qrTools } from "@/data/qr-tools";
import { seoTools } from "@/data/seo-tools";
import { textTools } from "@/data/text-tools";

export const TOOL_CATEGORY_COUNT = 6;

export const TOTAL_TOOL_COUNT =
  converterTools.length +
  imageTools.length +
  pdfTools.length +
  qrTools.length +
  seoTools.length +
  textTools.length;
