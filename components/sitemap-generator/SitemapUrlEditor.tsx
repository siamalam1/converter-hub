"use client";

import {
  useId,
} from "react";

import {
  SITEMAP_CHANGE_FREQUENCY_OPTIONS,
  SITEMAP_MAX_NOTE_LENGTH,
  SITEMAP_MAX_URL_LENGTH,
  SITEMAP_PRIORITY_OPTIONS,
} from "@/lib/seo/sitemap-generator-constants";

import type {
  SitemapChangeFrequency,
  SitemapUrlEntry,
} from "@/lib/seo/sitemap-generator-types";

type SitemapUrlEditorProps = {
  entry: SitemapUrlEntry;
  entryNumber: number;
  onEntryChange: (
    nextEntry: SitemapUrlEntry,
  ) => void;
  onRemove: () => void;
  onDuplicate: () => void;
  canRemove?: boolean;
  disabled?: boolean;
};

export default function SitemapUrlEditor({
  entry,
  entryNumber,
  onEntryChange,
  onRemove,
  onDuplicate,
  canRemove = true,
  disabled = false,
}: SitemapUrlEditorProps) {
  const componentId =
    useId();

  const urlInputId =
    `${componentId}-url`;

  const lastModifiedInputId =
    `${componentId}-last-modified`;

  const changeFrequencyInputId =
    `${componentId}-change-frequency`;

  const priorityInputId =
    `${componentId}-priority`;

  const noteInputId =
    `${componentId}-note`;

  const handleUrlChange = (
    value: string,
  ) => {
    onEntryChange({
      ...entry,
      url:
        value.slice(
          0,
          SITEMAP_MAX_URL_LENGTH,
        ),
    });
  };

  const handleLastModifiedChange = (
    value: string,
  ) => {
    onEntryChange({
      ...entry,
      lastModified:
        value,
    });
  };

  const handleChangeFrequencyChange = (
    value: string,
  ) => {
    onEntryChange({
      ...entry,
      changeFrequency:
        value as SitemapChangeFrequency,
    });
  };

  const handlePriorityChange = (
    value: string,
  ) => {
    onEntryChange({
      ...entry,
      priority:
        value,
    });
  };

  const handleNoteChange = (
    value: string,
  ) => {
    onEntryChange({
      ...entry,
      note:
        value.slice(
          0,
          SITEMAP_MAX_NOTE_LENGTH,
        ),
    });
  };

  const trimmedUrl =
    entry.url.trim();

  const displayTitle =
    entry.note.trim() ||
    trimmedUrl ||
    `URL entry ${entryNumber}`;

  return (
    <article className="overflow-hidden rounded-3xl border border-gray-200 bg-white shadow-sm">
      <header className="border-b border-gray-200 bg-gray-50 p-5 sm:p-6">
        <div className="flex flex-col gap-5 xl:flex-row xl:items-start xl:justify-between">
          <div className="flex min-w-0 items-start gap-4">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-blue-100 text-sm font-bold text-blue-700">
              {entryNumber}
            </div>

            <div className="min-w-0">
              <p className="text-xs font-semibold uppercase tracking-wide text-blue-700">
                Sitemap URL
              </p>

              <h3 className="mt-1 truncate text-lg font-semibold text-gray-950">
                {displayTitle}
              </h3>

              <p className="mt-1 text-sm leading-6 text-gray-600">
                Configure the canonical page
                URL and its optional Sitemap
                metadata.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={onDuplicate}
              disabled={disabled}
              className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border border-blue-200 bg-white px-4 py-2 text-sm font-semibold text-blue-700 transition hover:border-blue-300 hover:bg-blue-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <span aria-hidden="true">
                ⧉
              </span>

              Duplicate
            </button>

            <button
              type="button"
              onClick={onRemove}
              disabled={
                disabled ||
                !canRemove
              }
              className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border border-red-200 bg-white px-4 py-2 text-sm font-semibold text-red-700 transition hover:border-red-300 hover:bg-red-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <span aria-hidden="true">
                🗑️
              </span>

              Remove
            </button>
          </div>
        </div>
      </header>

      <div className="space-y-6 p-5 sm:p-6">
        <div>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label
              htmlFor={urlInputId}
              className="text-sm font-semibold text-gray-900"
            >
              Page URL
            </label>

            <span className="text-xs tabular-nums text-gray-500">
              {entry.url.length.toLocaleString()}
              /
              {SITEMAP_MAX_URL_LENGTH.toLocaleString()}
            </span>
          </div>

          <input
            id={urlInputId}
            type="url"
            inputMode="url"
            value={entry.url}
            onChange={(event) => {
              handleUrlChange(
                event.target.value,
              );
            }}
            disabled={disabled}
            maxLength={
              SITEMAP_MAX_URL_LENGTH
            }
            placeholder="https://example.com/page"
            autoComplete="url"
            spellCheck={false}
            className="mt-2 min-h-12 w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm text-gray-950 shadow-sm outline-none transition placeholder:text-gray-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-100 disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-500"
          />

          <p className="mt-2 text-xs leading-5 text-gray-500">
            Enter an absolute HTTP or HTTPS
            canonical URL. Query parameters
            will be XML-escaped automatically.
          </p>
        </div>

        <div className="grid gap-5 lg:grid-cols-3">
          <div>
            <label
              htmlFor={
                lastModifiedInputId
              }
              className="text-sm font-semibold text-gray-900"
            >
              Last modified
            </label>

            <input
              id={
                lastModifiedInputId
              }
              type="date"
              value={
                entry.lastModified
              }
              onChange={(event) => {
                handleLastModifiedChange(
                  event.target.value,
                );
              }}
              disabled={disabled}
              className="mt-2 min-h-12 w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm text-gray-950 shadow-sm outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100 disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-500"
            />

            <p className="mt-2 text-xs leading-5 text-gray-500">
              Leave empty to use the global
              default date.
            </p>
          </div>

          <div>
            <label
              htmlFor={
                changeFrequencyInputId
              }
              className="text-sm font-semibold text-gray-900"
            >
              Change frequency
            </label>

            <select
              id={
                changeFrequencyInputId
              }
              value={
                entry.changeFrequency
              }
              onChange={(event) => {
                handleChangeFrequencyChange(
                  event.target.value,
                );
              }}
              disabled={disabled}
              className="mt-2 min-h-12 w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm text-gray-950 shadow-sm outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100 disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-500"
            >
              {SITEMAP_CHANGE_FREQUENCY_OPTIONS.map(
                (option) => (
                  <option
                    key={
                      option.value ||
                      "default"
                    }
                    value={
                      option.value
                    }
                  >
                    {option.label}
                  </option>
                ),
              )}
            </select>

            <p className="mt-2 text-xs leading-5 text-gray-500">
              A crawl hint, not a guarantee
              that search engines will revisit
              the page at this frequency.
            </p>
          </div>

          <div>
            <label
              htmlFor={
                priorityInputId
              }
              className="text-sm font-semibold text-gray-900"
            >
              Priority
            </label>

            <select
              id={
                priorityInputId
              }
              value={
                entry.priority
              }
              onChange={(event) => {
                handlePriorityChange(
                  event.target.value,
                );
              }}
              disabled={disabled}
              className="mt-2 min-h-12 w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm text-gray-950 shadow-sm outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100 disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-500"
            >
              {SITEMAP_PRIORITY_OPTIONS.map(
                (option) => (
                  <option
                    key={
                      option.value ||
                      "default"
                    }
                    value={
                      option.value
                    }
                  >
                    {option.label}
                  </option>
                ),
              )}
            </select>

            <p className="mt-2 text-xs leading-5 text-gray-500">
              Relative importance compared
              with other pages in this
              Sitemap.
            </p>
          </div>
        </div>

        <div>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label
              htmlFor={noteInputId}
              className="text-sm font-semibold text-gray-900"
            >
              Internal note
            </label>

            <span className="text-xs tabular-nums text-gray-500">
              {entry.note.length.toLocaleString()}
              /
              {SITEMAP_MAX_NOTE_LENGTH.toLocaleString()}
            </span>
          </div>

          <textarea
            id={noteInputId}
            value={entry.note}
            onChange={(event) => {
              handleNoteChange(
                event.target.value,
              );
            }}
            disabled={disabled}
            maxLength={
              SITEMAP_MAX_NOTE_LENGTH
            }
            rows={3}
            placeholder="Example: Homepage, About page, Product category..."
            className="mt-2 w-full resize-y rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm leading-6 text-gray-950 shadow-sm outline-none transition placeholder:text-gray-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-100 disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-500"
          />

          <p className="mt-2 text-xs leading-5 text-gray-500">
            Notes help organize the editor but
            are not included in the generated
            XML file.
          </p>
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          <div className="rounded-xl border border-gray-200 bg-gray-50 px-4 py-3">
            <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
              URL status
            </p>

            <p className="mt-1 text-sm font-semibold text-gray-900">
              {trimmedUrl
                ? "Value entered"
                : "Waiting for URL"}
            </p>
          </div>

          <div className="rounded-xl border border-gray-200 bg-gray-50 px-4 py-3">
            <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
              Change frequency
            </p>

            <p className="mt-1 text-sm font-semibold capitalize text-gray-900">
              {entry.changeFrequency ||
                "Global default"}
            </p>
          </div>

          <div className="rounded-xl border border-gray-200 bg-gray-50 px-4 py-3">
            <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
              Priority
            </p>

            <p className="mt-1 text-sm font-semibold text-gray-900">
              {entry.priority ||
                "Global default"}
            </p>
          </div>
        </div>
      </div>
    </article>
  );
}