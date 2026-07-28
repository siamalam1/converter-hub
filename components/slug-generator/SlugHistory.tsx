"use client";

import {
  useState,
} from "react";

import type {
  SlugHistoryItem,
} from "@/lib/seo/slug-generator-types";

type SlugHistoryProps = {
  history: SlugHistoryItem[];

  onUse: (
    item: SlugHistoryItem,
  ) => void;

  onRemove: (
    id: string,
  ) => void;

  onClear: () => void;

  disabled?: boolean;
};

async function copyHistorySlug(
  value: string,
): Promise<void> {
  if (
    typeof navigator !==
      "undefined" &&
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
    typeof document ===
    "undefined"
  ) {
    throw new Error(
      "Clipboard access is unavailable.",
    );
  }

  const temporaryTextarea =
    document.createElement(
      "textarea",
    );

  temporaryTextarea.value =
    value;

  temporaryTextarea.setAttribute(
    "readonly",
    "",
  );

  temporaryTextarea.style.position =
    "fixed";

  temporaryTextarea.style.left =
    "-9999px";

  temporaryTextarea.style.top =
    "0";

  document.body.appendChild(
    temporaryTextarea,
  );

  temporaryTextarea.focus();
  temporaryTextarea.select();

  const copied =
    document.execCommand(
      "copy",
    );

  document.body.removeChild(
    temporaryTextarea,
  );

  if (!copied) {
    throw new Error(
      "The history slug could not be copied.",
    );
  }
}

function formatGeneratedTime(
  value: string,
): string {
  const date =
    new Date(value);

  if (
    Number.isNaN(
      date.getTime(),
    )
  ) {
    return "Unknown time";
  }

  return new Intl.DateTimeFormat(
    "en",
    {
      dateStyle: "medium",
      timeStyle: "short",
    },
  ).format(date);
}

export default function SlugHistory({
  history,
  onUse,
  onRemove,
  onClear,
  disabled = false,
}: SlugHistoryProps) {
  const [
    copiedItemId,
    setCopiedItemId,
  ] =
    useState<string | null>(
      null,
    );

  const [
    copyErrorItemId,
    setCopyErrorItemId,
  ] =
    useState<string | null>(
      null,
    );

  const handleCopy = async (
    item: SlugHistoryItem,
  ) => {
    setCopiedItemId(null);
    setCopyErrorItemId(null);

    try {
      await copyHistorySlug(
        item.slug,
      );

      setCopiedItemId(
        item.id,
      );
    } catch {
      setCopyErrorItemId(
        item.id,
      );
    }
  };

  const handleUse = (
    item: SlugHistoryItem,
  ) => {
    setCopiedItemId(null);
    setCopyErrorItemId(null);

    onUse(item);
  };

  const handleRemove = (
    id: string,
  ) => {
    if (
      copiedItemId === id
    ) {
      setCopiedItemId(null);
    }

    if (
      copyErrorItemId === id
    ) {
      setCopyErrorItemId(null);
    }

    onRemove(id);
  };

  const handleClear = () => {
    setCopiedItemId(null);
    setCopyErrorItemId(null);

    onClear();
  };

  return (
    <section
      aria-labelledby="slug-history-heading"
      className="overflow-hidden rounded-3xl border border-gray-200 bg-white shadow-sm"
    >
      <div className="border-b border-gray-200 p-5 sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-blue-700">
              Recent results
            </p>

            <h2
              id="slug-history-heading"
              className="mt-1 text-lg font-semibold text-gray-950"
            >
              Slug history
            </h2>

            <p className="mt-1 max-w-2xl text-sm leading-6 text-gray-600">
              Reuse, copy or remove slugs generated
              during the current browser session.
            </p>
          </div>

          <button
            type="button"
            onClick={
              handleClear
            }
            disabled={
              disabled ||
              history.length === 0
            }
            className="inline-flex min-h-10 shrink-0 items-center justify-center rounded-xl border border-gray-300 bg-white px-4 py-2 text-sm font-semibold text-gray-700 transition hover:border-red-300 hover:bg-red-50 hover:text-red-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Clear history
          </button>
        </div>
      </div>

      <div className="p-5 sm:p-6">
        {history.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-gray-300 bg-gray-50 px-5 py-8 text-center">
            <p className="text-sm font-semibold text-gray-900">
              No recent slugs
            </p>

            <p className="mt-2 text-sm leading-6 text-gray-600">
              Successfully generated slugs will appear
              here during this session.
            </p>
          </div>
        ) : (
          <ul className="space-y-3">
            {history.map(
              (item) => (
                <li
                  key={item.id}
                  className="rounded-2xl border border-gray-200 bg-gray-50 p-4"
                >
                  <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                    <div className="min-w-0">
                      <p className="break-all font-mono text-sm font-semibold leading-6 text-blue-700">
                        {item.slug}
                      </p>

                      <p className="mt-2 line-clamp-2 text-sm leading-6 text-gray-600">
                        {item.input}
                      </p>

                      <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-gray-500">
                        <span className="rounded-full border border-gray-200 bg-white px-2.5 py-1">
                          Separator:{" "}
                          <span className="font-mono">
                            {item.separator}
                          </span>
                        </span>

                        <span>
                          {formatGeneratedTime(
                            item.generatedAt,
                          )}
                        </span>
                      </div>
                    </div>

                    <div className="flex shrink-0 flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          handleUse(
                            item,
                          );
                        }}
                        disabled={disabled}
                        className="inline-flex min-h-9 items-center justify-center rounded-lg bg-blue-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:bg-blue-300"
                      >
                        Use
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          void handleCopy(
                            item,
                          );
                        }}
                        disabled={disabled}
                        className="inline-flex min-h-9 items-center justify-center rounded-lg border border-blue-200 bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-700 transition hover:border-blue-300 hover:bg-blue-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {copiedItemId ===
                        item.id
                          ? "Copied"
                          : copyErrorItemId ===
                              item.id
                            ? "Failed"
                            : "Copy"}
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          handleRemove(
                            item.id,
                          );
                        }}
                        disabled={disabled}
                        aria-label={`Remove ${item.slug} from history`}
                        className="inline-flex min-h-9 items-center justify-center rounded-lg border border-gray-300 bg-white px-3 py-2 text-xs font-semibold text-gray-700 transition hover:border-red-300 hover:bg-red-50 hover:text-red-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                </li>
              ),
            )}
          </ul>
        )}
      </div>
    </section>
  );
}