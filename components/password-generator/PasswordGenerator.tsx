"use client";

import {
  useRef,
  useState,
} from "react";

import PasswordLengthControl from "./PasswordLengthControl";
import PasswordOptions from "./PasswordOptions";
import PasswordResultCard from "./PasswordResultCard";
import PasswordStrengthIndicator from "./PasswordStrengthIndicator";

import {
  DEFAULT_PASSWORD_OPTIONS,
  PASSWORD_DEFAULT_COUNT,
} from "@/lib/text/password-constants";

import {
  generatePasswords,
  getPasswordGeneratorError,
} from "@/lib/text/password-generator";

import {
  evaluatePasswordStrength,
} from "@/lib/text/password-strength";

import type {
  PasswordGeneratorOptions,
  PasswordGeneratorState,
} from "@/lib/text/password-types";

type BooleanPasswordOptionKey = keyof Pick<
  PasswordGeneratorOptions,
  | "includeUppercase"
  | "includeLowercase"
  | "includeNumbers"
  | "includeSymbols"
  | "excludeAmbiguous"
  | "allowDuplicateCharacters"
>;

const INITIAL_GENERATOR_STATE: PasswordGeneratorState = {
  status: "idle",
  passwords: [],
  strength: null,
  error: null,
};

const GENERATION_DELAY_MS = 120;

function cloneDefaultOptions(): PasswordGeneratorOptions {
  return {
    ...DEFAULT_PASSWORD_OPTIONS,
  };
}

export default function PasswordGenerator() {
  const [options, setOptions] =
    useState<PasswordGeneratorOptions>(
      cloneDefaultOptions,
    );

  const [count, setCount] =
    useState(PASSWORD_DEFAULT_COUNT);

  const [
    generatorState,
    setGeneratorState,
  ] = useState<PasswordGeneratorState>(
    INITIAL_GENERATOR_STATE,
  );

  const generationTimerRef =
    useRef<number | null>(null);

  const clearGenerationTimer = () => {
    if (
      generationTimerRef.current !== null
    ) {
      window.clearTimeout(
        generationTimerRef.current,
      );

      generationTimerRef.current = null;
    }
  };

  const clearGeneratedResult = () => {
    clearGenerationTimer();

    setGeneratorState(
      INITIAL_GENERATOR_STATE,
    );
  };

  const handleLengthChange = (
    length: number,
  ) => {
    setOptions((currentOptions) => ({
      ...currentOptions,
      length,
    }));

    clearGeneratedResult();
  };

  const handleOptionChange = (
    key: BooleanPasswordOptionKey,
    value: boolean,
  ) => {
    setOptions((currentOptions) => ({
      ...currentOptions,
      [key]: value,
    }));

    clearGeneratedResult();
  };

  const handleCountChange = (
    nextCount: number,
  ) => {
    setCount(nextCount);
    clearGeneratedResult();
  };

  const handleGenerate = () => {
    clearGenerationTimer();

    setGeneratorState({
      status: "generating",
      passwords: generatorState.passwords,
      strength: generatorState.strength,
      error: null,
    });

    /*
     * A short delay allows the generating state to be rendered before
     * the synchronous secure-generation engine performs its work.
     */
    generationTimerRef.current =
      window.setTimeout(() => {
        try {
          const passwords =
            generatePasswords({
              options,
              count,
            });

          const firstPassword =
            passwords[0];

          const strength =
            firstPassword
              ? evaluatePasswordStrength(
                  firstPassword.value,
                  options,
                )
              : null;

          setGeneratorState({
            status: "success",
            passwords,
            strength,
            error: null,
          });
        } catch (error) {
          const generatorError =
            getPasswordGeneratorError(
              error,
            );

          setGeneratorState({
            status: "error",
            passwords: [],
            strength: null,
            error: {
              code: generatorError.code,
              message:
                generatorError.message,
              details:
                generatorError.details,
            },
          });
        } finally {
          generationTimerRef.current =
            null;
        }
      }, GENERATION_DELAY_MS);
  };

  const handleReset = () => {
    clearGenerationTimer();

    setOptions(
      cloneDefaultOptions(),
    );

    setCount(
      PASSWORD_DEFAULT_COUNT,
    );

    setGeneratorState(
      INITIAL_GENERATOR_STATE,
    );
  };

  const isGenerating =
    generatorState.status ===
    "generating";

  const hasCustomConfiguration =
    options.length !==
      DEFAULT_PASSWORD_OPTIONS.length ||
    options.includeUppercase !==
      DEFAULT_PASSWORD_OPTIONS.includeUppercase ||
    options.includeLowercase !==
      DEFAULT_PASSWORD_OPTIONS.includeLowercase ||
    options.includeNumbers !==
      DEFAULT_PASSWORD_OPTIONS.includeNumbers ||
    options.includeSymbols !==
      DEFAULT_PASSWORD_OPTIONS.includeSymbols ||
    options.excludeAmbiguous !==
      DEFAULT_PASSWORD_OPTIONS.excludeAmbiguous ||
    options.allowDuplicateCharacters !==
      DEFAULT_PASSWORD_OPTIONS.allowDuplicateCharacters ||
    count !== PASSWORD_DEFAULT_COUNT;

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-blue-100 bg-blue-50 p-5 sm:p-6">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
          <div className="max-w-2xl">
            <div className="flex items-center gap-3">
              <span
                aria-hidden="true"
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white text-2xl shadow-sm"
              >
                🔐
              </span>

              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-blue-700">
                  Local secure generation
                </p>

                <h2 className="mt-1 text-lg font-semibold text-blue-950">
                  Configure your password
                </h2>
              </div>
            </div>

            <p className="mt-4 text-sm leading-7 text-blue-900">
              Passwords are generated inside your browser using the
              Web Crypto API. Generated values are not sent to a
              AM Converter Tools server.
            </p>
          </div>

          <button
            type="button"
            onClick={handleReset}
            disabled={
              isGenerating ||
              (
                !hasCustomConfiguration &&
                generatorState.status ===
                  "idle"
              )
            }
            className="inline-flex min-h-10 shrink-0 items-center justify-center gap-2 rounded-xl border border-blue-200 bg-white px-4 py-2 text-sm font-semibold text-blue-700 transition hover:border-blue-300 hover:bg-blue-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <span aria-hidden="true">
              ↺
            </span>

            Reset defaults
          </button>
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        <PasswordLengthControl
          length={options.length}
          onLengthChange={
            handleLengthChange
          }
          disabled={isGenerating}
        />

        <PasswordOptions
          options={options}
          count={count}
          onOptionChange={
            handleOptionChange
          }
          onCountChange={
            handleCountChange
          }
          disabled={isGenerating}
        />
      </div>

      <PasswordResultCard
        passwords={
          generatorState.passwords
        }
        status={
          generatorState.status
        }
        error={
          generatorState.error
        }
        onGenerate={
          handleGenerate
        }
        disabled={isGenerating}
      />

      <PasswordStrengthIndicator
        strength={
          generatorState.strength
        }
      />

      <section
        aria-labelledby="password-privacy-heading"
        className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6"
      >
        <div className="flex items-start gap-4">
          <span
            aria-hidden="true"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-green-50 text-xl"
          >
            🛡️
          </span>

          <div>
            <h2
              id="password-privacy-heading"
              className="text-base font-semibold text-gray-950"
            >
              Browser-based privacy
            </h2>

            <p className="mt-2 text-sm leading-7 text-gray-600">
              Password generation and strength analysis happen
              locally in the browser. No generated password is
              intentionally transmitted to an external API by this
              tool.
            </p>

            <p className="mt-2 text-sm leading-7 text-gray-600">
              After copying a password, store it in a trusted
              password manager and clear clipboard history when
              appropriate.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
