import type {
  Metadata,
} from "next";

import Link from "next/link";

import {
  OpenGraphGenerator,
} from "@/components/open-graph-generator";
import { absoluteSiteUrl } from "@/lib/site-url";

const PAGE_URL = absoluteSiteUrl(
  "/seo-tools/open-graph-generator",
);

const PAGE_TITLE =
  "Free Open Graph Meta Tag Generator";

const PAGE_DESCRIPTION =
  "Create, validate, preview, copy and download Open Graph meta tags for websites, articles, profile pages, products and video content.";

export const metadata: Metadata = {
  title:
    PAGE_TITLE,

  description:
    PAGE_DESCRIPTION,

  keywords: [
    "Open Graph generator",
    "Open Graph meta tag generator",
    "og tag generator",
    "social media preview generator",
    "Facebook meta tags",
    "LinkedIn preview generator",
    "og image generator",
    "social sharing metadata",
    "Open Graph validator",
    "Open Graph preview",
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
      "📝",

    title:
      "Core metadata fields",

    description:
      "Generate og:title, og:description, og:url, og:type and og:site_name properties.",
  },
  {
    icon:
      "🖼️",

    title:
      "Social image metadata",

    description:
      "Configure image URLs, MIME type, dimensions and accessible image alternative text.",
  },
  {
    icon:
      "🌍",

    title:
      "Locale support",

    description:
      "Set a primary locale, custom locale and multiple alternate regional or language values.",
  },
  {
    icon:
      "📰",

    title:
      "Article metadata",

    description:
      "Add publication dates, authors, section and repeatable article tags for article pages.",
  },
  {
    icon:
      "👤",

    title:
      "Profile metadata",

    description:
      "Generate profile first name, last name, username and optional gender properties.",
  },
  {
    icon:
      "👁️",

    title:
      "Live social preview",

    description:
      "Review a generic sharing card and live HTML output while updating the form.",
  },
  {
    icon:
      "🔎",

    title:
      "Validation report",

    description:
      "Detect missing required values, invalid URLs, metadata-length concerns and type conflicts.",
  },
  {
    icon:
      "⬇️",

    title:
      "Copy and download",

    description:
      "Edit the generated tags, restore the original output, copy it or download an HTML file.",
  },
] as const;

const usageSteps = [
  {
    number:
      "01",

    title:
      "Choose a preset",

    description:
      "Start with a website, article, product, profile, news or video configuration.",
  },
  {
    number:
      "02",

    title:
      "Enter page metadata",

    description:
      "Add the page title, description, canonical URL, website name and content type.",
  },
  {
    number:
      "03",

    title:
      "Configure image and extras",

    description:
      "Add a public social image, locale information and any type-specific properties.",
  },
  {
    number:
      "04",

    title:
      "Validate and export",

    description:
      "Review the preview and validation report before copying or downloading the generated tags.",
  },
] as const;

const recommendationItems = [
  {
    title:
      "Use a page-specific title",

    description:
      "Write a title that accurately identifies the shared page rather than using the same generic title everywhere.",

    recommendation:
      "Aim for a concise title of approximately 40–60 characters.",
  },
  {
    title:
      "Write a useful description",

    description:
      "The description should summarize what users will find after opening the shared link.",

    recommendation:
      "Use approximately 110–200 characters and avoid repeating the title.",
  },
  {
    title:
      "Publish an accessible image",

    description:
      "Social platforms must be able to request the image without authentication, a local network or a temporary session.",

    recommendation:
      "A common wide sharing image size is 1200 × 630 pixels.",
  },
  {
    title:
      "Use canonical absolute URLs",

    description:
      "Page, image, author, audio and video properties should use complete HTTP or HTTPS URLs.",

    recommendation:
      "Use the final public production domain rather than localhost or example.com.",
  },
  {
    title:
      "Match metadata to page type",

    description:
      "Article and profile namespace properties are generated only for their matching Open Graph types.",

    recommendation:
      "Select article for published content and profile for personal profile pages.",
  },
  {
    title:
      "Test the deployed page",

    description:
      "A local generator preview cannot confirm how every platform crawler will fetch and display the deployed page.",

    recommendation:
      "After publishing, test the final public URL using relevant platform debugging tools.",
  },
] as const;

const faqItems = [
  {
    question:
      "What is Open Graph metadata?",

    answer:
      "Open Graph metadata consists of HTML meta elements that describe a web page for social networks, messaging applications and other link-sharing services.",
  },
  {
    question:
      "Where should the generated tags be added?",

    answer:
      "The generated meta elements should be placed inside the HTML head section of the relevant web page.",
  },
  {
    question:
      "Which Open Graph fields are most important?",

    answer:
      "The most important core properties are og:title, og:description, og:url, og:type and usually og:image.",
  },
  {
    question:
      "Does the preview exactly match Facebook or LinkedIn?",

    answer:
      "No. The preview is a generic approximation. Each platform may crop images, truncate text, omit fields, use cached data or select a different card layout.",
  },
  {
    question:
      "Why is the old preview still appearing after I update the tags?",

    answer:
      "Social platforms may cache previously fetched metadata. Their debugging or inspection tools may be required to request a fresh version.",
  },
  {
    question:
      "Does the Tool upload or resize social images?",

    answer:
      "No. The Tool generates metadata from a public image URL. It does not upload, host, resize or modify the image file.",
  },
  {
    question:
      "Can I use article metadata on a website-type page?",

    answer:
      "The form may retain article values, but the generator outputs article namespace properties only when og:type is set to article.",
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
    "Open Graph title generation",
    "Open Graph description generation",
    "Canonical URL generation",
    "Open Graph type selection",
    "Website-name metadata",
    "Open Graph image metadata",
    "Image-dimension analysis",
    "Primary and alternate locales",
    "Article metadata",
    "Profile metadata",
    "Audio and video properties",
    "Live social preview",
    "Metadata validation",
    "Configuration statistics",
    "Editable HTML output",
    "Copy meta tags",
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

export default function OpenGraphGeneratorPage() {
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
                Open Graph Generator
              </span>
            </nav>
          </div>
        </section>

        <section className="border-b border-blue-100 bg-linear-to-br from-blue-50 via-white to-cyan-50">
          <div className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
            <div className="mx-auto max-w-4xl text-center">
              <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl border border-blue-200 bg-white text-4xl shadow-sm">
                <span aria-hidden="true">
                  🌐
                </span>
              </div>

              <p className="mt-6 text-xs font-semibold uppercase tracking-[0.2em] text-blue-700">
                Social-sharing metadata tool
              </p>

              <h1 className="mt-3 text-4xl font-bold tracking-tight text-gray-950 sm:text-5xl lg:text-6xl">
                Free Open Graph Meta Tag
                Generator
              </h1>

              <p className="mx-auto mt-5 max-w-3xl text-base leading-8 text-gray-600 sm:text-lg">
                Create Open Graph titles,
                descriptions, images, locale
                values and type-specific
                metadata with a live social
                preview, validation report and
                editable HTML output.
              </p>

              <div className="mt-8 flex flex-wrap justify-center gap-3">
                <span className="inline-flex min-h-10 items-center justify-center rounded-full border border-blue-200 bg-white px-4 py-2 text-sm font-semibold text-blue-800 shadow-sm">
                  ✓ Live social preview
                </span>

                <span className="inline-flex min-h-10 items-center justify-center rounded-full border border-blue-200 bg-white px-4 py-2 text-sm font-semibold text-blue-800 shadow-sm">
                  ✓ Article and profile tags
                </span>

                <span className="inline-flex min-h-10 items-center justify-center rounded-full border border-blue-200 bg-white px-4 py-2 text-sm font-semibold text-blue-800 shadow-sm">
                  ✓ Metadata validation
                </span>

                <span className="inline-flex min-h-10 items-center justify-center rounded-full border border-blue-200 bg-white px-4 py-2 text-sm font-semibold text-blue-800 shadow-sm">
                  ✓ Copy and download
                </span>
              </div>
            </div>
          </div>
        </section>

        <section
          aria-labelledby="open-graph-generator-tool-heading"
          className="bg-gray-50"
        >
          <div className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8 lg:py-16">
            <h2
              id="open-graph-generator-tool-heading"
              className="sr-only"
            >
              Open Graph Generator tool
            </h2>

            <OpenGraphGenerator />
          </div>
        </section>

        <section className="border-t border-gray-200 bg-white">
          <div className="mx-auto w-full max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
            <div className="mx-auto max-w-3xl text-center">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-blue-700">
                Tool features
              </p>

              <h2 className="mt-3 text-3xl font-bold tracking-tight text-gray-950 sm:text-4xl">
                Build complete Open Graph
                metadata
              </h2>

              <p className="mt-4 text-base leading-7 text-gray-600">
                Create, preview, validate and
                export social-sharing metadata
                from one browser-based
                workspace.
              </p>
            </div>

            <div className="mt-10 grid gap-5 md:grid-cols-2 xl:grid-cols-4">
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
                Generate Open Graph tags in
                four steps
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
                Open Graph recommendations
              </h2>

              <p className="mt-4 text-base leading-7 text-gray-600">
                Review these practical
                guidelines before publishing
                metadata on a production page.
              </p>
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
                  📌
                </span>
              </div>

              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-amber-700">
                  Important limitation
                </p>

                <h2 className="mt-2 text-2xl font-bold tracking-tight text-gray-950 sm:text-3xl">
                  Social platforms may cache
                  metadata
                </h2>

                <p className="mt-4 max-w-4xl text-base leading-8 text-gray-600">
                  Updating the HTML on your
                  website may not immediately
                  update an existing social
                  preview. Platforms can cache
                  previously fetched metadata
                  and may require their own
                  inspection or debugging tools
                  to request a refreshed copy.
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
                Open Graph Generator FAQ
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
                Open Graph tags control many
                social previews. Use the Meta
                Tag Generator for standard page
                title, description, canonical
                and search-related metadata.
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
