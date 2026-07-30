import type {
  Metadata,
} from "next";

import Link from "next/link";

import {
  SitemapGenerator,
} from "@/components/sitemap-generator";
import { absoluteSiteUrl } from "@/lib/site-url";

const PAGE_URL = absoluteSiteUrl(
  "/seo-tools/sitemap-generator",
);

const PAGE_TITLE =
  "Free XML Sitemap Generator and Validator";

const PAGE_DESCRIPTION =
  "Create, validate, preview, copy and download a custom sitemap.xml file with multiple URLs, lastmod dates, change frequencies, priorities, presets and bulk URL import.";

export const metadata: Metadata = {
  title:
    PAGE_TITLE,

  description:
    PAGE_DESCRIPTION,

  keywords: [
    "sitemap generator",
    "XML sitemap generator",
    "sitemap.xml generator",
    "online sitemap tool",
    "SEO sitemap generator",
    "website sitemap creator",
    "sitemap validator",
    "bulk URL sitemap",
    "lastmod generator",
    "changefreq generator",
  ],

  alternates: {
    canonical:
      PAGE_URL,
  },

  openGraph: {
    title:
      PAGE_TITLE,

    description:
      PAGE_DESCRIPTION,

    url:
      PAGE_URL,

    siteName:
      "ConverterHub",

    type:
      "website",

    locale:
      "en_US",
  },

  twitter: {
    card:
      "summary_large_image",

    title:
      PAGE_TITLE,

    description:
      PAGE_DESCRIPTION,
  },

  robots: {
    index:
      true,

    follow:
      true,
  },
};

const featureItems = [
  {
    icon:
      "🔗",

    title:
      "Multiple URL entries",

    description:
      "Add, edit, duplicate and remove canonical page URLs with individual Sitemap metadata.",
  },
  {
    icon:
      "📥",

    title:
      "Bulk URL import",

    description:
      "Paste URL lists separated by lines, commas or semicolons and automatically reject invalid or duplicate values.",
  },
  {
    icon:
      "📅",

    title:
      "Optional metadata",

    description:
      "Configure lastmod dates, changefreq hints and relative priority values for each page.",
  },
  {
    icon:
      "🔎",

    title:
      "Configuration validation",

    description:
      "Detect invalid URLs, missing values, duplicates, mixed hosts, malformed dates and unsupported priorities.",
  },
  {
    icon:
      "📄",

    title:
      "Live XML preview",

    description:
      "Review normalized, escaped Sitemap XML while editing URLs, metadata and global settings.",
  },
  {
    icon:
      "⬇️",

    title:
      "Copy and download",

    description:
      "Edit the final XML, restore the generated version, copy it or download sitemap.xml.",
  },
] as const;

const usageSteps = [
  {
    number:
      "01",

    title:
      "Choose a preset",

    description:
      "Start with a small business, blog, e-commerce, portfolio, news or custom starter Sitemap.",
  },
  {
    number:
      "02",

    title:
      "Add website URLs",

    description:
      "Enter canonical URLs manually or import many absolute HTTP and HTTPS URLs in bulk.",
  },
  {
    number:
      "03",

    title:
      "Configure metadata",

    description:
      "Set lastmod dates, change frequencies, priorities and global URL normalization options.",
  },
  {
    number:
      "04",

    title:
      "Validate and export",

    description:
      "Review validation results, generate the final XML and download sitemap.xml.",
  },
] as const;

const guideItems = [
  {
    title:
      "Use canonical absolute URLs",

    description:
      "Each Sitemap entry should use the complete preferred HTTP or HTTPS URL for the page.",

    recommendation:
      "Use values such as https://example.com/about instead of relative paths.",
  },
  {
    title:
      "Keep URLs on one hostname",

    description:
      "A Sitemap should normally contain URLs belonging to the same hostname.",

    recommendation:
      "Create separate Sitemap files for different domains or subdomains.",
  },
  {
    title:
      "Use accurate lastmod dates",

    description:
      "The lastmod value should represent a meaningful content update rather than every request or minor rendering change.",

    recommendation:
      "Only include dates that your publishing workflow can maintain accurately.",
  },
  {
    title:
      "Split very large websites",

    description:
      "Large websites may require multiple Sitemap files and a Sitemap index.",

    recommendation:
      "Group URLs by content type, section or publishing workflow when one file becomes too large.",
  },
] as const;

const faqItems = [
  {
    question:
      "What is an XML Sitemap?",

    answer:
      "An XML Sitemap is a structured file that lists canonical website URLs and may include optional metadata such as last modification date, change frequency and priority.",
  },
  {
    question:
      "Where should sitemap.xml be uploaded?",

    answer:
      "It is commonly published at the root of the relevant hostname, such as https://example.com/sitemap.xml.",
  },
  {
    question:
      "Can one Sitemap contain URLs from multiple domains?",

    answer:
      "A Sitemap should normally contain URLs from one hostname. Separate Sitemap files are recommended for different domains or subdomains.",
  },
  {
    question:
      "Are changefreq and priority required?",

    answer:
      "No. The loc element is required for every URL, while lastmod, changefreq and priority are optional.",
  },
  {
    question:
      "Does adding a page to a Sitemap guarantee indexing?",

    answer:
      "No. A Sitemap helps search engines discover URLs, but indexing still depends on crawlability, page quality, canonical signals and search-engine policies.",
  },
  {
    question:
      "How do I connect the Sitemap to robots.txt?",

    answer:
      "After publishing sitemap.xml, add its absolute URL to robots.txt using a Sitemap directive such as Sitemap: https://example.com/sitemap.xml.",
  },
] as const;

const softwareApplicationSchema = {
  "@context":
    "https://schema.org",

  "@type":
    "SoftwareApplication",

  name:
    PAGE_TITLE,

  description:
    PAGE_DESCRIPTION,

  url:
    PAGE_URL,

  applicationCategory:
    "UtilitiesApplication",

  operatingSystem:
    "Any",

  browserRequirements:
    "Requires a modern web browser with JavaScript enabled.",

  offers: {
    "@type":
      "Offer",

    price:
      "0",

    priceCurrency:
      "USD",
  },

  featureList: [
    "Multiple Sitemap URL entries",
    "Bulk URL import",
    "URL validation",
    "Duplicate URL detection",
    "Hostname consistency checks",
    "lastmod generation",
    "changefreq generation",
    "priority generation",
    "Live Sitemap XML preview",
    "Editable XML result",
    "Sitemap XML copy",
    "sitemap.xml download",
  ],
};

const faqSchema = {
  "@context":
    "https://schema.org",

  "@type":
    "FAQPage",

  mainEntity:
    faqItems.map(
      (item) => ({
        "@type":
          "Question",

        name:
          item.question,

        acceptedAnswer: {
          "@type":
            "Answer",

          text:
            item.answer,
        },
      }),
    ),
};

export default function SitemapGeneratorPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html:
            JSON.stringify(
              softwareApplicationSchema,
            ).replace(
              /</gu,
              "\\u003c",
            ),
        }}
      />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html:
            JSON.stringify(
              faqSchema,
            ).replace(
              /</gu,
              "\\u003c",
            ),
        }}
      />

      <main>
        <section className="border-b border-gray-200 bg-white">
          <div className="mx-auto w-full max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
            <nav
              aria-label="Breadcrumb"
              className="flex flex-wrap items-center gap-2 text-sm text-gray-600"
            >
              <Link
                href="/"
                className="font-medium transition hover:text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
              >
                Home
              </Link>

              <span
                aria-hidden="true"
                className="text-gray-400"
              >
                /
              </span>

              <Link
                href="/seo-tools"
                className="font-medium transition hover:text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
              >
                SEO Tools
              </Link>

              <span
                aria-hidden="true"
                className="text-gray-400"
              >
                /
              </span>

              <span
                aria-current="page"
                className="font-semibold text-gray-950"
              >
                Sitemap Generator
              </span>
            </nav>
          </div>
        </section>

        <section className="border-b border-blue-100 bg-linear-to-br from-blue-50 via-white to-cyan-50">
          <div className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
            <div className="mx-auto max-w-4xl text-center">
              <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl border border-blue-200 bg-white text-4xl shadow-sm">
                <span aria-hidden="true">
                  🗺️
                </span>
              </div>

              <p className="mt-6 text-xs font-semibold uppercase tracking-[0.2em] text-blue-700">
                Browser-based SEO tool
              </p>

              <h1 className="mt-3 text-4xl font-bold tracking-tight text-gray-950 sm:text-5xl lg:text-6xl">
                Free XML Sitemap Generator and
                Validator
              </h1>

              <p className="mx-auto mt-5 max-w-3xl text-base leading-8 text-gray-600 sm:text-lg">
                Add canonical website URLs,
                configure optional metadata,
                import URL lists, validate
                errors and download a
                production-ready sitemap.xml
                file.
              </p>

              <div className="mt-8 flex flex-wrap justify-center gap-3">
                <span className="inline-flex min-h-10 items-center justify-center rounded-full border border-blue-200 bg-white px-4 py-2 text-sm font-semibold text-blue-800 shadow-sm">
                  ✓ Bulk URL import
                </span>

                <span className="inline-flex min-h-10 items-center justify-center rounded-full border border-blue-200 bg-white px-4 py-2 text-sm font-semibold text-blue-800 shadow-sm">
                  ✓ Live validation
                </span>

                <span className="inline-flex min-h-10 items-center justify-center rounded-full border border-blue-200 bg-white px-4 py-2 text-sm font-semibold text-blue-800 shadow-sm">
                  ✓ Live XML preview
                </span>

                <span className="inline-flex min-h-10 items-center justify-center rounded-full border border-blue-200 bg-white px-4 py-2 text-sm font-semibold text-blue-800 shadow-sm">
                  ✓ Copy and download
                </span>
              </div>
            </div>
          </div>
        </section>

        <section
          aria-labelledby="sitemap-generator-tool-heading"
          className="bg-gray-50"
        >
          <div className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8 lg:py-16">
            <h2
              id="sitemap-generator-tool-heading"
              className="sr-only"
            >
              Sitemap Generator tool
            </h2>

            <SitemapGenerator />
          </div>
        </section>

        <section className="border-t border-gray-200 bg-white">
          <div className="mx-auto w-full max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
            <div className="mx-auto max-w-3xl text-center">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-blue-700">
                Tool features
              </p>

              <h2 className="mt-3 text-3xl font-bold tracking-tight text-gray-950 sm:text-4xl">
                Build and review Sitemap XML
              </h2>

              <p className="mt-4 text-base leading-7 text-gray-600">
                Use one workflow for URL entry,
                metadata, bulk import,
                validation, preview and export.
              </p>
            </div>

            <div className="mt-10 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
              {featureItems.map(
                (feature) => (
                  <article
                    key={feature.title}
                    className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-md"
                  >
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-2xl">
                      <span aria-hidden="true">
                        {feature.icon}
                      </span>
                    </div>

                    <h3 className="mt-5 text-lg font-semibold text-gray-950">
                      {feature.title}
                    </h3>

                    <p className="mt-2 text-sm leading-7 text-gray-600">
                      {feature.description}
                    </p>
                  </article>
                ),
              )}
            </div>
          </div>
        </section>

        <section className="border-y border-gray-200 bg-gray-50">
          <div className="mx-auto w-full max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
            <div className="mx-auto max-w-3xl text-center">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-blue-700">
                How to use
              </p>

              <h2 className="mt-3 text-3xl font-bold tracking-tight text-gray-950 sm:text-4xl">
                Generate sitemap.xml in four
                steps
              </h2>
            </div>

            <ol className="mt-10 grid gap-5 md:grid-cols-2 xl:grid-cols-4">
              {usageSteps.map(
                (step) => (
                  <li
                    key={step.number}
                    className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm"
                  >
                    <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-blue-600 text-sm font-bold text-white">
                      {step.number}
                    </span>

                    <h3 className="mt-5 text-lg font-semibold text-gray-950">
                      {step.title}
                    </h3>

                    <p className="mt-2 text-sm leading-7 text-gray-600">
                      {step.description}
                    </p>
                  </li>
                ),
              )}
            </ol>
          </div>
        </section>

        <section className="bg-white">
          <div className="mx-auto w-full max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
            <div className="mx-auto max-w-3xl text-center">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-blue-700">
                Publishing guidance
              </p>

              <h2 className="mt-3 text-3xl font-bold tracking-tight text-gray-950 sm:text-4xl">
                Practical Sitemap guidelines
              </h2>

              <p className="mt-4 text-base leading-7 text-gray-600">
                Review canonical URLs and
                metadata accuracy before
                uploading the generated XML.
              </p>
            </div>

            <div className="mt-10 grid gap-5 lg:grid-cols-2">
              {guideItems.map(
                (item) => (
                  <article
                    key={item.title}
                    className="rounded-2xl border border-gray-200 bg-gray-50 p-6"
                  >
                    <h3 className="text-lg font-semibold text-gray-950">
                      {item.title}
                    </h3>

                    <p className="mt-2 text-sm leading-7 text-gray-600">
                      {item.description}
                    </p>

                    <div className="mt-5 rounded-xl border border-blue-200 bg-blue-50 px-4 py-3">
                      <p className="text-xs font-semibold uppercase tracking-wide text-blue-700">
                        Recommendation
                      </p>

                      <p className="mt-1 text-sm leading-6 text-blue-900">
                        {item.recommendation}
                      </p>
                    </div>
                  </article>
                ),
              )}
            </div>
          </div>
        </section>

        <section className="border-y border-amber-200 bg-amber-50">
          <div className="mx-auto w-full max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-16">
            <div className="grid gap-8 rounded-3xl border border-amber-200 bg-white p-6 shadow-sm sm:p-8 lg:grid-cols-[auto_1fr] lg:items-start">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-100 text-3xl">
                <span aria-hidden="true">
                  📌
                </span>
              </div>

              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-amber-700">
                  Important limitation
                </p>

                <h2 className="mt-2 text-2xl font-bold tracking-tight text-gray-950 sm:text-3xl">
                  A Sitemap does not guarantee
                  indexing
                </h2>

                <p className="mt-4 max-w-4xl text-base leading-8 text-gray-600">
                  Sitemap submission helps
                  search engines discover
                  canonical URLs, but indexing
                  still depends on page quality,
                  crawl access, canonical tags,
                  duplicate content and
                  search-engine policies.
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="bg-white">
          <div className="mx-auto w-full max-w-5xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
            <div className="text-center">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-blue-700">
                Frequently asked questions
              </p>

              <h2 className="mt-3 text-3xl font-bold tracking-tight text-gray-950 sm:text-4xl">
                Sitemap Generator FAQ
              </h2>
            </div>

            <div className="mt-10 space-y-4">
              {faqItems.map(
                (item) => (
                  <details
                    key={item.question}
                    className="group rounded-2xl border border-gray-200 bg-white shadow-sm"
                  >
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-5 text-left font-semibold text-gray-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-inset sm:px-6">
                      <span>
                        {item.question}
                      </span>

                      <span
                        aria-hidden="true"
                        className="text-xl text-blue-700 transition group-open:rotate-45"
                      >
                        +
                      </span>
                    </summary>

                    <div className="border-t border-gray-200 px-5 py-5 sm:px-6">
                      <p className="text-sm leading-7 text-gray-600">
                        {item.answer}
                      </p>
                    </div>
                  </details>
                ),
              )}
            </div>
          </div>
        </section>

        <section className="border-t border-gray-200 bg-gray-50">
          <div className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
            <div className="rounded-3xl bg-gray-950 px-6 py-10 text-center shadow-xl sm:px-10">
              <h2 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
                Add your Sitemap to robots.txt
              </h2>

              <p className="mx-auto mt-3 max-w-2xl text-sm leading-7 text-gray-300">
                After publishing sitemap.xml,
                use the Robots.txt Generator to
                add its absolute URL as a
                Sitemap directive.
              </p>

              <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
                <Link
                  href="/seo-tools/robots-txt-generator"
                  className="inline-flex min-h-12 items-center justify-center rounded-xl bg-white px-6 py-3 text-sm font-semibold text-gray-950 transition hover:bg-blue-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-gray-950"
                >
                  Open Robots.txt Generator
                </Link>

                <Link
                  href="/seo-tools"
                  className="inline-flex min-h-12 items-center justify-center rounded-xl border border-gray-700 bg-gray-900 px-6 py-3 text-sm font-semibold text-white transition hover:border-blue-400 hover:bg-gray-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-gray-950"
                >
                  View all SEO Tools
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>
    </>
  );
}
