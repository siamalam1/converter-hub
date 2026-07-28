import type {
  PasswordCharacterSets,
  PasswordGeneratorOptions,
  PasswordOptionToggle,
  PasswordStrengthLevel,
} from "@/lib/text/password-types";

export const PASSWORD_MIN_LENGTH = 4;
export const PASSWORD_MAX_LENGTH = 128;
export const PASSWORD_DEFAULT_LENGTH = 16;

export const PASSWORD_MIN_COUNT = 1;
export const PASSWORD_MAX_COUNT = 20;
export const PASSWORD_DEFAULT_COUNT = 1;

export const UPPERCASE_CHARACTERS =
  "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

export const LOWERCASE_CHARACTERS =
  "abcdefghijklmnopqrstuvwxyz";

export const NUMBER_CHARACTERS =
  "0123456789";

export const SYMBOL_CHARACTERS =
  "!@#$%^&*()-_=+[]{};:,.?/";

export const AMBIGUOUS_CHARACTERS =
  "Il1O0o|`'\"";

export const PASSWORD_CHARACTER_SETS: PasswordCharacterSets = {
  uppercase: UPPERCASE_CHARACTERS,
  lowercase: LOWERCASE_CHARACTERS,
  numbers: NUMBER_CHARACTERS,
  symbols: SYMBOL_CHARACTERS,
};

export const DEFAULT_PASSWORD_OPTIONS: PasswordGeneratorOptions = {
  length: PASSWORD_DEFAULT_LENGTH,
  includeUppercase: true,
  includeLowercase: true,
  includeNumbers: true,
  includeSymbols: true,
  excludeAmbiguous: false,
  allowDuplicateCharacters: true,
};

export const PASSWORD_OPTION_TOGGLES: PasswordOptionToggle[] = [
  {
    key: "includeUppercase",
    label: "Uppercase letters",
    description:
      "Include capital letters such as A, B, C, and Z.",
  },
  {
    key: "includeLowercase",
    label: "Lowercase letters",
    description:
      "Include lowercase letters such as a, b, c, and z.",
  },
  {
    key: "includeNumbers",
    label: "Numbers",
    description:
      "Include numeric digits from 0 through 9.",
  },
  {
    key: "includeSymbols",
    label: "Symbols",
    description:
      "Include special characters such as !, @, #, and %.",
  },
  {
    key: "excludeAmbiguous",
    label: "Exclude ambiguous characters",
    description:
      "Remove characters that can look similar, such as I, l, 1, O, and 0.",
  },
  {
    key: "allowDuplicateCharacters",
    label: "Allow repeated characters",
    description:
      "Permit the same character to appear more than once.",
  },
];

export const PASSWORD_STRENGTH_LABELS: Record<
  PasswordStrengthLevel,
  string
> = {
  "very-weak": "Very weak",
  weak: "Weak",
  fair: "Fair",
  strong: "Strong",
  "very-strong": "Very strong",
};

export const PASSWORD_STRENGTH_SCORE_RANGES = {
  veryWeakMaximum: 19,
  weakMaximum: 39,
  fairMaximum: 59,
  strongMaximum: 79,
} as const;

export const PASSWORD_ENTROPY_THRESHOLDS = {
  veryWeakMaximum: 27,
  weakMaximum: 35,
  fairMaximum: 59,
  strongMaximum: 79,
} as const;

export const PASSWORD_GENERATION_LIMITS = {
  minimumLength: PASSWORD_MIN_LENGTH,
  maximumLength: PASSWORD_MAX_LENGTH,
  defaultLength: PASSWORD_DEFAULT_LENGTH,
  minimumCount: PASSWORD_MIN_COUNT,
  maximumCount: PASSWORD_MAX_COUNT,
  defaultCount: PASSWORD_DEFAULT_COUNT,
} as const;