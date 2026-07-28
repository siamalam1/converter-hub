"use client";

import {
  useRef,
  useState,
} from "react";

import type {
  GeneratedPassword,
  PasswordGeneratorStatus,
  PasswordValidationError,
} from "@/lib/text/password-types";

type PasswordResultCardProps = {
  passwords: GeneratedPassword[];
  status: PasswordGeneratorStatus;
  error: PasswordValidationError | null;
  onGenerate: () => void;
  disabled?: boolean;
};

type CopyState = {
  copiedPasswordId: string | null;
  copiedAll: boolean;
  message: string;
  isError: boolean;
};

const INITIAL_COPY_STATE: CopyState = {
  copiedPasswordId: null,
  copiedAll: false,
  message: "",
  isError: false,
};

function createMaskedPassword(
  password: string,
): string {
  return "•".repeat(
    Math.min(password.length, 128),
  );
}

async function writeTextToClipboard(
  value: string,
): Promise<void> {
  if (
    typeof navigator !== "undefined" &&
    navigator.clipboard &&
    typeof navigator.clipboard.writeText ===
      "function"
  ) {
    await navigator.clipboard.writeText(
      value,
    );

    return;
  }

  if (
    typeof document === "undefined"
  ) {
    throw new Error(
      "Clipboard access is unavailable.",
    );
  }

  const textArea =
    document.createElement("textarea");

  textArea.value = value;
  textArea.setAttribute(
    "readonly",
    "",
  );

  textArea.style.position = "fixed";
  textArea.style.left = "-9999px";
  textArea.style.opacity = "0";

  document.body.appendChild(textArea);

  textArea.select();

  const copied =
    document.execCommand("copy");

  document.body.removeChild(textArea);

  if (!copied) {
    throw new Error(
      "The browser rejected the clipboard request.",
    );
  }
}

export default function PasswordResultCard({
  passwords,
  status,
  error,
  onGenerate,
  disabled = false,
}: PasswordResultCardProps) {
  const [showPasswords, setShowPasswords] =
    useState(true);

  const [copyState, setCopyState] =
    useState<CopyState>(
      INITIAL_COPY_STATE,
    );

  const copyResetTimerRef =
    useRef<number | null>(null);

  const isGenerating =
    status === "generating";

  const hasPasswords =
    passwords.length > 0;

  const clearCopyResetTimer = () => {
    if (
      copyResetTimerRef.current !== null
    ) {
      window.clearTimeout(
        copyResetTimerRef.current,
      );

      copyResetTimerRef.current = null;
    }
  };

  const scheduleCopyStateReset = () => {
    clearCopyResetTimer();

    copyResetTimerRef.current =
      window.setTimeout(() => {
        setCopyState(
          INITIAL_COPY_STATE,
        );

        copyResetTimerRef.current =
          null;
      }, 2_000);
  };

  const handleCopyPassword = async (
    password: GeneratedPassword,
  ) => {
    try {
      await writeTextToClipboard(
        password.value,
      );

      setCopyState({
        copiedPasswordId:
          password.id,
        copiedAll: false,
        message: "Password copied.",
        isError: false,
      });
    } catch {
      setCopyState({
        copiedPasswordId: null,
        copiedAll: false,
        message:
          "The password could not be copied.",
        isError: true,
      });
    }

    scheduleCopyStateReset();
  };

  const handleCopyAll = async () => {
    const passwordValues =
      passwords
        .map(
          (password) =>
            password.value,
        )
        .join("\n");

    try {
      await writeTextToClipboard(
        passwordValues,
      );

      setCopyState({
        copiedPasswordId: null,
        copiedAll: true,
        message:
          passwords.length === 1
            ? "Password copied."
            : "All passwords copied.",
        isError: false,
      });
    } catch {
      setCopyState({
        copiedPasswordId: null,
        copiedAll: false,
        message:
          "The passwords could not be copied.",
        isError: true,
      });
    }

    scheduleCopyStateReset();
  };

  return (
    <section
      aria-labelledby="password-result-heading"
      className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2
            id="password-result-heading"
            className="text-lg font-semibold text-gray-950"
          >
            Generated password
            {passwords.length > 1
              ? "s"
              : ""}
          </h2>

          <p className="mt-1 text-sm leading-6 text-gray-600">
            Generate a secure password and copy it directly to the
            clipboard.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {hasPasswords && (
            <button
              type="button"
              onClick={() => {
                setShowPasswords(
                  (currentValue) =>
                    !currentValue,
                );
              }}
              disabled={disabled}
              aria-pressed={
                showPasswords
              }
              className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border border-gray-300 bg-white px-3 py-2 text-sm font-semibold text-gray-700 transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <span aria-hidden="true">
                {showPasswords
                  ? "🙈"
                  : "👁️"}
              </span>

              {showPasswords
                ? "Hide"
                : "Show"}
            </button>
          )}

          {hasPasswords && (
            <button
              type="button"
              onClick={() => {
                void handleCopyAll();
              }}
              disabled={
                disabled ||
                isGenerating
              }
              className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border border-gray-300 bg-white px-3 py-2 text-sm font-semibold text-gray-700 transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <span aria-hidden="true">
                {copyState.copiedAll
                  ? "✓"
                  : "📋"}
              </span>

              {copyState.copiedAll
                ? "Copied"
                : passwords.length === 1
                  ? "Copy"
                  : "Copy all"}
            </button>
          )}
        </div>
      </div>

      <div className="mt-6">
        {isGenerating && !hasPasswords && (
          <div
            role="status"
            aria-live="polite"
            className="rounded-2xl border border-blue-100 bg-blue-50 p-5"
          >
            <div className="flex items-center gap-3">
              <span
                aria-hidden="true"
                className="h-5 w-5 animate-spin rounded-full border-2 border-blue-200 border-t-blue-600"
              />

              <div>
                <p className="text-sm font-semibold text-blue-950">
                  Generating secure password
                </p>

                <p className="mt-1 text-sm text-blue-800">
                  Secure random characters are being selected.
                </p>
              </div>
            </div>
          </div>
        )}

        {!isGenerating &&
          !hasPasswords &&
          !error && (
            <div className="rounded-2xl border border-dashed border-gray-300 bg-gray-50 px-5 py-10 text-center">
              <span
                aria-hidden="true"
                className="text-4xl"
              >
                🔐
              </span>

              <h3 className="mt-4 text-base font-semibold text-gray-950">
                No password generated yet
              </h3>

              <p className="mx-auto mt-2 max-w-lg text-sm leading-6 text-gray-600">
                Configure the length and character options, then
                generate a password.
              </p>
            </div>
          )}

        {error && (
          <div
            role="alert"
            className="rounded-2xl border border-red-200 bg-red-50 p-5"
          >
            <div className="flex items-start gap-3">
              <span
                aria-hidden="true"
                className="mt-0.5 text-xl"
              >
                ⚠️
              </span>

              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-red-950">
                  {error.message}
                </p>

                {error.details && (
                  <p className="mt-1 text-sm leading-6 text-red-800">
                    {error.details}
                  </p>
                )}
              </div>
            </div>
          </div>
        )}

        {hasPasswords && (
          <div className="space-y-3">
            {passwords.map(
              (
                password,
                index,
              ) => {
                const isCopied =
                  copyState
                    .copiedPasswordId ===
                  password.id;

                return (
                  <article
                    key={password.id}
                    className="rounded-2xl border border-gray-200 bg-gray-50 p-4"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                        Password{" "}
                        {passwords.length > 1
                          ? index + 1
                          : ""}
                      </p>

                      <button
                        type="button"
                        onClick={() => {
                          void handleCopyPassword(
                            password,
                          );
                        }}
                        disabled={
                          disabled ||
                          isGenerating
                        }
                        aria-label={`Copy password ${
                          index + 1
                        }`}
                        className="inline-flex min-h-9 items-center justify-center gap-2 rounded-lg border border-gray-300 bg-white px-3 py-2 text-xs font-semibold text-gray-700 transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        <span aria-hidden="true">
                          {isCopied
                            ? "✓"
                            : "📋"}
                        </span>

                        {isCopied
                          ? "Copied"
                          : "Copy"}
                      </button>
                    </div>

                    <div className="mt-3 rounded-xl border border-gray-200 bg-white px-4 py-4">
                      <code
                        className="block break-all font-mono text-base font-semibold leading-7 text-gray-950 sm:text-lg"
                        aria-label={
                          showPasswords
                            ? `Generated password ${
                                index + 1
                              }`
                            : `Hidden generated password ${
                                index + 1
                              }`
                        }
                      >
                        {showPasswords
                          ? password.value
                          : createMaskedPassword(
                              password.value,
                            )}
                      </code>
                    </div>

                    <p className="mt-2 text-xs text-gray-500">
                      {password.value.length}{" "}
                      characters
                    </p>
                  </article>
                );
              },
            )}
          </div>
        )}
      </div>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p
          role="status"
          aria-live="polite"
          className={`min-h-5 text-sm font-medium ${
            copyState.isError
              ? "text-red-700"
              : "text-green-700"
          }`}
        >
          {copyState.message}
        </p>

        <button
          type="button"
          onClick={onGenerate}
          disabled={
            disabled || isGenerating
          }
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isGenerating ? (
            <>
              <span
                aria-hidden="true"
                className="h-4 w-4 animate-spin rounded-full border-2 border-blue-200 border-t-white"
              />

              Generating...
            </>
          ) : (
            <>
              <span aria-hidden="true">
                {hasPasswords
                  ? "↻"
                  : "✨"}
              </span>

              {hasPasswords
                ? "Generate again"
                : "Generate password"}
            </>
          )}
        </button>
      </div>

      <div className="mt-6 rounded-xl border border-amber-200 bg-amber-50 px-4 py-4">
        <div className="flex items-start gap-3">
          <span
            aria-hidden="true"
            className="mt-0.5 text-lg"
          >
            🛡️
          </span>

          <div>
            <p className="text-sm font-semibold text-amber-950">
              Keep generated passwords private
            </p>

            <p className="mt-1 text-sm leading-6 text-amber-900">
              Store passwords in a trusted password manager. Avoid
              sending them through unencrypted messages or reusing
              the same password across multiple accounts.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}