import Link from "next/link";

import { fileConverterCategories } from "@/data/file-converter-catalog";

export default function CategoryCatalog() {
  return (
    <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
      {fileConverterCategories.map(
        (category) => (
          <article
            key={category.slug}
            className="rounded-3xl border border-gray-200 bg-white p-7 shadow-sm"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <span
                  className="text-3xl"
                  aria-hidden="true"
                >
                  {category.emoji}
                </span>
                <h2 className="mt-4 text-2xl font-bold text-gray-950">
                  {category.name} converters
                </h2>
              </div>

              <span className="rounded-full bg-blue-50 px-3 py-1 text-sm font-semibold text-blue-700">
                {category.formats.length} formats
              </span>
            </div>

            <p className="mt-3 leading-7 text-gray-600">
              {category.description}
            </p>

            <div className="mt-5 flex flex-wrap gap-2">
              {category.formats
                .slice(0, 8)
                .map((format) => (
                  <span
                    key={format.extension}
                    className="rounded-lg bg-gray-100 px-2.5 py-1 font-mono text-xs font-semibold text-gray-700"
                  >
                    {format.label}
                  </span>
                ))}
            </div>

            <Link
              href={`/converter/file-converter/${category.slug}`}
              className="mt-7 inline-flex rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white transition hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
            >
              Browse {category.name}
              <span
                className="ml-2"
                aria-hidden="true"
              >
                →
              </span>
            </Link>
          </article>
        ),
      )}
    </div>
  );
}
