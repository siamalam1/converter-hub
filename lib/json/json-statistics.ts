import type {
  JsonRootType,
  JsonStatisticsResult,
  JsonValue,
} from "@/lib/json/json-formatter-types";

type JsonStructureStatistics = {
  totalKeys: number;
  totalValues: number;

  objectCount: number;
  arrayCount: number;

  stringCount: number;
  numberCount: number;
  booleanCount: number;
  nullCount: number;

  maximumDepth: number;
};

function createEmptyStructureStatistics(): JsonStructureStatistics {
  return {
    totalKeys: 0,
    totalValues: 0,

    objectCount: 0,
    arrayCount: 0,

    stringCount: 0,
    numberCount: 0,
    booleanCount: 0,
    nullCount: 0,

    maximumDepth: 0,
  };
}

function normalizeLineEndings(
  value: string,
): string {
  return value.replace(
    /\r\n?|\u2028|\u2029/gu,
    "\n",
  );
}

function countUnicodeCharacters(
  value: string,
): number {
  return Array.from(value).length;
}

function countLines(
  value: string,
): number {
  if (value.length === 0) {
    return 0;
  }

  return normalizeLineEndings(
    value,
  ).split("\n").length;
}

function getJsonRootType(
  value: JsonValue,
): JsonRootType {
  if (value === null) {
    return "null";
  }

  if (Array.isArray(value)) {
    return "array";
  }

  switch (typeof value) {
    case "string":
      return "string";

    case "number":
      return "number";

    case "boolean":
      return "boolean";

    case "object":
      return "object";

    default:
      return "object";
  }
}

function isJsonObject(
  value: JsonValue,
): value is Record<string, JsonValue> {
  return (
    typeof value === "object" &&
    value !== null &&
    !Array.isArray(value)
  );
}

function updateMaximumDepth(
  statistics: JsonStructureStatistics,
  depth: number,
): void {
  statistics.maximumDepth =
    Math.max(
      statistics.maximumDepth,
      depth,
    );
}

function analyseJsonValue(
  value: JsonValue,
  depth: number,
  statistics: JsonStructureStatistics,
): void {
  updateMaximumDepth(
    statistics,
    depth,
  );

  if (value === null) {
    statistics.nullCount += 1;
    statistics.totalValues += 1;

    return;
  }

  if (Array.isArray(value)) {
    statistics.arrayCount += 1;
    statistics.totalValues += 1;

    for (const item of value) {
      analyseJsonValue(
        item,
        depth + 1,
        statistics,
      );
    }

    return;
  }

  if (isJsonObject(value)) {
    statistics.objectCount += 1;
    statistics.totalValues += 1;

    const entries =
      Object.entries(value);

    statistics.totalKeys +=
      entries.length;

    for (const [, nestedValue] of entries) {
      analyseJsonValue(
        nestedValue,
        depth + 1,
        statistics,
      );
    }

    return;
  }

  switch (typeof value) {
    case "string":
      statistics.stringCount += 1;
      statistics.totalValues += 1;
      break;

    case "number":
      statistics.numberCount += 1;
      statistics.totalValues += 1;
      break;

    case "boolean":
      statistics.booleanCount += 1;
      statistics.totalValues += 1;
      break;

    default:
      break;
  }
}

function calculateCharacterDifference(
  inputCharacterCount: number,
  outputCharacterCount: number,
): number {
  return (
    outputCharacterCount -
    inputCharacterCount
  );
}

function calculateCompressionPercentage(
  inputCharacterCount: number,
  minifiedCharacterCount: number,
): number {
  if (inputCharacterCount <= 0) {
    return 0;
  }

  const removedCharacterCount =
    Math.max(
      0,
      inputCharacterCount -
        minifiedCharacterCount,
    );

  return Number(
    (
      (removedCharacterCount /
        inputCharacterCount) *
      100
    ).toFixed(2),
  );
}

export function analyseJsonStructure(
  value: JsonValue,
): JsonStructureStatistics {
  const statistics =
    createEmptyStructureStatistics();

  analyseJsonValue(
    value,
    0,
    statistics,
  );

  return statistics;
}

export function createJsonStatistics({
  originalInput,
  formattedText,
  minifiedText,
  parsedValue,
}: {
  originalInput: string;
  formattedText: string;
  minifiedText: string;
  parsedValue: JsonValue;
}): JsonStatisticsResult {
  const structureStatistics =
    analyseJsonStructure(
      parsedValue,
    );

  const inputCharacterCount =
    countUnicodeCharacters(
      originalInput,
    );

  const formattedCharacterCount =
    countUnicodeCharacters(
      formattedText,
    );

  const minifiedCharacterCount =
    countUnicodeCharacters(
      minifiedText,
    );

  return {
    rootType:
      getJsonRootType(
        parsedValue,
      ),

    totalKeys:
      structureStatistics.totalKeys,

    totalValues:
      structureStatistics.totalValues,

    objectCount:
      structureStatistics.objectCount,

    arrayCount:
      structureStatistics.arrayCount,

    stringCount:
      structureStatistics.stringCount,

    numberCount:
      structureStatistics.numberCount,

    booleanCount:
      structureStatistics.booleanCount,

    nullCount:
      structureStatistics.nullCount,

    maximumDepth:
      structureStatistics.maximumDepth,

    inputCharacterCount,

    formattedCharacterCount,

    minifiedCharacterCount,

    inputLineCount:
      countLines(
        originalInput,
      ),

    formattedLineCount:
      countLines(
        formattedText,
      ),

    minifiedLineCount:
      countLines(
        minifiedText,
      ),

    characterDifference:
      calculateCharacterDifference(
        inputCharacterCount,
        formattedCharacterCount,
      ),

    compressionPercentage:
      calculateCompressionPercentage(
        inputCharacterCount,
        minifiedCharacterCount,
      ),
  };
}

export function createEmptyJsonStatistics(): JsonStatisticsResult {
  return {
    rootType: "object",

    totalKeys: 0,
    totalValues: 0,

    objectCount: 0,
    arrayCount: 0,

    stringCount: 0,
    numberCount: 0,
    booleanCount: 0,
    nullCount: 0,

    maximumDepth: 0,

    inputCharacterCount: 0,
    formattedCharacterCount: 0,
    minifiedCharacterCount: 0,

    inputLineCount: 0,
    formattedLineCount: 0,
    minifiedLineCount: 0,

    characterDifference: 0,
    compressionPercentage: 0,
  };
}