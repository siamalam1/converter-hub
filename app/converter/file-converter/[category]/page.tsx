import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { FormatGrid } from "@/components/file-converter";
import {
  fileConverterCategories,
  getFileConverterCategory,
} from "@/data/file-converter-catalog";
import { createPageMetadata } from "@/lib/page-metadata";

type CategoryPageProps = {
  params: Promise<{
    category: string;
  }>;
};

export function generateStaticParams() {
  return fileConverterCategories.map(
    (category) => ({
      category: category.slug,
    }),
  );
}

export async function generateMetadata({
  params,
}: CategoryPageProps): Promise<Metadata> {
  const { category: categorySlug } =
    await params;
  const category =
    getFileConverterCategory(
      categorySlug,
    );

  if (!category) {
    return {};
  }

  return createPageMetadata({
    title: `${category.name} Converters — Convert ${category.formats.length} File Formats`,
    description: `${category.description} Choose from ${category.formats.length} dedicated ${category.name.toLowerCase()} input-format converters.`,
    path: `/converter/file-converter/${category.slug}`,
  });
}

export default async function FileConverterCategoryPage({
  params,
}: CategoryPageProps) {
  const { category: categorySlug } =
    await params;
  const category =
    getFileConverterCategory(
      categorySlug,
    );

  if (!category) {
    notFound();
  }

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
            href="/converter/file-converter"
            className="font-medium hover:text-blue-700"
          >
            File Converter
          </Link>
          <span aria-hidden="true">/</span>
          <span className="font-semibold text-gray-950">
            {category.name}
          </span>
        </nav>

        <header className="rounded-3xl border border-gray-200 bg-white p-8 shadow-sm sm:p-12">
          <span
            className="text-4xl"
            aria-hidden="true"
          >
            {category.emoji}
          </span>
          <h1 className="mt-5 text-4xl font-bold tracking-tight text-gray-950 sm:text-5xl">
            {category.name} converters
          </h1>
          <p className="mt-5 max-w-3xl text-lg leading-8 text-gray-600">
            {category.description} Each format below opens a dedicated
            converter.
          </p>
        </header>

        <section
          className="mt-12"
          aria-labelledby="available-formats-heading"
        >
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-sm font-bold uppercase tracking-[0.18em] text-blue-700">
                Available converters
              </p>
              <h2
                id="available-formats-heading"
                className="mt-2 text-3xl font-bold text-gray-950"
              >
                Select an input format
              </h2>
            </div>
            <span className="rounded-full bg-blue-100 px-4 py-2 text-sm font-semibold text-blue-800">
              {category.formats.length} formats
            </span>
          </div>

          <div className="mt-8">
            <FormatGrid
              categorySlug={category.slug}
              formats={category.formats}
            />
          </div>
        </section>
      </div>
    </main>
  );
}
