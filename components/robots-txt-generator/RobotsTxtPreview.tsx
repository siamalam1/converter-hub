"use client";

import {
  useMemo,
  useState,
} from "react";

import {
  createRobotsTxtPreview,
} from "@/lib/seo/robots-txt-generator";

import {
  countLines,
  getRobotsTxtIndexingRisk,
  normalizeRobotsTxtFormData,
} from "@/lib/seo/robots-txt-generator-utils";

import type {
  RobotsTxtFormData,
  RobotsTxtIndexingRisk,
} from "@/lib/seo/robots-txt-generator-types";

type RobotsTxtPreviewProps = {
  formData: RobotsTxtFormData;
  disabled?: boolean;
};

type CopyStatus =
  | "idle"
  | "success"
  | "error";

type RiskPresentation = {
  label: string;
  description: string;
  icon: string;
  classes: string;
};

function getRiskPresentation(
  risk: RobotsTxtIndexingRisk,
): RiskPresentation {
  const presentations: Record<
    RobotsTxtIndexingRisk,
    RiskPresentation
  > = {
    open: {
      label:
        "Open crawling",

      description:
        "No site-wide Disallow root rule was detected.",

      icon:
        "✅",

      classes:
        "border-emerald-200 bg-emerald-50 text-emerald-900",
    },

    restricted: {
      label:
        "Restricted crawling",

      description:
        "One or more specific paths are blocked.",

      icon:
        "⚠️",

      classes:
        "border-amber-200 bg-amber-50 text-amber-900",
    },

    blocked: {
      label:
        "Site-wide block detected",

      description:
        "A root Disallow rule may block the entire website for matching crawlers.",

      icon:
        "⛔",

      classes:
        "border-red-200 bg-red-50 text-red-900",
    },

    mixed: {
      label:
        "Mixed root directives",

      description:
        "Both root Allow and Disallow directives were detected.",

      icon:
        "🔀",

      classes:
        "border-blue-200 bg-blue-50 text-blue-900",
    },
  };

  return presentations[risk];
}

async function copyPreviewText(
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

  textarea.value = value;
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

  const copied =
    document.execCommand(
      "copy",
    );

  document.body.removeChild(
    textarea,
  );

  if (!copied) {
    throw new Error(
      "The browser copy command failed.",
    );
  }
}

function EmptyPreviewState() {
  return (
    <div className="flex min-h-80 flex-col items-center justify-center rounded-2xl border border-dashed border-gray-700 bg-gray-950 px-6 py-10 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-gray-700 bg-gray-900 text-2xl">
        <span aria-hidden="true">
          🤖
        </span>
      </div>

      <h3 className="mt-4 text-base font-semibold text-white">
        No preview content yet
      </h3>

      <p className="mt-2 max-w-2xl text-sm leading-6 text-gray-400">
        Add at least one User-agent, rule,
        Crawl-delay, Host, Sitemap or
        comment to create a live preview.
      </p>
    </div>
  );
}

export default function RobotsTxtPreview({
  formData,
  disabled = false,
}: RobotsTxtPreviewProps) {
  const [
    copyStatus,
    setCopyStatus,
  ] =
    useState<CopyStatus>(
      "idle",
    );

  const normalizedFormData =
    useMemo(
      () =>
        normalizeRobotsTxtFormData(
          formData,
        ),
      [formData],
    );

  const previewText =
    useMemo(
      () =>
        createRobotsTxtPreview(
          formData,
        ),
      [formData],
    );

  const indexingRisk =
    useMemo(
      () =>
        getRobotsTxtIndexingRisk(
          normalizedFormData.crawlerGroups,
        ),
      [normalizedFormData],
    );

  const riskPresentation =
    getRiskPresentation(
      indexingRisk,
    );

  const lineCount =
    countLines(
      previewText,
    );

  const characterCount =
    previewText.length;

  const hasPreview =
    previewText.length > 0;

  const handleCopyPreview =
    async () => {
      if (
        disabled ||
        !hasPreview
      ) {
        return;
      }

      try {
        await copyPreviewText(
          previewText,
        );

        setCopyStatus(
          "success",
        );
      } catch {
        setCopyStatus(
          "error",
        );
      }

      window.setTimeout(() => {
        setCopyStatus(
          "idle",
        );
      }, 2500);
    };

  return (
    <section
      aria-labelledby="robots-preview-heading"
      className="rounded-3xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6"
    >
      <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-blue-700">
            Live output
          </p>

          <h2
            id="robots-preview-heading"
            className="mt-1 text-lg font-semibold text-gray-950"
          >
            Live robots.txt preview
          </h2>

          <p className="mt-1 max-w-3xl text-sm leading-6 text-gray-600">
            Preview the normalized file
            before running final validation
            and generation.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            void handleCopyPreview();
          }}
          disabled={
            disabled ||
            !hasPreview
          }
          className="inline-flex min-h-10 shrink-0 items-center justify-center gap-2 rounded-xl border border-blue-200 bg-white px-4 py-2 text-sm font-semibold text-blue-700 transition hover:border-blue-300 hover:bg-blue-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <span aria-hidden="true">
            {copyStatus === "success"
              ? "✅"
              : "📋"}
          </span>

          {copyStatus === "success"
            ? "Copied"
            : "Copy preview"}
        </button>
      </div>

      <div
        className={`mt-6 rounded-2xl border p-4 ${riskPresentation.classes}`}
      >
        <div className="flex items-start gap-3">
          <span
            aria-hidden="true"
            className="text-xl"
          >
            {riskPresentation.icon}
          </span>

          <div>
            <p className="text-sm font-semibold">
              {riskPresentation.label}
            </p>

            <p className="mt-1 text-sm leading-6 opacity-90">
              {riskPresentation.description}
            </p>
          </div>
        </div>
      </div>

      <div className="mt-6">
        {hasPreview ? (
          <div className="overflow-hidden rounded-2xl border border-gray-800 bg-gray-950 shadow-inner">
            <div className="flex flex-col gap-3 border-b border-gray-800 bg-gray-900 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-2">
                <span className="h-3 w-3 rounded-full bg-red-400" />
                <span className="h-3 w-3 rounded-full bg-amber-400" />
                <span className="h-3 w-3 rounded-full bg-emerald-400" />

                <span className="ml-2 font-mono text-xs font-semibold text-gray-300">
                  robots.txt
                </span>
              </div>

              <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-gray-400">
                <span>
                  {lineCount.toLocaleString()}{" "}
                  lines
                </span>

                <span>
                  {characterCount.toLocaleString()}{" "}
                  characters
                </span>
              </div>
            </div>

            <pre
              tabIndex={0}
              aria-label="Live robots.txt preview"
              className="max-h-[38rem] min-h-80 overflow-auto whitespace-pre p-5 font-mono text-sm leading-7 text-gray-100 outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-inset"
            >
              <code>
                {previewText}
              </code>
            </pre>
          </div>
        ) : (
          <EmptyPreviewState />
        )}
      </div>

      <div
        aria-live="polite"
        className="mt-4"
      >
        {copyStatus === "success" && (
          <div
            role="status"
            className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3"
          >
            <p className="text-sm font-semibold text-emerald-950">
              Preview copied successfully
            </p>

            <p className="mt-1 text-sm leading-6 text-emerald-800">
              The current normalized preview
              was copied to the clipboard.
            </p>
          </div>
        )}

        {copyStatus === "error" && (
          <div
            role="alert"
            className="rounded-xl border border-red-200 bg-red-50 px-4 py-3"
          >
            <p className="text-sm font-semibold text-red-950">
              Preview could not be copied
            </p>

            <p className="mt-1 text-sm leading-6 text-red-800">
              Select the preview manually
              and use Ctrl + C.
            </p>
          </div>
        )}
      </div>

      <div className="mt-6 rounded-2xl border border-amber-200 bg-amber-50 p-4">
        <div className="flex items-start gap-3">
          <span
            aria-hidden="true"
            className="text-xl"
          >
            ⚠️
          </span>

          <div>
            <p className="text-sm font-semibold text-amber-950">
              Preview does not replace validation
            </p>

            <p className="mt-1 text-sm leading-6 text-amber-800">
              The live preview normalizes
              available values, but it may
              still contain crawler rules
              that conflict, duplicate each
              other or block important
              website content. Run validation
              before downloading the file.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}