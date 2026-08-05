import { fileConverterCategories } from "@/data/file-converter-catalog";
import {
  directoryTools,
  toolSegments,
} from "@/data/tool-segments";

export const TOOL_CATEGORY_COUNT =
  toolSegments.length;

export const TOTAL_TOOL_COUNT =
  directoryTools.length;

export const TOTAL_FORMAT_CONVERTER_COUNT =
  fileConverterCategories.reduce(
    (total, category) =>
      total + category.formats.length,
    0,
  );
