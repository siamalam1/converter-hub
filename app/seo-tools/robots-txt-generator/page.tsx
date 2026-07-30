import type {
  Metadata,
} from "next";

import Link from "next/link";

import {
  RobotsTxtGenerator,
} from "@/components/robots-txt-generator";
import { absoluteSiteUrl } from "@/lib/site-url";

const PAGE_URL = absoluteSiteUrl(
  "/seo-tools/robots-txt-generator",
);

const PAGE_TITLE =
  "Free Robots.txt Generator and Validator";

const PAGE_DESCRIPTION =
  "Create, validate, preview, copy and download a custom robots.txt file with User-agent groups, Allow and Disallow rules, Crawl-delay, Sitemap URLs and crawler presets.";

export const metadata: Metadata = {
  title:
    PAGE_TITLE,

  description:
    PAGE_DESCRIPTION,

  keywords: [
    "robots.txt generator",
    "robots txt generator",
    "robots.txt validator",
    "SEO robots generator",
    "User-agent generator",
    "Disallow rule generator",
    "Allow rule generator",
    "Sitemap robots.txt",
    "crawler rules generator",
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
    index:
      true,

    follow:
      true,
  },
};

const featureItems = [
  {
    icon:
      "🕷️",

    title:
      "Multiple crawler groups",

    description:
      "Create separate User-agent groups for general search engines, image crawlers, regional bots or selected AI crawlers.",
  },
  {
    icon:
      "✅",

    title:
      "Allow and Disallow rules",

    description:
      "Add, edit, remove and document crawler paths with normalized Allow and Disallow directives.",
  },
  {
    icon:
      "🔎",

    title:
      "Configuration validation",

    description:
      "Detect missing User-agents, invalid Sitemap URLs, malformed Host values, duplicates and conflicting rules.",
  },
  {
    icon:
      "📄",

    title:
      "Live robots.txt preview",

    description:
      "Review the normalized file while editing crawler groups, paths, comments and global directives.",
  },
  {
    icon:
      "📊",

    title:
      "Configuration statistics",

    description:
      "Review crawler counts, rule totals, indexing risk, validation results and generated file measurements.",
  },
  {
    icon:
      "⬇️",

    title:
      "Copy and download",

    description:
      "Edit the final result, restore the generated version, copy it or download a ready-to-publish robots.txt file.",
  },
] as const;

const usageSteps = [
  {
    number:
      "01",

    title:
      "Choose a preset",

    description:
      "Start with an allow-all, block-all, WordPress, e-commerce, staging, AI crawler or custom configuration.",
  },
  {
    number:
      "02",

    title:
      "Configure crawler groups",

    description:
      "Add User-agents and define the Allow, Disallow and optional Crawl-delay directives for each group.",
  },
  {
    number:
      "03",

    title:
      "Add global directives",

    description:
      "Enter Sitemap URLs, an optional Host directive and useful header or footer comments.",
  },
  {
    number:
      "04",

    title:
      "Validate and export",

    description:
      "Review warnings and crawling risk, generate the final file, then copy or download robots.txt.",
  },
] as const;

const guideItems = [
  {
    title:
      "Use specific crawler groups carefully",

    description:
      "A specific User-agent group can override how a crawler interprets a general wildcard group.",

    recommendation:
      "Keep groups easy to understand and avoid unnecessary duplication.",
  },
  {
    title:
      "Test blocked paths",

    description:
      "A broad Disallow rule can prevent search engines from accessing important pages, scripts, images or stylesheets.",

    recommendation:
      "Review every restricted path before publishing.",
  },
  {
    title:
      "Use absolute Sitemap URLs",

    description:
      "Sitemap directives should normally contain complete HTTP or HTTPS URLs.",

    recommendation:
      "Use a value such as https://example.com/sitemap.xml.",
  },
  {
    title:
      "Do not treat robots.txt as security",

    description:
      "The file is publicly accessible and compliant crawlers may follow it, but it does not protect private content.",

    recommendation:
      "Use authentication and authorization for sensitive resources.",
  },
] as const;

const faqItems = [
  {
    question:
      "What is a robots.txt file?",

    answer:
      "A robots.txt file provides crawl instructions for compatible automated crawlers. It is normally published at the root of a hostname, such as https://example.com/robots.txt.",
  },
  {
    question:
      "Can robots.txt prevent a page from appearing in search results?",

    answer:
      "Not reliably by itself. Blocking crawling does not always guarantee that a URL will never be indexed. Page-level indexing controls may also be required.",
  },
  {
    question:
      "Does Disallow protect private files?",

    answer:
      "No. robots.txt is not an access-control system. Private files should be protected with authentication, authorization and appropriate server configuration.",
  },
  {
    question:
      "Can a robots.txt file contain multiple User-agent groups?",

    answer:
      "Yes. Different groups can define different rules for wildcard crawlers, search engines, image crawlers or other named crawler identifiers.",
  },
  {
    question:
      "Is Crawl-delay supported by every crawler?",

    answer:
      "No. Support varies by crawler. Confirm the behavior in the documentation of the crawler you are targeting.",
  },
  {
    question:
      "Where should robots.txt be uploaded?",

    answer:
      "It is normally served from the root path of the relevant hostname, such as https://example.com/robots.txt.",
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
    "Multiple User-agent groups",
    "Allow rule generation",
    "Disallow rule generation",
    "Crawl-delay configuration",
    "Sitemap directive generation",
    "Host directive configuration",
    "Duplicate rule detection",
    "Crawler conflict detection",
    "Live robots.txt preview",
    "Editable result",
    "robots.txt download",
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

export default function RobotsTxtGeneratorPage() {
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
                Robots.txt Generator
              </span>
            </nav>
          </div>
        </section>

        <section className="border-b border-blue-100 bg-linear-to-br from-blue-50 via-white to-cyan-50">
          <div className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
            <div className="mx-auto max-w-4xl text-center">
              <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl border border-blue-200 bg-white text-4xl shadow-sm">
                <span aria-hidden="true">
                  🤖
                </span>
              </div>

              <p className="mt-6 text-xs font-semibold uppercase tracking-[0.2em] text-blue-700">
                Browser-based SEO tool
              </p>

              <h1 className="mt-3 text-4xl font-bold tracking-tight text-gray-950 sm:text-5xl lg:text-6xl">
                Free Robots.txt Generator and
                Validator
              </h1>

              <p className="mx-auto mt-5 max-w-3xl text-base leading-8 text-gray-600 sm:text-lg">
                Build crawler groups,
                configure Allow and Disallow
                rules, add Sitemap directives,
                validate potential conflicts
                and download a production-ready
                robots.txt file.
              </p>

              <div className="mt-8 flex flex-wrap justify-center gap-3">
                <span className="inline-flex min-h-10 items-center justify-center rounded-full border border-blue-200 bg-white px-4 py-2 text-sm font-semibold text-blue-800 shadow-sm">
                  ✓ Multiple crawler groups
                </span>

                <span className="inline-flex min-h-10 items-center justify-center rounded-full border border-blue-200 bg-white px-4 py-2 text-sm font-semibold text-blue-800 shadow-sm">
                  ✓ Live validation
                </span>

                <span className="inline-flex min-h-10 items-center justify-center rounded-full border border-blue-200 bg-white px-4 py-2 text-sm font-semibold text-blue-800 shadow-sm">
                  ✓ Live preview
                </span>

                <span className="inline-flex min-h-10 items-center justify-center rounded-full border border-blue-200 bg-white px-4 py-2 text-sm font-semibold text-blue-800 shadow-sm">
                  ✓ Copy and download
                </span>
              </div>
            </div>
          </div>
        </section>

        <section
          aria-labelledby="robots-generator-tool-heading"
          className="bg-gray-50"
        >
          <div className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8 lg:py-16">
            <h2
              id="robots-generator-tool-heading"
              className="sr-only"
            >
              Robots.txt Generator tool
            </h2>

            <RobotsTxtGenerator />
          </div>
        </section>

        <section className="border-t border-gray-200 bg-white">
          <div className="mx-auto w-full max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
            <div className="mx-auto max-w-3xl text-center">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-blue-700">
                Tool features
              </p>

              <h2 className="mt-3 text-3xl font-bold tracking-tight text-gray-950 sm:text-4xl">
                Create and review crawler
                instructions
              </h2>

              <p className="mt-4 text-base leading-7 text-gray-600">
                Use one workflow for crawler
                groups, path rules, global
                directives, validation,
                preview and export.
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
                Generate robots.txt in four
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
                Practical robots.txt
                guidelines
              </h2>

              <p className="mt-4 text-base leading-7 text-gray-600">
                Review crawler-specific
                documentation and test
                important website URLs before
                publishing the generated file.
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
                  🔐
                </span>
              </div>

              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-amber-700">
                  Important limitation
                </p>

                <h2 className="mt-2 text-2xl font-bold tracking-tight text-gray-950 sm:text-3xl">
                  robots.txt is not a security
                  system
                </h2>

                <p className="mt-4 max-w-4xl text-base leading-8 text-gray-600">
                  The file publishes crawler
                  instructions openly and
                  cannot protect confidential
                  pages, files or APIs. Use
                  authentication,
                  authorization and secure
                  server configuration for
                  sensitive resources.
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
                Robots.txt Generator FAQ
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
                Generate metadata, sitemaps,
                social previews, URL slugs
                and other search-friendly
                website resources.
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
