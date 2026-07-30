"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

import { converterTools } from "@/data/converter-tools";
import { imageTools } from "@/data/image-tools";
import { pdfTools } from "@/data/pdf-tools";
import { qrTools } from "@/data/qr-tools";
import { seoTools } from "@/data/seo-tools";
import { textTools } from "@/data/text-tools";
import { TOOL_CATEGORY_COUNT } from "@/data/tool-counts";

const popularTools = [
  {
    title: "Image Compressor",
    href: "/image-tools/image-compressor",
  },
  {
    title: "PDF Merge",
    href: "/pdf-tools/pdf-merge",
  },
  {
    title: "QR Generator",
    href: "/qr-tools/qr-code-generator",
  },
  {
    title: "Password Generator",
    href: "/text-tools/password-generator",
  },
  {
    title: "JSON Formatter",
    href: "/text-tools/json-formatter",
  },
  {
    title: "Meta Tag Generator",
    href: "/seo-tools/meta-tag-generator",
  },
] as const;

const searchableTools = [
  ...imageTools,
  ...pdfTools,
  ...qrTools,
  ...converterTools,
  ...textTools,
  ...seoTools,
];

export default function Hero() {
  const [searchQuery, setSearchQuery] = useState("");

  const normalizedSearchQuery = searchQuery.trim().toLocaleLowerCase();

  const searchResults = useMemo(() => {
    if (!normalizedSearchQuery) {
      return [];
    }

    return searchableTools
      .filter((tool) => {
        const searchableText =
          `${tool.title} ${tool.description}`.toLocaleLowerCase();

        return searchableText.includes(normalizedSearchQuery);
      })
      .slice(0, 6);
  }, [normalizedSearchQuery]);

  const isShowingSearchResults = normalizedSearchQuery.length > 0;

  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-blue-50 via-white to-indigo-100">
      <div className="mx-auto grid max-w-7xl items-center gap-16 px-6 py-20 lg:grid-cols-2">

        {/* Left Content */}

        <div>

          <span className="inline-flex items-center rounded-full bg-blue-100 px-4 py-2 text-sm font-semibold text-blue-700">
            ✨ {searchableTools.length} Free Online Tools
          </span>

          <h1 className="mt-8 text-5xl font-extrabold leading-tight tracking-tight text-gray-900 md:text-6xl">
            Convert,
            <br />
            Compress,
            <br />
            Generate &
            <span className="text-blue-600"> Optimize</span>
          </h1>

          <p className="mt-8 max-w-xl text-lg leading-8 text-gray-600">
            Fast, secure and completely free online tools for Images,
            PDFs, QR Codes, SEO, Text Utilities and much more —
            all in one modern platform.
          </p>

          {/* Search */}

          <div
            role="search"
            aria-label="Search ConverterHub tools"
            className="relative mt-10"
          >
            <label
              htmlFor="home-tool-search"
              className="sr-only"
            >
              Search ConverterHub tools
            </label>

            <div className="flex h-14 items-center rounded-2xl border border-gray-200 bg-white px-5 shadow-lg">

              <span
                aria-hidden="true"
                className="mr-3 text-xl"
              >
                🔍
              </span>

              <input
                id="home-tool-search"
                type="search"
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                placeholder="Search tools..."
                autoComplete="off"
                aria-controls="home-tool-search-results"
                aria-describedby="home-tool-search-status"
                className="w-full bg-transparent text-gray-700 outline-none placeholder:text-gray-400"
              />

            </div>

            <p
              id="home-tool-search-status"
              aria-live="polite"
              className="sr-only"
            >
              {isShowingSearchResults
                ? `${searchResults.length} matching ${
                    searchResults.length === 1 ? "tool" : "tools"
                  } found.`
                : "Enter a tool name or description to search."}
            </p>

            {isShowingSearchResults && (
              <div
                id="home-tool-search-results"
                className="absolute inset-x-0 top-full z-20 mt-2 overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-xl"
              >
                {searchResults.length > 0 ? (
                  <ul className="divide-y divide-gray-100">
                    {searchResults.map((tool) => (
                      <li key={tool.href}>
                        <Link
                          href={tool.href}
                          className="block px-5 py-4 transition hover:bg-blue-50 focus-visible:bg-blue-50 focus-visible:outline-none"
                        >
                          <span className="block font-semibold text-gray-900">
                            {tool.title}
                          </span>

                          <span className="mt-1 block text-sm text-gray-600">
                            {tool.description}
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="px-5 py-4 text-sm text-gray-600">
                    No matching tools found. Try a different keyword.
                  </p>
                )}
              </div>
            )}
          </div>

          {/* Popular Tools */}

          <div className="mt-10">

            <p className="mb-4 text-sm font-semibold uppercase tracking-wide text-gray-500">
              Popular Tools
            </p>

            <div className="flex flex-wrap gap-3">

              {popularTools.map((tool) => (
                <Link
                  key={tool.href}
                  href={tool.href}
                  className="rounded-full border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-gray-700 shadow-sm transition hover:border-blue-500 hover:text-blue-600"
                >
                  {tool.title}
                </Link>
              ))}

            </div>

          </div>

          {/* Buttons */}

          <div className="mt-10 flex flex-wrap gap-4">

            <Link
              href="#tool-categories"
              className="rounded-xl bg-blue-600 px-7 py-4 font-semibold text-white transition hover:bg-blue-700"
            >
              Explore Tools
            </Link>

            <Link
              href="#about"
              className="rounded-xl border border-gray-300 bg-white px-7 py-4 font-semibold text-gray-700 transition hover:bg-gray-100"
            >
              Learn More
            </Link>

          </div> 
</div>

        {/* Right Content */}

        <div className="relative">

          <div className="absolute -left-8 -top-8 h-40 w-40 rounded-full bg-blue-200/40 blur-3xl" />
          <div className="absolute -bottom-8 -right-8 h-48 w-48 rounded-full bg-indigo-300/30 blur-3xl" />

          <div className="relative rounded-[32px] border border-white/60 bg-white/90 p-8 shadow-2xl backdrop-blur">

            <div className="flex items-center justify-between">

              <div>
                <p className="text-sm font-medium text-gray-500">
                  ConverterHub
                </p>

                <h3 className="mt-2 text-2xl font-bold text-gray-900">
                  Dashboard
                </h3>
              </div>

              <div className="rounded-2xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white">
                Online
              </div>

            </div>

            <div className="mt-8 grid grid-cols-2 gap-4">

              <div className="rounded-2xl bg-blue-50 p-5">
                <p className="text-sm text-gray-500">
                  Online Tools
                </p>

                <h4 className="mt-2 text-3xl font-bold text-blue-700">
                  {searchableTools.length}
                </h4>
              </div>

              <div className="rounded-2xl bg-green-50 p-5">
                <p className="text-sm text-gray-500">
                  Status
                </p>

                <h4 className="mt-2 text-3xl font-bold text-green-600">
                  Fast
                </h4>
              </div>

              <div className="rounded-2xl bg-purple-50 p-5">
                <p className="text-sm text-gray-500">
                  Security
                </p>

                <h4 className="mt-2 text-3xl font-bold text-purple-600">
                  Secure
                </h4>
              </div>

              <div className="rounded-2xl bg-orange-50 p-5">
                <p className="text-sm text-gray-500">
                  Access
                </p>

                <h4 className="mt-2 text-3xl font-bold text-orange-600">
                  Free
                </h4>
              </div>

            </div>

            <div className="mt-8 rounded-2xl border border-gray-100 bg-gray-50 p-6">

              <h4 className="text-lg font-semibold text-gray-900">
                Popular Categories
              </h4>

              <div className="mt-5 flex flex-wrap gap-3">

                <span className="rounded-full bg-blue-100 px-4 py-2 text-sm font-medium text-blue-700">
                  🖼️ Image
                </span>

                <span className="rounded-full bg-red-100 px-4 py-2 text-sm font-medium text-red-700">
                  📄 PDF
                </span>

                <span className="rounded-full bg-green-100 px-4 py-2 text-sm font-medium text-green-700">
                  📱 QR
                </span>

                <span className="rounded-full bg-purple-100 px-4 py-2 text-sm font-medium text-purple-700">
                  📝 Text
                </span>

                <span className="rounded-full bg-orange-100 px-4 py-2 text-sm font-medium text-orange-700">
                  🚀 SEO
                </span>

              </div>

            </div>

          </div>

        </div>

      </div> 
{/* Statistics */}

      <div className="border-t border-gray-200 bg-white/80 backdrop-blur">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-8 px-6 py-10 text-center md:grid-cols-4">

          <div>
            <h3 className="text-4xl font-extrabold text-blue-600">
              {searchableTools.length}
            </h3>

            <p className="mt-2 text-gray-600">
              Available Tools
            </p>
          </div>

          <div>
            <h3 className="text-4xl font-extrabold text-blue-600">
              {TOOL_CATEGORY_COUNT}
            </h3>

            <p className="mt-2 text-gray-600">
              Tool Categories
            </p>
          </div>

          <div>
            <h3 className="text-4xl font-extrabold text-blue-600">
              Local
            </h3>

            <p className="mt-2 text-gray-600">
              File Processing
            </p>
          </div>

          <div>
            <h3 className="text-4xl font-extrabold text-blue-600">
              No
            </h3>

            <p className="mt-2 text-gray-600">
              Account Required
            </p>
          </div>

        </div>
      </div>

    </section>
  );
}
