"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

function countGraphemes(value: string): number {
  if (
    typeof Intl !== "undefined" &&
    typeof Intl.Segmenter === "function"
  ) {
    const segmenter = new Intl.Segmenter(undefined, {
      granularity: "grapheme",
    });

    return Array.from(segmenter.segment(value)).length;
  }

  return Array.from(value).length;
}

function countWords(value: string): number {
  const normalizedValue = value.trim();

  return normalizedValue ? normalizedValue.split(/\s+/u).length : 0;
}

export default function CharacterCounterPage() {
  const [text, setText] = useState("");

  const statistics = useMemo(
    () => ({
      characters: countGraphemes(text),
      charactersWithoutWhitespace: countGraphemes(
        text.replace(/\s/gu, ""),
      ),
      words: countWords(text),
      lines: text.length === 0 ? 0 : text.split(/\r\n?|\n/u).length,
    }),
    [text],
  );

  return (
    <main className="bg-gray-50">
      <section className="border-b border-gray-200 bg-white">
        <div className="mx-auto max-w-5xl px-6 py-12 sm:py-16">
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-2 text-sm text-gray-600"
          >
            <Link
              href="/"
              className="font-medium transition hover:text-blue-700"
            >
              Home
            </Link>

            <span aria-hidden="true">/</span>

            <Link
              href="/text-tools"
              className="font-medium transition hover:text-blue-700"
            >
              Text Tools
            </Link>

            <span aria-hidden="true">/</span>

            <span
              aria-current="page"
              className="font-semibold text-gray-950"
            >
              Character Counter
            </span>
          </nav>

          <div className="mt-10 text-center">
            <p className="text-sm font-semibold uppercase tracking-wider text-blue-600">
              Text Tools
            </p>

            <h1 className="mt-3 text-3xl font-bold tracking-tight text-gray-950 sm:text-4xl">
              Character Counter
            </h1>

            <p className="mx-auto mt-4 max-w-2xl text-base leading-7 text-gray-600 sm:text-lg">
              Count visible characters, characters without whitespace,
              words, and lines as you type. Emoji and combined Unicode
              characters are counted as a single visible character when
              supported by your browser.
            </p>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-6 py-12">
        <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <label
              htmlFor="character-counter-input"
              className="text-lg font-semibold text-gray-950"
            >
              Enter or paste text
            </label>

            <button
              type="button"
              onClick={() => setText("")}
              disabled={text.length === 0}
              className="inline-flex min-h-10 items-center justify-center rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-semibold text-gray-700 transition hover:bg-gray-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Clear
            </button>
          </div>

          <textarea
            id="character-counter-input"
            value={text}
            onChange={(event) => setText(event.target.value)}
            placeholder="Start typing or paste your text here..."
            rows={12}
            autoFocus
            className="mt-4 w-full resize-y rounded-xl border border-gray-300 bg-white px-4 py-4 text-base leading-7 text-gray-950 outline-none transition placeholder:text-gray-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
          />
        </div>

        <section
          aria-labelledby="character-statistics-heading"
          aria-live="polite"
          className="mt-8"
        >
          <h2
            id="character-statistics-heading"
            className="sr-only"
          >
            Text statistics
          </h2>

          <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                label: "Characters",
                value: statistics.characters,
              },
              {
                label: "Without whitespace",
                value: statistics.charactersWithoutWhitespace,
              },
              {
                label: "Words",
                value: statistics.words,
              },
              {
                label: "Lines",
                value: statistics.lines,
              },
            ].map((item) => (
              <div
                key={item.label}
                className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm"
              >
                <dt className="text-sm font-medium text-gray-600">
                  {item.label}
                </dt>

                <dd className="mt-2 text-3xl font-bold text-blue-700">
                  {item.value.toLocaleString()}
                </dd>
              </div>
            ))}
          </dl>
        </section>
      </section>
    </main>
  );
}
