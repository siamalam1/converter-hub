import {
  AMBIGUOUS_CHARACTERS,
  PASSWORD_CHARACTER_SETS,
  PASSWORD_MAX_COUNT,
  PASSWORD_MAX_LENGTH,
  PASSWORD_MIN_COUNT,
  PASSWORD_MIN_LENGTH,
} from "@/lib/text/password-constants";

import type {
  GeneratedPassword,
  PasswordCharacterPool,
  PasswordCharacterType,
  PasswordGenerationRequest,
  PasswordGeneratorOptions,
  PasswordValidationError,
  PasswordValidationErrorCode,
} from "@/lib/text/password-types";

const MAX_UINT32_PLUS_ONE = 4_294_967_296;

export class PasswordGeneratorError extends Error {
  readonly code: PasswordValidationErrorCode;
  readonly details?: string;

  constructor(error: PasswordValidationError) {
    super(error.message);

    this.name = "PasswordGeneratorError";
    this.code = error.code;
    this.details = error.details;
  }
}

function createGeneratorError(
  code: PasswordValidationErrorCode,
  message: string,
  details?: string,
): PasswordGeneratorError {
  return new PasswordGeneratorError({
    code,
    message,
    details,
  });
}

function getSecureCrypto(): Crypto {
  const cryptoObject = globalThis.crypto;

  if (
    !cryptoObject ||
    typeof cryptoObject.getRandomValues !== "function"
  ) {
    throw createGeneratorError(
      "GENERATION_FAILED",
      "Secure password generation is unavailable.",
      "This browser does not provide the Web Crypto API.",
    );
  }

  return cryptoObject;
}

function removeAmbiguousCharacters(
  characterSet: string,
): string {
  const ambiguousCharacters = new Set(
    AMBIGUOUS_CHARACTERS,
  );

  return Array.from(characterSet)
    .filter(
      (character) =>
        !ambiguousCharacters.has(character),
    )
    .join("");
}

function removeDuplicateCharacters(
  value: string,
): string {
  return Array.from(new Set(value)).join("");
}

function normalizeCharacterSet(
  characterSet: string,
  excludeAmbiguous: boolean,
): string {
  const normalizedSet = excludeAmbiguous
    ? removeAmbiguousCharacters(characterSet)
    : characterSet;

  return removeDuplicateCharacters(normalizedSet);
}

function addCharacterSet(
  characterSets: string[],
  enabledTypes: PasswordCharacterType[],
  characterSet: string,
  characterType: PasswordCharacterType,
): void {
  if (!characterSet) {
    return;
  }

  characterSets.push(characterSet);
  enabledTypes.push(characterType);
}

export function createPasswordCharacterPool(
  options: PasswordGeneratorOptions,
): PasswordCharacterPool {
  const requiredSets: string[] = [];

  const enabledTypes: PasswordCharacterType[] =
    [];

  if (options.includeUppercase) {
    addCharacterSet(
      requiredSets,
      enabledTypes,
      normalizeCharacterSet(
        PASSWORD_CHARACTER_SETS.uppercase,
        options.excludeAmbiguous,
      ),
      "uppercase",
    );
  }

  if (options.includeLowercase) {
    addCharacterSet(
      requiredSets,
      enabledTypes,
      normalizeCharacterSet(
        PASSWORD_CHARACTER_SETS.lowercase,
        options.excludeAmbiguous,
      ),
      "lowercase",
    );
  }

  if (options.includeNumbers) {
    addCharacterSet(
      requiredSets,
      enabledTypes,
      normalizeCharacterSet(
        PASSWORD_CHARACTER_SETS.numbers,
        options.excludeAmbiguous,
      ),
      "numbers",
    );
  }

  if (options.includeSymbols) {
    addCharacterSet(
      requiredSets,
      enabledTypes,
      normalizeCharacterSet(
        PASSWORD_CHARACTER_SETS.symbols,
        options.excludeAmbiguous,
      ),
      "symbols",
    );
  }

  const pool = removeDuplicateCharacters(
    requiredSets.join(""),
  );

  return {
    pool,
    requiredSets,
    enabledTypes,
  };
}

function validatePasswordLength(
  length: number,
): void {
  if (
    !Number.isSafeInteger(length) ||
    length < PASSWORD_MIN_LENGTH ||
    length > PASSWORD_MAX_LENGTH
  ) {
    throw createGeneratorError(
      "INVALID_LENGTH",
      "The password length is invalid.",
      `Password length must be a whole number between ${PASSWORD_MIN_LENGTH} and ${PASSWORD_MAX_LENGTH}.`,
    );
  }
}

function validatePasswordCount(
  count: number,
): void {
  if (
    !Number.isSafeInteger(count) ||
    count < PASSWORD_MIN_COUNT ||
    count > PASSWORD_MAX_COUNT
  ) {
    throw createGeneratorError(
      "INVALID_COUNT",
      "The number of passwords is invalid.",
      `Password count must be a whole number between ${PASSWORD_MIN_COUNT} and ${PASSWORD_MAX_COUNT}.`,
    );
  }
}

function validateCharacterPool(
  options: PasswordGeneratorOptions,
  characterPool: PasswordCharacterPool,
): void {
  if (
    characterPool.pool.length === 0 ||
    characterPool.requiredSets.length === 0
  ) {
    throw createGeneratorError(
      "NO_CHARACTER_SET",
      "Select at least one character type.",
      "Enable uppercase letters, lowercase letters, numbers, or symbols.",
    );
  }

  if (
    options.length <
    characterPool.requiredSets.length
  ) {
    throw createGeneratorError(
      "INVALID_LENGTH",
      "The password is too short for the selected options.",
      `Use a length of at least ${characterPool.requiredSets.length} to include every enabled character type.`,
    );
  }

  if (
    !options.allowDuplicateCharacters &&
    options.length > characterPool.pool.length
  ) {
    throw createGeneratorError(
      "INSUFFICIENT_UNIQUE_CHARACTERS",
      "There are not enough unique characters for this password length.",
      `The selected options provide ${characterPool.pool.length} unique characters, but the requested password length is ${options.length}. Enable repeated characters, reduce the password length, or enable more character types.`,
    );
  }
}

export function validatePasswordOptions(
  options: PasswordGeneratorOptions,
): PasswordCharacterPool {
  validatePasswordLength(options.length);

  const characterPool =
    createPasswordCharacterPool(options);

  validateCharacterPool(
    options,
    characterPool,
  );

  return characterPool;
}

/**
 * Generates a secure integer from 0 through maximumExclusive - 1.
 *
 * Rejection sampling is used instead of:
 *
 * randomValue % maximumExclusive
 *
 * This prevents modulo bias when the Uint32 range is not evenly
 * divisible by the requested range.
 */
export function getSecureRandomInteger(
  maximumExclusive: number,
): number {
  if (
    !Number.isSafeInteger(maximumExclusive) ||
    maximumExclusive <= 0 ||
    maximumExclusive >
      MAX_UINT32_PLUS_ONE
  ) {
    throw createGeneratorError(
      "GENERATION_FAILED",
      "A secure random value could not be generated.",
      "The requested random range is invalid.",
    );
  }

  const cryptoObject = getSecureCrypto();

  const randomValues = new Uint32Array(1);

  const rejectionLimit =
    Math.floor(
      MAX_UINT32_PLUS_ONE /
        maximumExclusive,
    ) * maximumExclusive;

  let randomValue: number;

  do {
    cryptoObject.getRandomValues(
      randomValues,
    );

    randomValue = randomValues[0];
  } while (randomValue >= rejectionLimit);

  return randomValue % maximumExclusive;
}

function getSecureRandomCharacter(
  characterSet: string,
): string {
  if (!characterSet) {
    throw createGeneratorError(
      "GENERATION_FAILED",
      "A password character could not be selected.",
      "The requested character set is empty.",
    );
  }

  const characterIndex =
    getSecureRandomInteger(
      characterSet.length,
    );

  return characterSet[characterIndex];
}

export function secureShuffle<T>(
  values: readonly T[],
): T[] {
  const shuffledValues = [...values];

  for (
    let currentIndex =
      shuffledValues.length - 1;
    currentIndex > 0;
    currentIndex -= 1
  ) {
    const randomIndex =
      getSecureRandomInteger(
        currentIndex + 1,
      );

    [
      shuffledValues[currentIndex],
      shuffledValues[randomIndex],
    ] = [
      shuffledValues[randomIndex],
      shuffledValues[currentIndex],
    ];
  }

  return shuffledValues;
}

function removeFirstCharacterOccurrence(
  characterPool: string,
  character: string,
): string {
  const characterIndex =
    characterPool.indexOf(character);

  if (characterIndex === -1) {
    return characterPool;
  }

  return (
    characterPool.slice(
      0,
      characterIndex,
    ) +
    characterPool.slice(
      characterIndex + 1,
    )
  );
}

function generateWithDuplicateCharacters(
  options: PasswordGeneratorOptions,
  characterPool: PasswordCharacterPool,
): string {
  const passwordCharacters =
    characterPool.requiredSets.map(
      getSecureRandomCharacter,
    );

  while (
    passwordCharacters.length <
    options.length
  ) {
    passwordCharacters.push(
      getSecureRandomCharacter(
        characterPool.pool,
      ),
    );
  }

  return secureShuffle(
    passwordCharacters,
  ).join("");
}

function generateWithoutDuplicateCharacters(
  options: PasswordGeneratorOptions,
  characterPool: PasswordCharacterPool,
): string {
  const passwordCharacters: string[] =
    [];

  let availableCharacters =
    characterPool.pool;

  for (const requiredSet of characterPool.requiredSets) {
    const availableRequiredCharacters =
      Array.from(requiredSet)
        .filter((character) =>
          availableCharacters.includes(
            character,
          ),
        )
        .join("");

    if (!availableRequiredCharacters) {
      throw createGeneratorError(
        "GENERATION_FAILED",
        "A unique password could not be generated.",
        "One of the selected character categories has no available unique characters.",
      );
    }

    const selectedCharacter =
      getSecureRandomCharacter(
        availableRequiredCharacters,
      );

    passwordCharacters.push(
      selectedCharacter,
    );

    availableCharacters =
      removeFirstCharacterOccurrence(
        availableCharacters,
        selectedCharacter,
      );
  }

  const remainingCharacterCount =
    options.length -
    passwordCharacters.length;

  const shuffledAvailableCharacters =
    secureShuffle(
      Array.from(availableCharacters),
    );

  passwordCharacters.push(
    ...shuffledAvailableCharacters.slice(
      0,
      remainingCharacterCount,
    ),
  );

  return secureShuffle(
    passwordCharacters,
  ).join("");
}

function createGeneratedPasswordId(): string {
  const cryptoObject = getSecureCrypto();

  if (
    typeof cryptoObject.randomUUID ===
    "function"
  ) {
    return cryptoObject.randomUUID();
  }

  const randomBytes =
    new Uint8Array(16);

  cryptoObject.getRandomValues(
    randomBytes,
  );

  return Array.from(randomBytes)
    .map((byte) =>
      byte.toString(16).padStart(2, "0"),
    )
    .join("");
}

export function generatePasswordValue(
  options: PasswordGeneratorOptions,
): string {
  const characterPool =
    validatePasswordOptions(options);

  if (options.allowDuplicateCharacters) {
    return generateWithDuplicateCharacters(
      options,
      characterPool,
    );
  }

  return generateWithoutDuplicateCharacters(
    options,
    characterPool,
  );
}

export function generatePassword(
  options: PasswordGeneratorOptions,
): GeneratedPassword {
  return {
    id: createGeneratedPasswordId(),
    value:
      generatePasswordValue(options),
    createdAt:
      new Date().toISOString(),
  };
}

export function generatePasswords(
  request: PasswordGenerationRequest,
): GeneratedPassword[] {
  const count =
    request.count ?? PASSWORD_MIN_COUNT;

  validatePasswordCount(count);

  /*
   * Validate once before the loop so invalid options fail immediately.
   * generatePasswordValue() also validates defensively on each call.
   */
  validatePasswordOptions(
    request.options,
  );

  return Array.from(
    {
      length: count,
    },
    () =>
      generatePassword(
        request.options,
      ),
  );
}

export function isPasswordGeneratorError(
  error: unknown,
): error is PasswordGeneratorError {
  return (
    error instanceof
    PasswordGeneratorError
  );
}

export function getPasswordGeneratorError(
  error: unknown,
): PasswordGeneratorError {
  if (
    error instanceof
    PasswordGeneratorError
  ) {
    return error;
  }

  return createGeneratorError(
    "GENERATION_FAILED",
    "The password could not be generated.",
    "An unexpected secure-generation error occurred.",
  );
}