export type PasswordCharacterType =
  | "uppercase"
  | "lowercase"
  | "numbers"
  | "symbols";

export type PasswordStrengthLevel =
  | "very-weak"
  | "weak"
  | "fair"
  | "strong"
  | "very-strong";

export type PasswordGeneratorStatus =
  | "idle"
  | "generating"
  | "success"
  | "error";

export type PasswordGeneratorOptions = {
  length: number;
  includeUppercase: boolean;
  includeLowercase: boolean;
  includeNumbers: boolean;
  includeSymbols: boolean;
  excludeAmbiguous: boolean;
  allowDuplicateCharacters: boolean;
};

export type PasswordCharacterSets = {
  uppercase: string;
  lowercase: string;
  numbers: string;
  symbols: string;
};

export type PasswordCharacterPool = {
  pool: string;
  requiredSets: string[];
  enabledTypes: PasswordCharacterType[];
};

export type PasswordGenerationRequest = {
  options: PasswordGeneratorOptions;
  count?: number;
};

export type GeneratedPassword = {
  id: string;
  value: string;
  createdAt: string;
};

export type PasswordStrengthBreakdown = {
  lengthScore: number;
  varietyScore: number;
  complexityScore: number;
  repetitionPenalty: number;
  sequencePenalty: number;
};

export type PasswordStrengthResult = {
  score: number;
  level: PasswordStrengthLevel;
  label: string;
  entropyBits: number;
  estimatedCombinations: number;
  characterPoolSize: number;
  feedback: string[];
  breakdown: PasswordStrengthBreakdown;
};

export type PasswordGenerationResult = {
  passwords: GeneratedPassword[];
  strength: PasswordStrengthResult;
  options: PasswordGeneratorOptions;
};

export type PasswordValidationErrorCode =
  | "INVALID_LENGTH"
  | "NO_CHARACTER_SET"
  | "INSUFFICIENT_UNIQUE_CHARACTERS"
  | "INVALID_COUNT"
  | "GENERATION_FAILED";

export type PasswordValidationError = {
  code: PasswordValidationErrorCode;
  message: string;
  details?: string;
};

export type PasswordGeneratorState = {
  status: PasswordGeneratorStatus;
  passwords: GeneratedPassword[];
  strength: PasswordStrengthResult | null;
  error: PasswordValidationError | null;
};

export type PasswordOptionToggle = {
  key: keyof Pick<
    PasswordGeneratorOptions,
    | "includeUppercase"
    | "includeLowercase"
    | "includeNumbers"
    | "includeSymbols"
    | "excludeAmbiguous"
    | "allowDuplicateCharacters"
  >;
  label: string;
  description: string;
};