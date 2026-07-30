import type {
  Metadata,
} from "next";

import Link from "next/link";

import {
  SlugGenerator,
} from "@/components/slug-generator";
import { absoluteSiteUrl } from "@/lib/site-url";

const PAGE_URL = absoluteSiteUrl(
  "/seo-tools/slug-generator",
);

const PAGE_TITLE =
  "Free SEO Slug Generator";

const PAGE_DESCRIPTION =
  "Convert titles and phrases into clean, readable and customizable URL slugs with separator, stop-word, character and length controls.";

export const metadata: Metadata = {
  title:
    PAGE_TITLE,

  description:
    PAGE_DESCRIPTION,

  keywords: [
    "slug generator",
    "URL slug generator",
    "SEO slug generator",
    "permalink generator",
    "SEO friendly URL generator",
    "title to slug converter",
    "clean URL generator",
    "website slug maker",
    "hyphen slug generator",
    "underscore slug generator",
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
    icon: "🔗",
    title: "Live slug generation",
    description:
      "Convert titles, phrases and page names into readable URL slugs while typing.",
  },
  {
    icon: "↔",
    title: "Separator control",
    description:
      "Choose a standard hyphen or underscore separator for the generated output.",
  },
  {
    icon: "Aa",
    title: "Case normalization",
    description:
      "Convert uppercase letters to lowercase for consistent URL formatting.",
  },
  {
    icon: "É",
    title: "Accent removal",
    description:
      "Normalize accented Latin characters into simpler URL-friendly forms.",
  },
  {
    icon: "#",
    title: "Character control",
    description:
      "Remove special characters and choose whether numeric values should remain.",
  },
  {
    icon: "✂",
    title: "Length control",
    description:
      "Apply a maximum length with optional safe truncation at a complete word boundary.",
  },
  {
    icon: "📊",
    title: "Slug statistics",
    description:
      "Review input and output lengths, segments, removed words and size reduction.",
  },
  {
    icon: "🕘",
    title: "Session history",
    description:
      "Reuse, copy or remove recently generated slugs during the current browser session.",
  },
] as const;

const usageSteps = [
  {
    number: "01",
    title: "Enter source text",
    description:
      "Add a page title, article heading, product name or phrase.",
  },
  {
    number: "02",
    title: "Configure options",
    description:
      "Choose the separator, casing, character, stop-word and maximum-length rules.",
  },
  {
    number: "03",
    title: "Generate the slug",
    description:
      "Create the final output and review its live URL-path preview.",
  },
  {
    number: "04",
    title: "Copy or download",
    description:
      "Edit the final slug if necessary, then copy or download it for later use.",
  },
] as const;

const recommendationItems = [
  {
    title: "Keep the slug concise",
    description:
      "Shorter slugs are generally easier for people to read, remember and share.",
    recommendation:
      "Include the page’s most meaningful words and remove unnecessary filler.",
  },
  {
    title: "Use lowercase letters",
    description:
      "Some servers and routing systems treat uppercase and lowercase paths differently.",
    recommendation:
      "Use lowercase slugs consistently to avoid duplicate or confusing URLs.",
  },
  {
    title: "Prefer hyphens",
    description:
      "Hyphens clearly separate words and are commonly used in public website URLs.",
    recommendation:
      "Use hyphens for SEO-facing URLs unless your platform requires underscores.",
  },
  {
    title: "Avoid unnecessary symbols",
    description:
      "Punctuation and special symbols can make a URL difficult to read or encode safely.",
    recommendation:
      "Keep letters, useful numbers and a consistent separator.",
  },
  {
    title: "Preserve important numbers",
    description:
      "Years, versions, model numbers and numbered list values may be meaningful.",
    recommendation:
      "Remove numbers only when they do not help identify the page.",
  },
  {
    title: "Avoid changing published slugs",
    description:
      "Changing a live URL may break existing links, bookmarks and search-engine records.",
    recommendation:
      "When changing a published slug, create a permanent redirect from the old URL.",
  },
] as const;

const faqItems = [
  {
    question:
      "What is a URL slug?",

    answer:
      "A URL slug is the readable path segment that identifies a specific page, such as seo-friendly-url in example.com/seo-friendly-url.",
  },
  {
    question:
      "Should a slug use hyphens or underscores?",

    answer:
      "Hyphens are commonly preferred for public website URLs because they provide clear word separation. Underscores can still be useful for filenames and internal identifiers.",
  },
  {
    question:
      "Should URL slugs use lowercase letters?",

    answer:
      "Lowercase slugs are recommended for consistency because some servers and routing systems may treat uppercase and lowercase URLs differently.",
  },
  {
    question:
      "Should stop words be removed?",

    answer:
      "Stop words may be removed when they do not add meaning, but readability and accurate page identification are more important than removing every short word.",
  },
  {
    question:
      "Can a slug contain numbers?",

    answer:
      "Yes. Numbers are useful when they identify a year, product version, model, list count or another meaningful part of the page title.",
  },
  {
    question:
      "Does changing a slug affect SEO?",

    answer:
      "Changing a published slug changes the page URL. A permanent redirect should be created from the old URL to preserve visitors and search-engine signals.",
  },
  {
    question:
      "Are generated slugs uploaded anywhere?",

    answer:
      "No. Slug generation runs in the browser. The session history exists only within the current page session and is not uploaded by this tool.",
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
    "Live slug generation",
    "Hyphen separator",
    "Underscore separator",
    "Lowercase conversion",
    "Accent removal",
    "Special-character removal",
    "Number preservation control",
    "Common stop-word removal",
    "Custom stop words",
    "Maximum slug length",
    "Word-boundary truncation",
    "Editable slug output",
    "Slug statistics",
    "Session history",
    "Clipboard copy",
    "Text-file download",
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

export default function SlugGeneratorPage() {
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
                Slug Generator
              </span>
            </nav>
          </div>
        </section>

        <SlugGenerator />

        <section className="border-t border-gray-200 bg-white">
          <div className="mx-auto w-full max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
            <div className="mx-auto max-w-3xl text-center">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-blue-700">
                Tool features
              </p>

              <h2 className="mt-3 text-3xl font-bold tracking-tight text-gray-950 sm:text-4xl">
                Create clean and customizable slugs
              </h2>

              <p className="mt-4 text-base leading-7 text-gray-600">
                Generate readable URL paths with
                flexible formatting, length and
                character controls.
              </p>
            </div>

            <div className="mt-10 grid gap-5 md:grid-cols-2 xl:grid-cols-4">
              {featureItems.map(
                (feature) => (
                  <article
                    key={feature.title}
                    className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-md"
                  >
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-xl font-semibold text-blue-700">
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
                Generate a slug in four steps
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
                SEO-friendly slug recommendations
              </h2>
            </div>

            <div className="mt-10 grid gap-5 lg:grid-cols-2 xl:grid-cols-3">
              {recommendationItems.map(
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
                  ⚠
                </span>
              </div>

              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-amber-700">
                  Important SEO note
                </p>

                <h2 className="mt-2 text-2xl font-bold tracking-tight text-gray-950 sm:text-3xl">
                  Redirect old URLs after changing a slug
                </h2>

                <p className="mt-4 max-w-4xl text-base leading-8 text-gray-600">
                  Changing the slug of a published page
                  changes its URL. Configure a permanent
                  redirect from the old address to the new
                  one to avoid broken links and preserve
                  search traffic.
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
                Slug Generator FAQ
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
                Create related SEO metadata
              </h2>

              <p className="mx-auto mt-3 max-w-2xl text-sm leading-7 text-gray-300">
                After creating a clean page URL, use
                ConverterHub’s metadata tools to prepare
                search and social-sharing information.
              </p>

              <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
                <Link
                  href="/seo-tools/meta-tag-generator"
                  className="inline-flex min-h-12 items-center justify-center rounded-xl bg-white px-6 py-3 text-sm font-semibold text-gray-950 transition hover:bg-blue-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-gray-950"
                >
                  Open Meta Tag Generator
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
