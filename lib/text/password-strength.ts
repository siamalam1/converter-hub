import {
  LOWERCASE_CHARACTERS,
  NUMBER_CHARACTERS,
  PASSWORD_ENTROPY_THRESHOLDS,
  PASSWORD_STRENGTH_LABELS,
  SYMBOL_CHARACTERS,
  UPPERCASE_CHARACTERS,
} from "@/lib/text/password-constants";

import type {
  PasswordGeneratorOptions,
  PasswordStrengthBreakdown,
  PasswordStrengthLevel,
  PasswordStrengthResult,
} from "@/lib/text/password-types";

const MAX_SCORE = 100;

const COMMON_SEQUENCES = [
  "abcdefghijklmnopqrstuvwxyz",
  "zyxwvutsrqponmlkjihgfedcba",
  "0123456789",
  "9876543210",
  "qwertyuiop",
  "poiuytrewq",
  "asdfghjkl",
  "lkjhgfdsa",
  "zxcvbnm",
  "mnbvcxz",
] as const;

type DetectedCharacterTypes = {
  hasUppercase: boolean;
  hasLowercase: boolean;
  hasNumbers: boolean;
  hasSymbols: boolean;
  typeCount: number;
};

function clampScore(
  value: number,
  minimum = 0,
  maximum = MAX_SCORE,
): number {
  return Math.min(
    maximum,
    Math.max(minimum, value),
  );
}

function roundNumber(
  value: number,
  decimalPlaces = 2,
): number {
  const multiplier =
    10 ** decimalPlaces;

  return (
    Math.round(
      value * multiplier,
    ) / multiplier
  );
}

function detectCharacterTypes(
  password: string,
): DetectedCharacterTypes {
  const hasUppercase =
    /[A-Z]/.test(password);

  const hasLowercase =
    /[a-z]/.test(password);

  const hasNumbers =
    /\d/.test(password);

  const hasSymbols =
    /[^A-Za-z0-9]/.test(password);

  const typeCount = [
    hasUppercase,
    hasLowercase,
    hasNumbers,
    hasSymbols,
  ].filter(Boolean).length;

  return {
    hasUppercase,
    hasLowercase,
    hasNumbers,
    hasSymbols,
    typeCount,
  };
}

function getConfiguredCharacterPoolSize(
  options: PasswordGeneratorOptions,
): number {
  let poolSize = 0;

  if (options.includeUppercase) {
    poolSize +=
      UPPERCASE_CHARACTERS.length;
  }

  if (options.includeLowercase) {
    poolSize +=
      LOWERCASE_CHARACTERS.length;
  }

  if (options.includeNumbers) {
    poolSize +=
      NUMBER_CHARACTERS.length;
  }

  if (options.includeSymbols) {
    poolSize +=
      SYMBOL_CHARACTERS.length;
  }

  return poolSize;
}

function getDetectedCharacterPoolSize(
  characterTypes: DetectedCharacterTypes,
): number {
  let poolSize = 0;

  if (characterTypes.hasUppercase) {
    poolSize +=
      UPPERCASE_CHARACTERS.length;
  }

  if (characterTypes.hasLowercase) {
    poolSize +=
      LOWERCASE_CHARACTERS.length;
  }

  if (characterTypes.hasNumbers) {
    poolSize +=
      NUMBER_CHARACTERS.length;
  }

  if (characterTypes.hasSymbols) {
    poolSize +=
      SYMBOL_CHARACTERS.length;
  }

  return poolSize;
}

function calculateCharacterPoolSize(
  password: string,
  options?: PasswordGeneratorOptions,
): number {
  const detectedTypes =
    detectCharacterTypes(password);

  const detectedPoolSize =
    getDetectedCharacterPoolSize(
      detectedTypes,
    );

  if (!options) {
    return detectedPoolSize;
  }

  const configuredPoolSize =
    getConfiguredCharacterPoolSize(
      options,
    );

  /*
   * Use the detected pool when possible so the score reflects the
   * actual generated password rather than only the selected settings.
   */
  return detectedPoolSize > 0
    ? detectedPoolSize
    : configuredPoolSize;
}

export function calculatePasswordEntropy(
  passwordLength: number,
  characterPoolSize: number,
): number {
  if (
    !Number.isFinite(passwordLength) ||
    passwordLength <= 0 ||
    !Number.isFinite(characterPoolSize) ||
    characterPoolSize <= 1
  ) {
    return 0;
  }

  return roundNumber(
    passwordLength *
      Math.log2(characterPoolSize),
  );
}

function calculateEstimatedCombinations(
  entropyBits: number,
): number {
  if (
    !Number.isFinite(entropyBits) ||
    entropyBits <= 0
  ) {
    return 1;
  }

  /*
   * 2 ** entropy can exceed JavaScript's finite numeric range for
   * very long passwords. Cap it rather than returning Infinity.
   */
  if (
    entropyBits >
    Math.log2(Number.MAX_VALUE)
  ) {
    return Number.MAX_VALUE;
  }

  return 2 ** entropyBits;
}

function calculateLengthScore(
  passwordLength: number,
): number {
  if (passwordLength < 6) {
    return 4;
  }

  if (passwordLength < 8) {
    return 8;
  }

  if (passwordLength < 10) {
    return 13;
  }

  if (passwordLength < 12) {
    return 18;
  }

  if (passwordLength < 16) {
    return 24;
  }

  if (passwordLength < 20) {
    return 30;
  }

  if (passwordLength < 24) {
    return 34;
  }

  return 38;
}

function calculateVarietyScore(
  characterTypes: DetectedCharacterTypes,
): number {
  switch (characterTypes.typeCount) {
    case 4:
      return 24;

    case 3:
      return 18;

    case 2:
      return 11;

    case 1:
      return 4;

    default:
      return 0;
  }
}

function calculateComplexityScore(
  entropyBits: number,
): number {
  if (
    entropyBits <=
    PASSWORD_ENTROPY_THRESHOLDS
      .veryWeakMaximum
  ) {
    return 3;
  }

  if (
    entropyBits <=
    PASSWORD_ENTROPY_THRESHOLDS
      .weakMaximum
  ) {
    return 8;
  }

  if (
    entropyBits <=
    PASSWORD_ENTROPY_THRESHOLDS
      .fairMaximum
  ) {
    return 16;
  }

  if (
    entropyBits <=
    PASSWORD_ENTROPY_THRESHOLDS
      .strongMaximum
  ) {
    return 25;
  }

  return 34;
}

function calculateRepetitionPenalty(
  password: string,
): number {
  if (password.length < 2) {
    return 0;
  }

  const characterCounts =
    new Map<string, number>();

  for (const character of password) {
    characterCounts.set(
      character,
      (characterCounts.get(character) ??
        0) + 1,
    );
  }

  let duplicateOccurrences = 0;
  let highestOccurrence = 0;

  for (const count of characterCounts.values()) {
    if (count > 1) {
      duplicateOccurrences +=
        count - 1;
    }

    highestOccurrence = Math.max(
      highestOccurrence,
      count,
    );
  }

  const duplicateRatio =
    duplicateOccurrences /
    password.length;

  let penalty = Math.round(
    duplicateRatio * 20,
  );

  if (highestOccurrence >= 4) {
    penalty += 5;
  } else if (highestOccurrence === 3) {
    penalty += 3;
  }

  return clampScore(
    penalty,
    0,
    20,
  );
}

function containsRepeatedRun(
  password: string,
): boolean {
  return /(.)\1{2,}/i.test(password);
}

function containsCommonSequence(
  password: string,
): boolean {
  const normalizedPassword =
    password.toLowerCase();

  for (const sequence of COMMON_SEQUENCES) {
    for (
      let index = 0;
      index <= sequence.length - 3;
      index += 1
    ) {
      const sequencePart =
        sequence.slice(
          index,
          index + 3,
        );

      if (
        normalizedPassword.includes(
          sequencePart,
        )
      ) {
        return true;
      }
    }
  }

  return false;
}

function containsIncrementingCharacterCodes(
  password: string,
): boolean {
  if (password.length < 3) {
    return false;
  }

  const normalizedPassword =
    password.toLowerCase();

  for (
    let index = 0;
    index <=
    normalizedPassword.length - 3;
    index += 1
  ) {
    const first =
      normalizedPassword.charCodeAt(
        index,
      );

    const second =
      normalizedPassword.charCodeAt(
        index + 1,
      );

    const third =
      normalizedPassword.charCodeAt(
        index + 2,
      );

    const isAscending =
      second === first + 1 &&
      third === second + 1;

    const isDescending =
      second === first - 1 &&
      third === second - 1;

    if (isAscending || isDescending) {
      return true;
    }
  }

  return false;
}

function calculateSequencePenalty(
  password: string,
): number {
  let penalty = 0;

  if (containsRepeatedRun(password)) {
    penalty += 8;
  }

  if (containsCommonSequence(password)) {
    penalty += 8;
  }

  if (
    containsIncrementingCharacterCodes(
      password,
    )
  ) {
    penalty += 5;
  }

  return clampScore(
    penalty,
    0,
    18,
  );
}

function getStrengthLevel(
  score: number,
  entropyBits: number,
): PasswordStrengthLevel {
  /*
   * Both the heuristic score and entropy influence the final level.
   * This prevents a short but visually varied password from being
   * classified too generously.
   */
  if (
    score < 20 ||
    entropyBits <=
      PASSWORD_ENTROPY_THRESHOLDS
        .veryWeakMaximum
  ) {
    return "very-weak";
  }

  if (
    score < 40 ||
    entropyBits <=
      PASSWORD_ENTROPY_THRESHOLDS
        .weakMaximum
  ) {
    return "weak";
  }

  if (
    score < 60 ||
    entropyBits <=
      PASSWORD_ENTROPY_THRESHOLDS
        .fairMaximum
  ) {
    return "fair";
  }

  if (
    score < 80 ||
    entropyBits <=
      PASSWORD_ENTROPY_THRESHOLDS
        .strongMaximum
  ) {
    return "strong";
  }

  return "very-strong";
}

function createStrengthFeedback(
  password: string,
  characterTypes: DetectedCharacterTypes,
  repetitionPenalty: number,
  sequencePenalty: number,
  entropyBits: number,
): string[] {
  const feedback: string[] = [];

  if (password.length < 12) {
    feedback.push(
      "Use at least 12 characters for better resistance to guessing.",
    );
  } else if (password.length < 16) {
    feedback.push(
      "Increasing the length to 16 or more characters would improve strength.",
    );
  }

  if (!characterTypes.hasUppercase) {
    feedback.push(
      "Add uppercase letters.",
    );
  }

  if (!characterTypes.hasLowercase) {
    feedback.push(
      "Add lowercase letters.",
    );
  }

  if (!characterTypes.hasNumbers) {
    feedback.push("Add numbers.");
  }

  if (!characterTypes.hasSymbols) {
    feedback.push(
      "Add special symbols.",
    );
  }

  if (repetitionPenalty >= 5) {
    feedback.push(
      "Reduce repeated characters.",
    );
  }

  if (sequencePenalty > 0) {
    feedback.push(
      "Avoid predictable sequences and repeated runs.",
    );
  }

  if (
    entropyBits >= 80 &&
    password.length >= 16 &&
    characterTypes.typeCount >= 3 &&
    repetitionPenalty < 5 &&
    sequencePenalty === 0
  ) {
    feedback.push(
      "This password has a strong combination of length and character variety.",
    );
  }

  return feedback;
}

function calculateStrengthBreakdown(
  password: string,
  entropyBits: number,
): PasswordStrengthBreakdown {
  const characterTypes =
    detectCharacterTypes(password);

  return {
    lengthScore:
      calculateLengthScore(
        password.length,
      ),

    varietyScore:
      calculateVarietyScore(
        characterTypes,
      ),

    complexityScore:
      calculateComplexityScore(
        entropyBits,
      ),

    repetitionPenalty:
      calculateRepetitionPenalty(
        password,
      ),

    sequencePenalty:
      calculateSequencePenalty(
        password,
      ),
  };
}

export function evaluatePasswordStrength(
  password: string,
  options?: PasswordGeneratorOptions,
): PasswordStrengthResult {
  const normalizedPassword =
    password ?? "";

  const characterTypes =
    detectCharacterTypes(
      normalizedPassword,
    );

  const characterPoolSize =
    calculateCharacterPoolSize(
      normalizedPassword,
      options,
    );

  const entropyBits =
    calculatePasswordEntropy(
      normalizedPassword.length,
      characterPoolSize,
    );

  const breakdown =
    calculateStrengthBreakdown(
      normalizedPassword,
      entropyBits,
    );

  const score = clampScore(
    Math.round(
      breakdown.lengthScore +
        breakdown.varietyScore +
        breakdown.complexityScore -
        breakdown.repetitionPenalty -
        breakdown.sequencePenalty,
    ),
  );

  const level = getStrengthLevel(
    score,
    entropyBits,
  );

  return {
    score,
    level,
    label:
      PASSWORD_STRENGTH_LABELS[level],

    entropyBits,

    estimatedCombinations:
      calculateEstimatedCombinations(
        entropyBits,
      ),

    characterPoolSize,

    feedback:
      createStrengthFeedback(
        normalizedPassword,
        characterTypes,
        breakdown.repetitionPenalty,
        breakdown.sequencePenalty,
        entropyBits,
      ),

    breakdown,
  };
}

export function getEmptyPasswordStrength(): PasswordStrengthResult {
  const level: PasswordStrengthLevel =
    "very-weak";

  return {
    score: 0,
    level,
    label:
      PASSWORD_STRENGTH_LABELS[level],
    entropyBits: 0,
    estimatedCombinations: 1,
    characterPoolSize: 0,
    feedback: [
      "Generate a password to view its strength analysis.",
    ],
    breakdown: {
      lengthScore: 0,
      varietyScore: 0,
      complexityScore: 0,
      repetitionPenalty: 0,
      sequencePenalty: 0,
    },
  };
}