"use client";

import Link from "next/link";
import {
  useMemo,
  useState,
} from "react";

import { UniversalFileConverter } from "@/components/file-converter";
import { fileConverterCategories } from "@/data/file-converter-catalog";
import {
  directoryTools,
  toolSegments,
} from "@/data/tool-segments";

const formatTools =
  fileConverterCategories.flatMap(
    (category) =>
      category.formats.map((format) => ({
        title: `${format.label} Converter`,
        description: `${category.name} input format · convert to available outputs`,
        href: `/converter/file-converter/${category.slug}/${format.extension}`,
      })),
  );

const searchableTools = Array.from(
  new Map(
    [
      ...directoryTools,
      ...formatTools,
    ].map((tool) => [tool.href, tool]),
  ).values(),
);

const popularConversions = [
  {
    label: "PNG to JPG",
    href: "/converter/file-converter/image/png",
  },
  {
    label: "MP4 to MP3",
    href: "/converter/file-converter/video/mp4",
  },
  {
    label: "DOCX to PDF",
    href: "/converter/file-converter/document/docx",
  },
  {
    label: "PDF to Word",
    href: "/pdf-tools/pdf-to-word",
  },
  {
    label: "SVG to PNG",
    href: "/converter/file-converter/vector/svg",
  },
] as const;

export default function Hero() {
  const [query, setQuery] = useState("");
  const normalized =
    query.trim().toLocaleLowerCase();

  const results = useMemo(() => {
    if (!normalized) {
      return [];
    }

    return searchableTools
      .filter((tool) =>
        `${tool.title} ${tool.description}`
          .toLocaleLowerCase()
          .includes(normalized),
      )
      .slice(0, 8);
  }, [normalized]);

  return (
    <section className="overflow-hidden bg-slate-950 text-white">
      <div className="relative mx-auto max-w-7xl px-6 pb-20 pt-16 sm:pt-24">
        <div
          aria-hidden="true"
          className="absolute -right-40 -top-40 h-96 w-96 rounded-full bg-blue-600/30 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="absolute -left-48 top-64 h-96 w-96 rounded-full bg-violet-600/20 blur-3xl"
        />

        <div className="relative mx-auto max-w-4xl text-center">
          <p className="text-sm font-black uppercase tracking-[0.24em] text-blue-300">
            One workspace · every format
          </p>
          <h1 className="mt-6 text-4xl font-black tracking-tight sm:text-6xl lg:text-7xl">
            Convert files without hunting through pages.
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg leading-8 text-slate-300">
            Upload once. AM Converter Tools detects the format, loads supported
            outputs, processes locally, and keeps every important action close.
          </p>

          <div className="mt-8 flex flex-wrap justify-center gap-2">
            {toolSegments.map((segment) => (
              <Link
                key={segment.slug}
                href={segment.href}
                className="rounded-full border border-white/15 bg-white/5 px-4 py-2 text-sm font-bold text-slate-200 transition hover:border-blue-400 hover:bg-blue-500/10 hover:text-white"
              >
                {segment.name}
              </Link>
            ))}
          </div>
        </div>

        <div className="relative mx-auto mt-12 max-w-5xl text-slate-950">
          <UniversalFileConverter />
        </div>

        <div className="relative mx-auto mt-10 max-w-5xl">
          <div className="relative">
            <label
              htmlFor="global-tool-search"
              className="sr-only"
            >
              Search every AM Converter Tools tool and format
            </label>
            <input
              id="global-tool-search"
              type="search"
              value={query}
              onChange={(event) =>
                setQuery(event.target.value)
              }
              placeholder={`Search ${searchableTools.length} tools and format converters…`}
              autoComplete="off"
              className="h-14 w-full rounded-2xl border border-white/15 bg-white/10 px-5 text-white outline-none backdrop-blur placeholder:text-slate-400 focus:border-blue-400 focus:ring-4 focus:ring-blue-500/20"
            />

            {normalized ? (
              <div className="absolute inset-x-0 top-full z-30 mt-2 overflow-hidden rounded-2xl border border-slate-200 bg-white p-2 text-slate-950 shadow-2xl">
                {results.length ? (
                  <ul className="grid sm:grid-cols-2">
                    {results.map((tool) => (
                      <li key={tool.href}>
                        <Link
                          href={tool.href}
                          className="block rounded-xl px-4 py-3 hover:bg-blue-50"
                        >
                          <span className="font-bold">
                            {tool.title}
                          </span>
                          <span className="mt-1 block text-xs leading-5 text-slate-500">
                            {tool.description}
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="px-4 py-3 text-sm text-slate-600">
                    No matching tool or format found.
                  </p>
                )}
              </div>
            ) : null}
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-center gap-2 text-sm">
            <span className="font-semibold text-slate-400">
              Popular:
            </span>
            {popularConversions.map(
              (conversion) => (
                <Link
                  key={conversion.label}
                  href={conversion.href}
                  className="rounded-full bg-white/10 px-3 py-1.5 font-semibold text-slate-200 hover:bg-white/15 hover:text-white"
                >
                  {conversion.label}
                </Link>
              ),
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
