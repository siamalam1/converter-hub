import type {
  Metadata,
} from "next";

import Link from "next/link";

import {
  MetaTagGenerator,
} from "@/components/meta-tag-generator";
import { absoluteSiteUrl } from "@/lib/site-url";

const PAGE_URL = absoluteSiteUrl(
  "/seo-tools/meta-tag-generator",
);

const PAGE_TITLE =
  "Free Meta Tag Generator and SEO Preview";

const PAGE_DESCRIPTION =
  "Generate optimized HTML meta tags, validate titles and descriptions, configure robots directives, preview search results and download production-ready metadata.";

export const metadata: Metadata = {
  title:
    PAGE_TITLE,

  description:
    PAGE_DESCRIPTION,

  keywords: [
    "meta tag generator",
    "SEO meta tags",
    "HTML meta tag generator",
    "meta description generator",
    "title tag generator",
    "robots meta tag",
    "canonical URL generator",
    "search result preview",
    "SEO preview tool",
    "online SEO tools",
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
    index: true,
    follow: true,
  },
};

const featureItems = [
  {
    icon:
      "🏷️",

    title:
      "Title and description checks",

    description:
      "Review recommended character lengths and detect missing, short or potentially truncated metadata.",
  },
  {
    icon:
      "🔎",

    title:
      "Search-result preview",

    description:
      "Preview how the title, URL and description may appear on desktop and mobile search results.",
  },
  {
    icon:
      "🤖",

    title:
      "Robots configuration",

    description:
      "Configure indexing, link following, snippets, media previews, cached copies and translation directives.",
  },
  {
    icon:
      "🔗",

    title:
      "Canonical URL validation",

    description:
      "Add and validate the preferred absolute HTTP or HTTPS address for the current page.",
  },
  {
    icon:
      "📊",

    title:
      "SEO analysis",

    description:
      "Review an estimated score, validation counts, keyword data, indexing status and generated-code statistics.",
  },
  {
    icon:
      "📋",

    title:
      "Editable HTML output",

    description:
      "Edit, restore, copy or download a complete HTML document containing the generated metadata.",
  },
] as const;

const usageSteps = [
  {
    number:
      "01",

    title:
      "Choose a preset or start blank",

    description:
      "Select a page-type preset, use sample data or enter your own metadata from scratch.",
  },
  {
    number:
      "02",

    title:
      "Complete the essential fields",

    description:
      "Add a unique page title, useful description, canonical URL and optional document settings.",
  },
  {
    number:
      "03",

    title:
      "Validate and preview",

    description:
      "Review field warnings, robots settings and a possible desktop or mobile search-result preview.",
  },
  {
    number:
      "04",

    title:
      "Generate and export",

    description:
      "Create the HTML metadata, review statistics, then copy or download the edited result.",
  },
] as const;

const seoGuideItems = [
  {
    title:
      "Write a unique page title",

    description:
      "Describe the page accurately and avoid repeating the same title across multiple pages.",

    recommendation:
      "Aim for approximately 30–60 characters.",
  },
  {
    title:
      "Create a useful description",

    description:
      "Summarize the page benefit clearly and avoid filling the description with repeated keywords.",

    recommendation:
      "Aim for approximately 120–160 characters.",
  },
  {
    title:
      "Use canonical URLs carefully",

    description:
      "Point to the preferred version of a page when similar or duplicate URLs may exist.",

    recommendation:
      "Use a complete HTTPS URL whenever possible.",
  },
  {
    title:
      "Review robots directives",

    description:
      "Noindex and nofollow can significantly affect discoverability and link crawling.",

    recommendation:
      "Keep index and follow unless restrictions are intentional.",
  },
] as const;

const faqItems = [
  {
    question:
      "What is a meta tag generator?",

    answer:
      "A meta tag generator creates HTML metadata such as the page title, description, robots directives, canonical URL, viewport and other document settings.",
  },
  {
    question:
      "Does a good meta description guarantee higher rankings?",

    answer:
      "No. A useful description can improve how a page is presented and understood, but search rankings depend on many technical, content and authority signals.",
  },
  {
    question:
      "Do search engines always use the generated title and description?",

    answer:
      "No. Search engines may rewrite titles, descriptions and breadcrumbs based on the query, page content, device and perceived relevance.",
  },
  {
    question:
      "Is the keywords meta tag required?",

    answer:
      "No. The keywords meta tag is optional and is not a major ranking signal for most modern search engines.",
  },
  {
    question:
      "What does a canonical URL do?",

    answer:
      "A canonical URL indicates the preferred page address when multiple URLs contain identical or very similar content.",
  },
  {
    question:
      "What does noindex mean?",

    answer:
      "Noindex asks compliant search engines not to include the page in their search results. It should only be used intentionally.",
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
    "Meta title generation",
    "Meta description generation",
    "Canonical URL validation",
    "Robots directive configuration",
    "Desktop search preview",
    "Mobile search preview",
    "SEO validation",
    "Editable HTML output",
    "HTML download",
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

export default function MetaTagGeneratorPage() {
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
                Meta Tag Generator
              </span>
            </nav>
          </div>
        </section>

        <section className="border-b border-blue-100 bg-linear-to-br from-blue-50 via-white to-cyan-50">
          <div className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
            <div className="mx-auto max-w-4xl text-center">
              <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl border border-blue-200 bg-white text-4xl shadow-sm">
                <span aria-hidden="true">
                  🏷️
                </span>
              </div>

              <p className="mt-6 text-xs font-semibold uppercase tracking-[0.2em] text-blue-700">
                Browser-based SEO tool
              </p>

              <h1 className="mt-3 text-4xl font-bold tracking-tight text-gray-950 sm:text-5xl lg:text-6xl">
                Free Meta Tag Generator and
                SEO Preview
              </h1>

              <p className="mx-auto mt-5 max-w-3xl text-base leading-8 text-gray-600 sm:text-lg">
                Generate production-ready
                HTML metadata, validate
                essential SEO fields,
                configure robots directives
                and preview a possible
                desktop or mobile search
                result.
              </p>

              <div className="mt-8 flex flex-wrap justify-center gap-3">
                <span className="inline-flex min-h-10 items-center justify-center rounded-full border border-blue-200 bg-white px-4 py-2 text-sm font-semibold text-blue-800 shadow-sm">
                  ✓ Live SEO validation
                </span>

                <span className="inline-flex min-h-10 items-center justify-center rounded-full border border-blue-200 bg-white px-4 py-2 text-sm font-semibold text-blue-800 shadow-sm">
                  ✓ Search preview
                </span>

                <span className="inline-flex min-h-10 items-center justify-center rounded-full border border-blue-200 bg-white px-4 py-2 text-sm font-semibold text-blue-800 shadow-sm">
                  ✓ Robots controls
                </span>

                <span className="inline-flex min-h-10 items-center justify-center rounded-full border border-blue-200 bg-white px-4 py-2 text-sm font-semibold text-blue-800 shadow-sm">
                  ✓ Copy and download
                </span>
              </div>
            </div>
          </div>
        </section>

        <section
          aria-labelledby="meta-tag-generator-tool-heading"
          className="bg-gray-50"
        >
          <div className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8 lg:py-16">
            <h2
              id="meta-tag-generator-tool-heading"
              className="sr-only"
            >
              Meta Tag Generator tool
            </h2>

            <MetaTagGenerator />
          </div>
        </section>

        <section className="border-t border-gray-200 bg-white">
          <div className="mx-auto w-full max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
            <div className="mx-auto max-w-3xl text-center">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-blue-700">
                Tool features
              </p>

              <h2 className="mt-3 text-3xl font-bold tracking-tight text-gray-950 sm:text-4xl">
                Generate and review essential
                page metadata
              </h2>

              <p className="mt-4 text-base leading-7 text-gray-600">
                Use one workflow for metadata
                creation, validation, search
                previews, SEO analysis and
                code export.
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
                Generate meta tags in four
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
                SEO guidance
              </p>

              <h2 className="mt-3 text-3xl font-bold tracking-tight text-gray-950 sm:text-4xl">
                Practical metadata guidelines
              </h2>

              <p className="mt-4 text-base leading-7 text-gray-600">
                Use these recommendations as
                starting points, then review
                the page in the context of
                its content and search intent.
              </p>
            </div>

            <div className="mt-10 grid gap-5 lg:grid-cols-2">
              {seoGuideItems.map(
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

        <section className="border-y border-blue-100 bg-blue-50">
          <div className="mx-auto w-full max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-16">
            <div className="grid gap-8 rounded-3xl border border-blue-200 bg-white p-6 shadow-sm sm:p-8 lg:grid-cols-[auto_1fr] lg:items-start">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-100 text-3xl">
                <span aria-hidden="true">
                  🔒
                </span>
              </div>

              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-blue-700">
                  Local browser workflow
                </p>

                <h2 className="mt-2 text-2xl font-bold tracking-tight text-gray-950 sm:text-3xl">
                  Metadata is generated
                  inside your browser
                </h2>

                <p className="mt-4 max-w-4xl text-base leading-8 text-gray-600">
                  The current tool generates,
                  validates, previews, copies
                  and downloads metadata using
                  browser-side code. Always
                  review generated output
                  before adding it to a
                  production website.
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
                Meta Tag Generator FAQ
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
                Explore more SEO Tools
              </h2>

              <p className="mx-auto mt-3 max-w-2xl text-sm leading-7 text-gray-300">
                Generate robots files,
                sitemaps, social metadata,
                slugs and additional
                search-friendly website
                configuration.
              </p>

              <Link
                href="/seo-tools"
                className="mt-6 inline-flex min-h-12 items-center justify-center rounded-xl bg-white px-6 py-3 text-sm font-semibold text-gray-950 transition hover:bg-blue-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-gray-950"
              >
                View all SEO Tools
              </Link>
            </div>
          </div>
        </section>
      </main>
    </>
  );
}
