import {
  parseJsonInput,
} from "@/lib/json/json-parser";

import type {
  JsonParserResult,
} from "@/lib/json/json-formatter-types";

export type JsonRepairActionCode =
  | "REMOVE_BOM"
  | "NORMALIZE_SMART_QUOTES"
  | "REMOVE_LINE_COMMENT"
  | "REMOVE_BLOCK_COMMENT"
  | "QUOTE_UNQUOTED_KEY"
  | "REMOVE_TRAILING_COMMA"
  | "INSERT_MISSING_COMMA";

export type JsonRepairAction = {
  code: JsonRepairActionCode;
  label: string;
  description: string;
  count: number;
};

export type JsonRepairResult = {
  originalText: string;
  repairedText: string;
  changed: boolean;
  actions: JsonRepairAction[];
  parserResult: JsonParserResult;
  isValidAfterRepair: boolean;
  warning: string | null;
};

type RepairCounter = Record<
  JsonRepairActionCode,
  number
>;

type StringMaskResult = {
  maskedText: string;
};

const INITIAL_REPAIR_COUNTER: RepairCounter = {
  REMOVE_BOM: 0,
  NORMALIZE_SMART_QUOTES: 0,
  REMOVE_LINE_COMMENT: 0,
  REMOVE_BLOCK_COMMENT: 0,
  QUOTE_UNQUOTED_KEY: 0,
  REMOVE_TRAILING_COMMA: 0,
  INSERT_MISSING_COMMA: 0,
};

function createRepairCounter(): RepairCounter {
  return {
    ...INITIAL_REPAIR_COUNTER,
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

function removeByteOrderMark(
  value: string,
  counter: RepairCounter,
): string {
  if (!value.startsWith("\uFEFF")) {
    return value;
  }

  counter.REMOVE_BOM += 1;

  return value.replace(
    /^\uFEFF/u,
    "",
  );
}

function normalizeSmartQuotes(
  value: string,
  counter: RepairCounter,
): string {
  let replacementCount = 0;

  const normalizedValue =
    value.replace(
      /[\u201C\u201D\u201E\u201F]/gu,
      () => {
        replacementCount += 1;

        return '"';
      },
    );

  counter.NORMALIZE_SMART_QUOTES +=
    replacementCount;

  return normalizedValue;
}

function removeComments(
  value: string,
  counter: RepairCounter,
): string {
  let result = "";
  let index = 0;
  let isInsideString = false;
  let isEscaped = false;

  while (index < value.length) {
    const currentCharacter =
      value[index] ?? "";

    const nextCharacter =
      value[index + 1] ?? "";

    if (isInsideString) {
      result += currentCharacter;

      if (isEscaped) {
        isEscaped = false;
      } else if (
        currentCharacter === "\\"
      ) {
        isEscaped = true;
      } else if (
        currentCharacter === '"'
      ) {
        isInsideString = false;
      }

      index += 1;

      continue;
    }

    if (currentCharacter === '"') {
      isInsideString = true;
      result += currentCharacter;
      index += 1;

      continue;
    }

    if (
      currentCharacter === "/" &&
      nextCharacter === "/"
    ) {
      counter.REMOVE_LINE_COMMENT += 1;

      index += 2;

      while (
        index < value.length &&
        value[index] !== "\n"
      ) {
        index += 1;
      }

      if (value[index] === "\n") {
        result += "\n";
        index += 1;
      }

      continue;
    }

    if (
      currentCharacter === "/" &&
      nextCharacter === "*"
    ) {
      counter.REMOVE_BLOCK_COMMENT += 1;

      index += 2;

      while (index < value.length) {
        const blockCurrent =
          value[index] ?? "";

        const blockNext =
          value[index + 1] ?? "";

        if (
          blockCurrent === "*" &&
          blockNext === "/"
        ) {
          index += 2;
          break;
        }

        if (blockCurrent === "\n") {
          result += "\n";
        }

        index += 1;
      }

      continue;
    }

    result += currentCharacter;
    index += 1;
  }

  return result;
}

function createStringMask(
  value: string,
): StringMaskResult {
  const characters =
    Array.from(value);

  const maskedCharacters =
    [...characters];

  let isInsideString = false;
  let isEscaped = false;

  for (
    let index = 0;
    index < characters.length;
    index += 1
  ) {
    const character =
      characters[index] ?? "";

    if (isInsideString) {
      if (isEscaped) {
        maskedCharacters[index] = " ";
        isEscaped = false;

        continue;
      }

      if (character === "\\") {
        maskedCharacters[index] = " ";
        isEscaped = true;

        continue;
      }

      if (character === '"') {
        isInsideString = false;

        continue;
      }

      maskedCharacters[index] = " ";

      continue;
    }

    if (character === '"') {
      isInsideString = true;
    }
  }

  return {
    maskedText:
      maskedCharacters.join(""),
  };
}

function applyReplacementsFromEnd({
  value,
  replacements,
}: {
  value: string;
  replacements: Array<{
    start: number;
    end: number;
    replacement: string;
  }>;
}): string {
  const sortedReplacements =
    [...replacements].sort(
      (
        firstReplacement,
        secondReplacement,
      ) =>
        secondReplacement.start -
        firstReplacement.start,
    );

  let result = value;

  for (
    const replacement of
    sortedReplacements
  ) {
    result =
      `${result.slice(
        0,
        replacement.start,
      )}${replacement.replacement}${result.slice(
        replacement.end,
      )}`;
  }

  return result;
}

function quoteUnquotedObjectKeys(
  value: string,
  counter: RepairCounter,
): string {
  const {
    maskedText,
  } = createStringMask(value);

  const pattern =
    /([{,]\s*)([A-Za-z_$][A-Za-z0-9_$-]*)(\s*:)/gu;

  const replacements: Array<{
    start: number;
    end: number;
    replacement: string;
  }> = [];

  let match =
    pattern.exec(maskedText);

  while (match) {
    const prefix =
      match[1] ?? "";

    const key =
      match[2] ?? "";

    const suffix =
      match[3] ?? "";

    const keyStart =
      match.index +
      prefix.length;

    replacements.push({
      start:
        keyStart,

      end:
        keyStart +
        key.length,

      replacement:
        JSON.stringify(key),
    });

    counter.QUOTE_UNQUOTED_KEY += 1;

    pattern.lastIndex =
      match.index +
      prefix.length +
      key.length +
      suffix.length;

    match =
      pattern.exec(maskedText);
  }

  return applyReplacementsFromEnd({
    value,
    replacements,
  });
}

function removeTrailingCommas(
  value: string,
  counter: RepairCounter,
): string {
  const {
    maskedText,
  } = createStringMask(value);

  const pattern =
    /,(\s*[}\]])/gu;

  const replacements: Array<{
    start: number;
    end: number;
    replacement: string;
  }> = [];

  let match =
    pattern.exec(maskedText);

  while (match) {
    replacements.push({
      start:
        match.index,

      end:
        match.index + 1,

      replacement:
        "",
    });

    counter.REMOVE_TRAILING_COMMA += 1;

    match =
      pattern.exec(maskedText);
  }

  return applyReplacementsFromEnd({
    value,
    replacements,
  });
}

function isWhitespace(
  character: string,
): boolean {
  return /\s/u.test(character);
}

function findPreviousMeaningfulCharacter(
  value: string,
  startIndex: number,
): {
  index: number;
  character: string;
} | null {
  for (
    let index = startIndex;
    index >= 0;
    index -= 1
  ) {
    const character =
      value[index] ?? "";

    if (!isWhitespace(character)) {
      return {
        index,
        character,
      };
    }
  }

  return null;
}

function findNextMeaningfulCharacter(
  value: string,
  startIndex: number,
): {
  index: number;
  character: string;
} | null {
  for (
    let index = startIndex;
    index < value.length;
    index += 1
  ) {
    const character =
      value[index] ?? "";

    if (!isWhitespace(character)) {
      return {
        index,
        character,
      };
    }
  }

  return null;
}

function isPotentialCompletedValueCharacter(
  character: string,
): boolean {
  return (
    character === "}" ||
    character === "]" ||
    character === '"' ||
    character === "e" ||
    character === "E" ||
    character === "l" ||
    character === "e" ||
    character === "0" ||
    character === "1" ||
    character === "2" ||
    character === "3" ||
    character === "4" ||
    character === "5" ||
    character === "6" ||
    character === "7" ||
    character === "8" ||
    character === "9"
  );
}

function findClosingQuote(
  value: string,
  openingQuoteIndex: number,
): number | null {
  let isEscaped = false;

  for (
    let index =
      openingQuoteIndex + 1;
    index < value.length;
    index += 1
  ) {
    const character =
      value[index] ?? "";

    if (isEscaped) {
      isEscaped = false;
      continue;
    }

    if (character === "\\") {
      isEscaped = true;
      continue;
    }

    if (character === '"') {
      return index;
    }
  }

  return null;
}

function isPropertyKeyAtPosition(
  value: string,
  openingQuoteIndex: number,
): boolean {
  const closingQuoteIndex =
    findClosingQuote(
      value,
      openingQuoteIndex,
    );

  if (
    closingQuoteIndex === null
  ) {
    return false;
  }

  const nextMeaningfulCharacter =
    findNextMeaningfulCharacter(
      value,
      closingQuoteIndex + 1,
    );

  return (
    nextMeaningfulCharacter?.character ===
    ":"
  );
}

function insertMissingPropertyCommas(
  value: string,
  counter: RepairCounter,
): string {
  const replacements: Array<{
    start: number;
    end: number;
    replacement: string;
  }> = [];

  let isInsideString = false;
  let isEscaped = false;

  for (
    let index = 0;
    index < value.length;
    index += 1
  ) {
    const character =
      value[index] ?? "";

    if (isInsideString) {
      if (isEscaped) {
        isEscaped = false;

        continue;
      }

      if (character === "\\") {
        isEscaped = true;

        continue;
      }

      if (character === '"') {
        isInsideString = false;
      }

      continue;
    }

    if (character !== '"') {
      continue;
    }

    if (
      !isPropertyKeyAtPosition(
        value,
        index,
      )
    ) {
      isInsideString = true;

      continue;
    }

    const previousMeaningfulCharacter =
      findPreviousMeaningfulCharacter(
        value,
        index - 1,
      );

    if (!previousMeaningfulCharacter) {
      continue;
    }

    const {
      character:
        previousCharacter,
      index:
        previousCharacterIndex,
    } =
      previousMeaningfulCharacter;

    if (
      previousCharacter === "{" ||
      previousCharacter === ","
    ) {
      continue;
    }

    if (
      !isPotentialCompletedValueCharacter(
        previousCharacter,
      )
    ) {
      continue;
    }

    replacements.push({
      start:
        previousCharacterIndex + 1,

      end:
        previousCharacterIndex + 1,

      replacement:
        ",",
    });

    counter.INSERT_MISSING_COMMA += 1;
  }

  return applyReplacementsFromEnd({
    value,
    replacements,
  });
}

function createRepairActions(
  counter: RepairCounter,
): JsonRepairAction[] {
  const definitions: Record<
    JsonRepairActionCode,
    {
      label: string;
      description: string;
    }
  > = {
    REMOVE_BOM: {
      label:
        "Removed byte-order mark",

      description:
        "Removed an invisible UTF-8 BOM character from the beginning of the input.",
    },

    NORMALIZE_SMART_QUOTES: {
      label:
        "Normalised smart quotes",

      description:
        "Converted typographic quotation marks into standard JSON double quotes.",
    },

    REMOVE_LINE_COMMENT: {
      label:
        "Removed line comments",

      description:
        "Removed JavaScript-style // comments outside JSON strings.",
    },

    REMOVE_BLOCK_COMMENT: {
      label:
        "Removed block comments",

      description:
        "Removed JavaScript-style block comments outside JSON strings.",
    },

    QUOTE_UNQUOTED_KEY: {
      label:
        "Quoted object keys",

      description:
        "Added double quotes around object property names that were written without quotes.",
    },

    REMOVE_TRAILING_COMMA: {
      label:
        "Removed trailing commas",

      description:
        "Removed commas immediately before closing object braces or array brackets.",
    },

    INSERT_MISSING_COMMA: {
      label:
        "Inserted missing commas",

      description:
        "Inserted commas between a completed value and the following object property.",
    },
  };

  return (
    Object.keys(counter) as
      JsonRepairActionCode[]
  )
    .filter(
      (code) =>
        counter[code] > 0,
    )
    .map(
      (code) => ({
        code,
        count:
          counter[code],
        ...definitions[code],
      }),
    );
}

export function repairJsonInput(
  input: string,
): JsonRepairResult {
  const counter =
    createRepairCounter();

  const originalText =
    normalizeLineEndings(
      input,
    );

  let repairedText =
    removeByteOrderMark(
      originalText,
      counter,
    );

  repairedText =
    normalizeSmartQuotes(
      repairedText,
      counter,
    );

  repairedText =
    removeComments(
      repairedText,
      counter,
    );

  repairedText =
    quoteUnquotedObjectKeys(
      repairedText,
      counter,
    );

  repairedText =
    removeTrailingCommas(
      repairedText,
      counter,
    );

  repairedText =
    insertMissingPropertyCommas(
      repairedText,
      counter,
    );

  /*
   * Missing comma insertion-এর পরে আবার
   * trailing comma তৈরি হয়েছে কি না check করা হয়।
   */
  repairedText =
    removeTrailingCommas(
      repairedText,
      counter,
    );

  const parserResult =
    parseJsonInput(
      repairedText,
    );

  const actions =
    createRepairActions(
      counter,
    );

  const changed =
    repairedText !==
    originalText;

  return {
    originalText,
    repairedText,
    changed,
    actions,
    parserResult,

    isValidAfterRepair:
      parserResult.success,

    warning:
      parserResult.success
        ? null
        : "Common repairs were applied, but the JSON still contains an error that requires manual correction.",
  };
}

export function canAttemptJsonRepair(
  input: string,
): boolean {
  return (
    input.trim().length > 0 &&
    !parseJsonInput(input).success
  );
}