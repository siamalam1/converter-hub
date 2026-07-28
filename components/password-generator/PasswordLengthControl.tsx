"use client";

import {
  useId,
  useState,
} from "react";

import {
  PASSWORD_MAX_LENGTH,
  PASSWORD_MIN_LENGTH,
} from "@/lib/text/password-constants";

type PasswordLengthControlProps = {
  length: number;
  onLengthChange: (length: number) => void;
  disabled?: boolean;
};

const QUICK_LENGTH_OPTIONS = [
  8,
  12,
  16,
  24,
  32,
  64,
] as const;

function clampPasswordLength(
  value: number,
): number {
  return Math.min(
    PASSWORD_MAX_LENGTH,
    Math.max(
      PASSWORD_MIN_LENGTH,
      Math.round(value),
    ),
  );
}

function getLengthDescription(
  length: number,
): string {
  if (length < 8) {
    return "Short passwords are easier to guess.";
  }

  if (length < 12) {
    return "Suitable only when longer passwords are not accepted.";
  }

  if (length < 16) {
    return "A reasonable length for many accounts.";
  }

  if (length < 24) {
    return "A strong length for most generated passwords.";
  }

  if (length < 32) {
    return "A very strong length with substantial guessing resistance.";
  }

  return "An exceptionally long password for systems that support it.";
}

export default function PasswordLengthControl({
  length,
  onLengthChange,
  disabled = false,
}: PasswordLengthControlProps) {
  const inputId = useId();
  const descriptionId = useId();

  const [lengthInput, setLengthInput] =
    useState(String(length));


  const updateLength = (
    nextLength: number,
  ) => {
    const normalizedLength =
      clampPasswordLength(nextLength);

    setLengthInput(
      String(normalizedLength),
    );

    onLengthChange(
      normalizedLength,
    );
  };

  const handleNumberInputChange = (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const nextValue =
      event.target.value;

    setLengthInput(nextValue);

    if (nextValue.trim() === "") {
      return;
    }

    const numericValue =
      Number(nextValue);

    if (
      Number.isFinite(numericValue) &&
      Number.isInteger(numericValue) &&
      numericValue >=
        PASSWORD_MIN_LENGTH &&
      numericValue <=
        PASSWORD_MAX_LENGTH
    ) {
      onLengthChange(numericValue);
    }
  };

  const handleNumberInputBlur = () => {
    const numericValue =
      Number(lengthInput);

    if (
      !Number.isFinite(numericValue)
    ) {
      setLengthInput(String(length));
      return;
    }

    updateLength(numericValue);
  };

  const handleNumberInputKeyDown = (
    event: React.KeyboardEvent<HTMLInputElement>,
  ) => {
    if (event.key === "Enter") {
      event.currentTarget.blur();
    }

    if (event.key === "Escape") {
      setLengthInput(String(length));
      event.currentTarget.blur();
    }
  };

  return (
    <section
      aria-labelledby={`${inputId}-heading`}
      className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2
            id={`${inputId}-heading`}
            className="text-lg font-semibold text-gray-950"
          >
            Password length
          </h2>

          <p
            id={descriptionId}
            className="mt-1 text-sm leading-6 text-gray-600"
          >
            Choose between{" "}
            {PASSWORD_MIN_LENGTH} and{" "}
            {PASSWORD_MAX_LENGTH} characters.
          </p>
        </div>

        <label
          htmlFor={`${inputId}-number`}
          className="flex items-center gap-2"
        >
          <span className="text-sm font-medium text-gray-700">
            Length
          </span>

          <input
            id={`${inputId}-number`}
            type="number"
            min={PASSWORD_MIN_LENGTH}
            max={PASSWORD_MAX_LENGTH}
            step={1}
            inputMode="numeric"
            value={lengthInput}
            disabled={disabled}
            aria-describedby={descriptionId}
            onChange={
              handleNumberInputChange
            }
            onBlur={
              handleNumberInputBlur
            }
            onKeyDown={
              handleNumberInputKeyDown
            }
            className="h-11 w-24 rounded-xl border border-gray-300 bg-white px-3 text-center text-base font-semibold text-gray-950 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-200 disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-500"
          />
        </label>
      </div>

      <div className="mt-6">
        <label
          htmlFor={`${inputId}-range`}
          className="sr-only"
        >
          Password length: {length}
        </label>

        <input
          id={`${inputId}-range`}
          type="range"
          min={PASSWORD_MIN_LENGTH}
          max={PASSWORD_MAX_LENGTH}
          step={1}
          value={length}
          disabled={disabled}
          aria-valuemin={
            PASSWORD_MIN_LENGTH
          }
          aria-valuemax={
            PASSWORD_MAX_LENGTH
          }
          aria-valuenow={length}
          aria-valuetext={`${length} characters`}
          aria-describedby={descriptionId}
          onChange={(event) => {
            updateLength(
              Number(event.target.value),
            );
          }}
          className="h-2 w-full cursor-pointer appearance-none rounded-full bg-gray-200 accent-blue-600 disabled:cursor-not-allowed disabled:opacity-60"
        />

        <div
          aria-hidden="true"
          className="mt-2 flex items-center justify-between text-xs font-medium text-gray-500"
        >
          <span>
            {PASSWORD_MIN_LENGTH}
          </span>

          <span>
            {PASSWORD_MAX_LENGTH}
          </span>
        </div>
      </div>

      <div className="mt-6">
        <p className="text-sm font-medium text-gray-700">
          Quick lengths
        </p>

        <div className="mt-3 flex flex-wrap gap-2">
          {QUICK_LENGTH_OPTIONS.map(
            (quickLength) => {
              const isSelected =
                length === quickLength;

              return (
                <button
                  key={quickLength}
                  type="button"
                  disabled={disabled}
                  aria-pressed={isSelected}
                  onClick={() => {
                    updateLength(
                      quickLength,
                    );
                  }}
                  className={`inline-flex min-h-10 min-w-12 items-center justify-center rounded-xl border px-3 py-2 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60 ${
                    isSelected
                      ? "border-blue-600 bg-blue-600 text-white"
                      : "border-gray-300 bg-white text-gray-700 hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700"
                  }`}
                >
                  {quickLength}
                </button>
              );
            },
          )}
        </div>
      </div>

      <div className="mt-6 rounded-xl border border-blue-100 bg-blue-50 px-4 py-4">
        <div className="flex items-start gap-3">
          <span
            aria-hidden="true"
            className="mt-0.5 text-lg"
          >
            🔐
          </span>

          <div>
            <p className="text-sm font-semibold text-blue-950">
              {length} characters
            </p>

            <p
              aria-live="polite"
              className="mt-1 text-sm leading-6 text-blue-900"
            >
              {getLengthDescription(
                length,
              )}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}