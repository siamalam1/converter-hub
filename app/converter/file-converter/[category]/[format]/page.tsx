import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { FileConverter } from "@/components/file-converter";
import {
  fileConverterCategories,
  getFileConverterCategory,
  getFileConverterFormat,
} from "@/data/file-converter-catalog";
import { createPageMetadata } from "@/lib/page-metadata";
import { getFormatSeo } from "@/lib/file-converter/format-seo";

type FormatPageProps = {
  params: Promise<{
    category: string;
    format: string;
  }>;
};

export function generateStaticParams() {
  return fileConverterCategories.flatMap(
    (category) =>
      category.formats.map((format) => ({
        category: category.slug,
        format: format.extension,
      })),
  );
}

export async function generateMetadata({
  params,
}: FormatPageProps): Promise<Metadata> {
  const {
    category: categorySlug,
    format: extension,
  } = await params;
  const category =
    getFileConverterCategory(
      categorySlug,
    );
  const format = getFileConverterFormat(
    categorySlug,
    extension,
  );

  if (!category || !format) {
    return {};
  }

  const seo = getFormatSeo(category, format);
  return createPageMetadata({
    title: seo.title,
    description: seo.description,
    path: `/converter/file-converter/${category.slug}/${format.extension}`,
  });
}

export default async function FileConverterFormatPage({
  params,
}: FormatPageProps) {
  const {
    category: categorySlug,
    format: extension,
  } = await params;
  const category =
    getFileConverterCategory(
      categorySlug,
    );
  const format = getFileConverterFormat(
    categorySlug,
    extension,
  );

  if (!category || !format) {
    notFound();
  }
  const seo = getFormatSeo(category, format);
  const relatedFormats = category.formats.filter((candidate) => candidate.extension !== format.extension).slice(0, 8);
  const structuredData = { "@context": "https://schema.org", "@type": "WebApplication", name: `${format.label} Converter`, applicationCategory: "UtilitiesApplication", operatingSystem: "Web, Android, iOS", description: seo.description, offers: { "@type": "Offer", price: "0", priceCurrency: "USD" } };

  return (
    <main className="bg-gray-50">
      <div className="mx-auto max-w-5xl px-6 py-12">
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
          <Link
            href={`/converter/file-converter/${category.slug}`}
            className="font-medium hover:text-blue-700"
          >
            {category.name}
          </Link>
          <span aria-hidden="true">/</span>
          <span className="font-semibold text-gray-950">
            {format.label}
          </span>
        </nav>

        <header className="mb-10 text-center">
          <span
            className="text-5xl"
            aria-hidden="true"
          >
            {category.emoji}
          </span>
          <h1 className="mt-5 text-4xl font-bold tracking-tight text-gray-950 sm:text-5xl">
            {format.label} converter
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-lg leading-8 text-gray-600">
            {seo.intro}
          </p>
        </header>

        <FileConverter
          category={category.slug}
          categoryName={category.name}
          inputFormat={format.extension}
          inputLabel={format.label}
        />

        <section className="mt-10 grid gap-5 sm:grid-cols-3">
          {[
            {
              title: "Private by design",
              text: "Files stay on this self-hosted AM Converter Tools server and are never sent to a conversion provider.",
            },
            {
              title: "Validated inputs",
              text: "File type, size, conversion pair, and job access are checked before processing.",
            },
            {
              title: "Temporary results",
              text: "Temporary input and converted files are automatically deleted after one hour.",
            },
          ].map((item) => (
            <article
              key={item.title}
              className="rounded-2xl border border-gray-200 bg-white p-5"
            >
              <h2 className="font-bold text-gray-950">
                {item.title}
              </h2>
              <p className="mt-2 text-sm leading-6 text-gray-600">
                {item.text}
              </p>
            </article>
          ))}
        </section>

        <section className="mt-10 rounded-2xl border border-gray-200 bg-white p-6">
          <h2 className="text-2xl font-bold text-gray-950">More {category.name.toLowerCase()} converters</h2>
          <p className="mt-2 text-gray-600">Continue with another input format from the same shared conversion catalog.</p>
          <div className="mt-5 flex flex-wrap gap-2">{relatedFormats.map((related) => <Link key={related.extension} href={`/converter/file-converter/${category.slug}/${related.extension}`} className="rounded-full bg-blue-50 px-4 py-2 text-sm font-bold text-blue-700 hover:bg-blue-100">{related.label} converter</Link>)}</div>
        </section>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, "\\u003c") }} />
      </div>
    </main>
  );
}
