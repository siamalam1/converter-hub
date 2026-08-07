import Link from "next/link";

import {
  CategoryCatalog,
  UniversalFileConverter,
} from "@/components/file-converter";
import { fileConverterCategories } from "@/data/file-converter-catalog";
import {
  catalogOnlyInputCount,
  catalogOnlyInputLabels,
} from "@/data/file-converter-support";
import { createPageMetadata } from "@/lib/page-metadata";

export const metadata = createPageMetadata({
  title:
    "Online File Converter — Archive, Media, Document & More",
  description:
    "Browse dedicated converters for archive, CAD, ebook, image, spreadsheet, video, audio, document, font, presentation, and vector formats.",
  path: "/converter/file-converter",
});

const totalFormats =
  fileConverterCategories.reduce(
    (total, category) =>
      total + category.formats.length,
    0,
  );

export default function FileConverterPage() {
  return (
    <main className="bg-gray-50">
      <div className="mx-auto max-w-7xl px-6 py-12">
        <nav
          aria-label="Breadcrumb"
          className="mb-8 flex flex-wrap items-center gap-2 text-sm text-gray-600"
        >
          <Link
            href="/"
            className="font-medium hover:text-blue-700"
          >
            Home
          </Link>
          <span aria-hidden="true">/</span>
          <Link
            href="/converter"
            className="font-medium hover:text-blue-700"
          >
            Converter
          </Link>
          <span aria-hidden="true">/</span>
          <span className="font-semibold text-gray-950">
            File Converter
          </span>
        </nav>

        <header className="rounded-3xl bg-gradient-to-br from-blue-700 via-indigo-700 to-violet-700 px-7 py-12 text-white shadow-xl sm:px-12">
          <p className="text-sm font-bold uppercase tracking-[0.2em] text-blue-100">
            {fileConverterCategories.length} categories · {totalFormats}{" "}
            input formats
          </p>
          <h1 className="mt-4 max-w-4xl text-4xl font-bold tracking-tight sm:text-5xl">
            File converters for every workflow
          </h1>
          <p className="mt-5 max-w-3xl text-lg leading-8 text-blue-50">
            Choose a category and input format. Each format opens a
            focused converter with output options supported by the
            engines installed on this AM Converter Tools server.
          </p>
        </header>

        <section className="relative z-10 -mt-7 px-2 sm:px-6">
          <UniversalFileConverter />
        </section>

        <section
          aria-label="Converter coverage"
          className="mt-10 grid gap-4 sm:grid-cols-3"
        >
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <p className="text-3xl font-black text-slate-950">
              {totalFormats}
            </p>
            <p className="mt-1 text-sm font-semibold text-slate-600">
              searchable input formats
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <p className="text-3xl font-black text-emerald-700">
              {totalFormats - catalogOnlyInputCount}
            </p>
            <p className="mt-1 text-sm font-semibold text-slate-600">
              formats routed to installed engines
            </p>
          </div>
          <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5">
            <p className="text-sm font-black text-amber-900">
              Engine-limited catalog entries
            </p>
            <p className="mt-2 text-xs leading-5 text-amber-800">
              {catalogOnlyInputLabels.join(", ")}
            </p>
            <p className="mt-2 text-xs leading-5 text-amber-800">
              Legacy codec compatibility can vary by the installed engine
              version.
            </p>
          </div>
        </section>

        <section
          className="mt-12"
          aria-labelledby="converter-categories-heading"
        >
          <h2
            id="converter-categories-heading"
            className="text-3xl font-bold text-gray-950"
          >
            Available converters
          </h2>
          <p className="mt-3 text-lg text-gray-600">
            Browse every format category or start from the universal
            converter above.
          </p>

          <div className="mt-8">
            <CategoryCatalog />
          </div>
        </section>
      </div>
    </main>
  );
}
