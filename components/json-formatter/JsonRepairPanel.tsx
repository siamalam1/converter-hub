"use client";

import {
  useMemo,
  useState,
} from "react";

import {
  canAttemptJsonRepair,
  repairJsonInput,
} from "@/lib/json/json-repair";

type JsonRepairPanelProps = {
  inputText: string;

  onApplyRepair: (
    repairedText: string,
  ) => void;

  disabled?: boolean;
};

type CopyStatus =
  | "idle"
  | "success"
  | "error";

async function copyText(
  value: string,
): Promise<void> {
  if (
    typeof navigator !==
      "undefined" &&
    navigator.clipboard &&
    typeof navigator.clipboard
      .writeText === "function"
  ) {
    await navigator.clipboard.writeText(
      value,
    );

    return;
  }

  if (
    typeof document ===
    "undefined"
  ) {
    throw new Error(
      "Clipboard access is unavailable.",
    );
  }

  const textarea =
    document.createElement(
      "textarea",
    );

  textarea.value =
    value;

  textarea.setAttribute(
    "readonly",
    "",
  );

  textarea.style.position =
    "fixed";
  textarea.style.opacity =
    "0";
  textarea.style.pointerEvents =
    "none";

  document.body.appendChild(
    textarea,
  );

  textarea.select();

  const wasCopied =
    document.execCommand(
      "copy",
    );

  document.body.removeChild(
    textarea,
  );

  if (!wasCopied) {
    throw new Error(
      "Copy failed.",
    );
  }
}

export default function JsonRepairPanel({
  inputText,
  onApplyRepair,
  disabled = false,
}: JsonRepairPanelProps) {
  const [
    hasAttemptedRepair,
    setHasAttemptedRepair,
  ] = useState(false);

  const [
    showOriginal,
    setShowOriginal,
  ] = useState(false);

  const [
    copyStatus,
    setCopyStatus,
  ] =
    useState<CopyStatus>(
      "idle",
    );

  const canRepair =
    useMemo(
      () =>
        canAttemptJsonRepair(
          inputText,
        ),
      [inputText],
    );

  const repairResult =
    useMemo(
      () =>
        hasAttemptedRepair
          ? repairJsonInput(
              inputText,
            )
          : null,
      [
        hasAttemptedRepair,
        inputText,
      ],
    );

  const handleAttemptRepair =
    () => {
      if (
        disabled ||
        !canRepair
      ) {
        return;
      }

      setHasAttemptedRepair(
        true,
      );

      setShowOriginal(false);
      setCopyStatus("idle");
    };

  const handleApplyRepair =
    () => {
      if (
        disabled ||
        !repairResult ||
        !repairResult.changed
      ) {
        return;
      }

      onApplyRepair(
        repairResult.repairedText,
      );

      setHasAttemptedRepair(
        false,
      );

      setShowOriginal(false);
      setCopyStatus("idle");
    };

  const handleCopyRepair =
    async () => {
      if (
        disabled ||
        !repairResult
      ) {
        return;
      }

      try {
        await copyText(
          repairResult.repairedText,
        );

        setCopyStatus(
          "success",
        );

        window.setTimeout(() => {
          setCopyStatus(
            "idle",
          );
        }, 2500);
      } catch {
        setCopyStatus(
          "error",
        );

        window.setTimeout(() => {
          setCopyStatus(
            "idle",
          );
        }, 2500);
      }
    };

  const handleDismissPreview =
    () => {
      setHasAttemptedRepair(
        false,
      );

      setShowOriginal(false);
      setCopyStatus("idle");
    };

  return (
    <section
      aria-labelledby="json-repair-heading"
      className="rounded-2xl border border-amber-200 bg-amber-50 p-5 shadow-sm sm:p-6"
    >
      <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
        <div className="flex items-start gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-amber-100 text-2xl">
            <span aria-hidden="true">
              🛠️
            </span>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-amber-700">
              Optional repair
            </p>

            <h2
              id="json-repair-heading"
              className="mt-1 text-lg font-semibold text-amber-950"
            >
              Fix common JSON errors
            </h2>

            <p className="mt-1 max-w-3xl text-sm leading-6 text-amber-900">
              Attempt conservative repairs
              for common malformed JSON.
              Nothing is applied to the
              editor until you review and
              confirm the repaired content.
            </p>
          </div>
        </div>

        {!hasAttemptedRepair && (
          <button
            type="button"
            onClick={
              handleAttemptRepair
            }
            disabled={
              disabled ||
              !canRepair
            }
            className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-amber-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-amber-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <span aria-hidden="true">
              🪄
            </span>

            Fix common errors
          </button>
        )}
      </div>

      {!canRepair &&
        !hasAttemptedRepair && (
          <div className="mt-5 rounded-xl border border-amber-200 bg-white px-4 py-4">
            <p className="text-sm font-semibold text-amber-950">
              Repair is currently
              unavailable
            </p>

            <p className="mt-1 text-sm leading-6 text-amber-900">
              Add invalid JSON and run
              validation first. Valid or
              empty JSON does not require
              common-error repair.
            </p>
          </div>
        )}

      {repairResult && (
        <div className="mt-6 space-y-5">
          <div
            role={
              repairResult.isValidAfterRepair
                ? "status"
                : "alert"
            }
            className={`rounded-xl border px-4 py-4 ${
              repairResult.isValidAfterRepair
                ? "border-emerald-200 bg-emerald-50"
                : "border-red-200 bg-red-50"
            }`}
          >
            <p
              className={`text-sm font-semibold ${
                repairResult.isValidAfterRepair
                  ? "text-emerald-950"
                  : "text-red-950"
              }`}
            >
              {repairResult.isValidAfterRepair
                ? "Repair produced valid JSON"
                : "JSON still needs manual correction"}
            </p>

            <p
              className={`mt-1 text-sm leading-6 ${
                repairResult.isValidAfterRepair
                  ? "text-emerald-800"
                  : "text-red-800"
              }`}
            >
              {repairResult.isValidAfterRepair
                ? "The repaired content passed strict JSON validation. Review it before applying it to the editor."
                : repairResult.warning}
            </p>

            {!repairResult.parserResult
              .success && (
              <div className="mt-3 rounded-lg border border-red-200 bg-white px-3 py-3">
                <p className="text-xs font-semibold uppercase tracking-wide text-red-600">
                  Remaining error
                </p>

                <p className="mt-1 text-sm font-semibold text-red-950">
                  {
                    repairResult
                      .parserResult
                      .error.message
                  }
                </p>

                <p className="mt-1 text-xs leading-6 text-red-800">
                  Line{" "}
                  {repairResult
                    .parserResult
                    .error.line ??
                    "unknown"}
                  , column{" "}
                  {repairResult
                    .parserResult
                    .error.column ??
                    "unknown"}
                </p>
              </div>
            )}
          </div>

          <div>
            <h3 className="text-sm font-semibold text-amber-950">
              Repair summary
            </h3>

            {repairResult.actions.length >
            0 ? (
              <div className="mt-3 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                {repairResult.actions.map(
                  (action) => (
                    <article
                      key={
                        action.code
                      }
                      className="rounded-xl border border-amber-200 bg-white px-4 py-4"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <p className="text-sm font-semibold text-gray-950">
                          {
                            action.label
                          }
                        </p>

                        <span className="inline-flex min-w-7 items-center justify-center rounded-full bg-amber-100 px-2 py-1 text-xs font-bold text-amber-800">
                          {
                            action.count
                          }
                        </span>
                      </div>

                      <p className="mt-2 text-xs leading-5 text-gray-600">
                        {
                          action.description
                        }
                      </p>
                    </article>
                  ),
                )}
              </div>
            ) : (
              <div className="mt-3 rounded-xl border border-gray-200 bg-white px-4 py-4">
                <p className="text-sm font-semibold text-gray-950">
                  No supported repair was
                  detected
                </p>

                <p className="mt-1 text-sm leading-6 text-gray-600">
                  The remaining syntax issue
                  requires manual editing.
                </p>
              </div>
            )}
          </div>

          <div className="overflow-hidden rounded-2xl border border-gray-800 bg-gray-950">
            <div className="flex flex-col gap-3 border-b border-gray-800 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-sm font-semibold text-white">
                  {showOriginal
                    ? "Original JSON"
                    : "Repaired JSON"}
                </p>

                <p className="mt-1 text-xs text-gray-400">
                  Preview only. Apply the
                  repair to replace the
                  editor content.
                </p>
              </div>

              <button
                type="button"
                onClick={() =>
                  setShowOriginal(
                    (
                      currentValue,
                    ) =>
                      !currentValue,
                  )
                }
                className="inline-flex min-h-9 items-center justify-center rounded-lg border border-gray-700 bg-gray-900 px-3 py-1.5 text-xs font-semibold text-gray-200 transition hover:border-blue-500 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
              >
                {showOriginal
                  ? "Show repaired"
                  : "Show original"}
              </button>
            </div>

            <pre className="max-h-[32rem] overflow-auto whitespace-pre-wrap break-words px-4 py-4 font-mono text-sm leading-7 text-gray-100">
              <code>
                {showOriginal
                  ? repairResult.originalText
                  : repairResult.repairedText}
              </code>
            </pre>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <button
              type="button"
              onClick={
                handleApplyRepair
              }
              disabled={
                disabled ||
                !repairResult.changed
              }
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <span aria-hidden="true">
                ✅
              </span>

              Apply repaired JSON
            </button>

            <button
              type="button"
              onClick={() => {
                void handleCopyRepair();
              }}
              disabled={disabled}
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-gray-300 bg-white px-4 py-2.5 text-sm font-semibold text-gray-800 transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <span aria-hidden="true">
                {copyStatus ===
                "success"
                  ? "✅"
                  : "📋"}
              </span>

              {copyStatus ===
              "success"
                ? "Copied"
                : "Copy repaired JSON"}
            </button>

            <button
              type="button"
              onClick={
                handleAttemptRepair
              }
              disabled={
                disabled ||
                !canRepair
              }
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-amber-300 bg-white px-4 py-2.5 text-sm font-semibold text-amber-800 transition hover:bg-amber-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <span aria-hidden="true">
                ↻
              </span>

              Run repair again
            </button>

            <button
              type="button"
              onClick={
                handleDismissPreview
              }
              disabled={disabled}
              className="inline-flex min-h-11 items-center justify-center rounded-xl border border-red-200 bg-white px-4 py-2.5 text-sm font-semibold text-red-700 transition hover:border-red-300 hover:bg-red-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Dismiss preview
            </button>
          </div>

          {copyStatus ===
            "error" && (
            <div
              role="alert"
              className="rounded-xl border border-red-200 bg-red-50 px-4 py-3"
            >
              <p className="text-sm font-semibold text-red-950">
                Repaired JSON could not be
                copied
              </p>

              <p className="mt-1 text-sm leading-6 text-red-800">
                Select the preview manually
                and use your device&apos;s
                copy command.
              </p>
            </div>
          )}
        </div>
      )}

      <div className="mt-5 rounded-xl border border-amber-200 bg-white px-4 py-4">
        <div className="flex items-start gap-3">
          <span
            aria-hidden="true"
            className="mt-0.5 text-lg"
          >
            ⚠️
          </span>

          <div>
            <p className="text-sm font-semibold text-amber-950">
              Review repaired data
            </p>

            <p className="mt-1 text-sm leading-6 text-amber-900">
              Automatic repair uses
              conservative rules, but
              malformed JSON can be
              ambiguous. Always review the
              repaired content before using
              or downloading it.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}