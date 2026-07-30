import type {
  Metadata,
} from "next";

import Link from "next/link";

import {
  TwitterCardGenerator,
} from "@/components/twitter-card-generator";
import { absoluteSiteUrl } from "@/lib/site-url";

const PAGE_URL = absoluteSiteUrl(
  "/seo-tools/twitter-card-generator",
);

const PAGE_TITLE =
  "Free Twitter Card Meta Tag Generator";

const PAGE_DESCRIPTION =
  "Create, validate, preview, copy and download Twitter Card meta tags for summary, large-image, mobile application and embedded player cards.";

export const metadata: Metadata = {
  title: PAGE_TITLE,

  description:
    PAGE_DESCRIPTION,

  keywords: [
    "Twitter Card generator",
    "Twitter meta tag generator",
    "Twitter Card meta tags",
    "Twitter summary card generator",
    "Twitter large image card",
    "Twitter App Card generator",
    "Twitter Player Card generator",
    "social media preview generator",
    "Twitter Card validator",
    "X Card generator",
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
    icon: "📝",
    title: "Core Twitter metadata",
    description:
      "Generate card type, site username, creator username, title and description meta tags.",
  },
  {
    icon: "🖼️",
    title: "Image metadata",
    description:
      "Add a public image URL, accessible alternative text and image dimensions.",
  },
  {
    icon: "📱",
    title: "App Card support",
    description:
      "Configure application metadata for iPhone, iPad and Google Play platforms.",
  },
  {
    icon: "▶",
    title: "Player Card support",
    description:
      "Create secure embedded video or audio player metadata with optional stream details.",
  },
  {
    icon: "👁️",
    title: "Live card preview",
    description:
      "Review a visual approximation of the selected Twitter Card while editing fields.",
  },
  {
    icon: "🔎",
    title: "Metadata validation",
    description:
      "Detect missing required fields, invalid usernames, URLs, dimensions and card conflicts.",
  },
  {
    icon: "📊",
    title: "Configuration statistics",
    description:
      "Review generated tag counts, character totals, validation results and configuration score.",
  },
  {
    icon: "⬇️",
    title: "Copy and download",
    description:
      "Edit the generated tags, restore the original result, copy it or download an HTML file.",
  },
] as const;

const usageSteps = [
  {
    number: "01",
    title: "Choose a preset",
    description:
      "Start with a summary, large-image, product, application, video or podcast configuration.",
  },
  {
    number: "02",
    title: "Enter card details",
    description:
      "Select the card type and add the site account, creator, title and description.",
  },
  {
    number: "03",
    title: "Configure media",
    description:
      "Add an image and complete any App Card or Player Card fields required by the selected type.",
  },
  {
    number: "04",
    title: "Validate and export",
    description:
      "Review validation, statistics and preview before copying or downloading the generated tags.",
  },
] as const;

const recommendationItems = [
  {
    title: "Choose the correct card type",
    description:
      "Each Twitter Card type is designed for a different kind of content and requires different metadata.",
    recommendation:
      "Use Summary for compact previews and Summary Large Image for prominent landscape images.",
  },
  {
    title: "Write a concise title",
    description:
      "The card title should clearly identify the page without repeating unnecessary site information.",
    recommendation:
      "Aim for approximately 30–70 characters.",
  },
  {
    title: "Add a useful description",
    description:
      "Describe what users will find after opening the shared link.",
    recommendation:
      "Aim for approximately 70–200 characters.",
  },
  {
    title: "Use a public image URL",
    description:
      "Social crawlers must be able to fetch the image without authentication or a temporary session.",
    recommendation:
      "Use HTTPS and provide accurate alternative text and image dimensions.",
  },
  {
    title: "Secure Player Card URLs",
    description:
      "Player pages and direct stream resources need to be accessible securely.",
    recommendation:
      "Use HTTPS URLs and confirm that the player works inside an embedded frame.",
  },
  {
    title: "Test the deployed page",
    description:
      "A local preview cannot reproduce every platform rule, crawler decision or cached result.",
    recommendation:
      "Test the final public page after adding the generated tags to its HTML head.",
  },
] as const;

const faqItems = [
  {
    question:
      "What is Twitter Card metadata?",

    answer:
      "Twitter Card metadata consists of HTML meta elements that describe how a shared page may appear on X, formerly known as Twitter.",
  },
  {
    question:
      "Where should the generated tags be added?",

    answer:
      "Place the generated meta elements inside the HTML head section of the relevant web page.",
  },
  {
    question:
      "Which Twitter Card type should I use?",

    answer:
      "Use Summary for compact previews, Summary Large Image for wide visual previews, App for mobile applications and Player for embedded audio or video.",
  },
  {
    question:
      "Is an image required for every card?",

    answer:
      "Image requirements depend on the selected card type, but a public and relevant image is strongly recommended for visual sharing previews.",
  },
  {
    question:
      "Does the preview exactly match X or Twitter?",

    answer:
      "No. It is an approximation. The platform may crop images, truncate text, ignore fields, apply new display rules or use cached metadata.",
  },
  {
    question:
      "Why does an old card preview still appear?",

    answer:
      "The platform may have cached previously fetched metadata. Updating the HTML does not always refresh the displayed card immediately.",
  },
  {
    question:
      "Does this tool upload or host images?",

    answer:
      "No. The generator uses a public image URL and does not upload, host, resize or modify image files.",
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
    "Twitter Card type selection",
    "Site and creator username metadata",
    "Twitter Card title generation",
    "Twitter Card description generation",
    "Image metadata",
    "Image-dimension analysis",
    "iPhone application metadata",
    "iPad application metadata",
    "Google Play application metadata",
    "Embedded player metadata",
    "Media stream metadata",
    "Twitter Card presets",
    "Live card preview",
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

export default function TwitterCardGeneratorPage() {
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
                Twitter Card Generator
              </span>
            </nav>
          </div>
        </section>

        <TwitterCardGenerator />

        <section className="border-t border-gray-200 bg-white">
          <div className="mx-auto w-full max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
            <div className="mx-auto max-w-3xl text-center">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-blue-700">
                Tool features
              </p>

              <h2 className="mt-3 text-3xl font-bold tracking-tight text-gray-950 sm:text-4xl">
                Build complete Twitter Card metadata
              </h2>

              <p className="mt-4 text-base leading-7 text-gray-600">
                Create, preview, validate and export
                social-sharing metadata from one
                browser-based workspace.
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
                Generate Twitter Card tags in four steps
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
                Twitter Card recommendations
              </h2>

              <p className="mt-4 text-base leading-7 text-gray-600">
                Review these practical guidelines
                before publishing metadata on a
                production page.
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
                  Social platforms may cache metadata
                </h2>

                <p className="mt-4 max-w-4xl text-base leading-8 text-gray-600">
                  Updating your website HTML may not
                  immediately update an existing card.
                  Platforms can cache previously fetched
                  metadata and apply their own rendering
                  and content-selection rules.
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
                Twitter Card Generator FAQ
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
                Create related social metadata
              </h2>

              <p className="mx-auto mt-3 max-w-2xl text-sm leading-7 text-gray-300">
                Twitter Card tags control previews on
                X and Twitter. Use the Open Graph
                Generator to support previews on other
                social networks and messaging services.
              </p>

              <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
                <Link
                  href="/seo-tools/open-graph-generator"
                  className="inline-flex min-h-12 items-center justify-center rounded-xl bg-white px-6 py-3 text-sm font-semibold text-gray-950 transition hover:bg-blue-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-gray-950"
                >
                  Open Graph Generator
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
