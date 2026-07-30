import type { Metadata } from "next";
import Link from "next/link";

import TextCaseConverter from "@/components/text-case-converter/TextCaseConverter";

export const metadata: Metadata = {
  alternates: {
    canonical: "/text-tools/text-case-converter",
  },
  title: "Text Case Converter",
  description:
    "Convert text to uppercase, lowercase, title case, sentence case, camelCase, PascalCase, snake_case, kebab-case, CONSTANT_CASE, and more.",
  keywords: [
    "text case converter",
    "uppercase converter",
    "lowercase converter",
    "title case converter",
    "sentence case converter",
    "camel case converter",
    "pascal case converter",
    "snake case converter",
    "kebab case converter",
    "online text converter",
  ],
  robots: {
    index: true,
    follow: true,
  },
  openGraph: {
    type: "website",
    title: "Text Case Converter",
    description:
      "Convert text into uppercase, lowercase, title case, developer naming formats, and other useful text styles.",
    siteName: "ConverterHub",
  },
  twitter: {
    card: "summary",
    title: "Text Case Converter",
    description:
      "Transform text into multiple capitalization and developer naming formats.",
  },
};

const SUPPORTED_FORMATS = [
  {
    label: "UPPERCASE",
    example: "CONVERTER HUB TOOL",
  },
  {
    label: "lowercase",
    example: "converter hub tool",
  },
  {
    label: "Title Case",
    example: "Converter Hub Tool",
  },
  {
    label: "Sentence case",
    example: "Converter hub tool.",
  },
  {
    label: "Capitalize Words",
    example: "Converter Hub Online Tool",
  },
  {
    label: "aLtErNaTiNg CaSe",
    example: "cOnVeRtEr HuB",
  },
  {
    label: "InVeRsE CaSe",
    example: "cONVERTER hUB",
  },
  {
    label: "camelCase",
    example: "converterHubTool",
  },
  {
    label: "PascalCase",
    example: "ConverterHubTool",
  },
  {
    label: "snake_case",
    example: "converter_hub_tool",
  },
  {
    label: "kebab-case",
    example: "converter-hub-tool",
  },
  {
    label: "CONSTANT_CASE",
    example: "CONVERTER_HUB_TOOL",
  },
  {
    label: "dot.case",
    example: "converter.hub.tool",
  },
] as const;

const FEATURES = [
  {
    title: "Thirteen conversion formats",
    description:
      "Transform text into standard capitalization styles and developer-friendly naming formats.",
    icon: "Aa",
  },
  {
    title: "Unicode-aware processing",
    description:
      "Basic case conversion and text measurements support browser-recognized Unicode letters and numbers.",
    icon: "🌐",
  },
  {
    title: "Text statistics",
    description:
      "Review characters, words, sentences, lines, paragraphs, reading time, and speaking time.",
    icon: "📊",
  },
  {
    title: "Clipboard support",
    description:
      "Paste text from the clipboard and copy the converted result with built-in status feedback.",
    icon: "📋",
  },
  {
    title: "TXT and Markdown downloads",
    description:
      "Download the converted result as a plain-text or Markdown file directly from the browser.",
    icon: "↓",
  },
  {
    title: "Local browser processing",
    description:
      "Text conversion and statistics calculation do not require an external conversion API.",
    icon: "🔒",
  },
] as const;

const USE_CASES = [
  {
    title: "Writing and editing",
    description:
      "Correct inconsistent capitalization in headings, articles, notes, descriptions, and social posts.",
  },
  {
    title: "Programming",
    description:
      "Create camelCase, PascalCase, snake_case, CONSTANT_CASE, and other identifier formats.",
  },
  {
    title: "URLs and file names",
    description:
      "Generate readable kebab-case or dot.case text for slugs, file names, and structured labels.",
  },
  {
    title: "Data cleanup",
    description:
      "Standardize text imported from forms, documents, spreadsheets, and copied content.",
  },
] as const;

const FAQ_ITEMS = [
  {
    question:
      "What text formats does this converter support?",
    answer:
      "The tool supports uppercase, lowercase, title case, sentence case, capitalize words, alternating case, inverse case, camelCase, PascalCase, snake_case, kebab-case, CONSTANT_CASE, and dot.case.",
  },
  {
    question:
      "Is my text sent to a server?",
    answer:
      "This implementation performs case conversion and statistics calculation inside the browser. The converter component does not require an external text-conversion API.",
  },
  {
    question:
      "What is the maximum text length?",
    answer:
      "The current tool accepts up to 100,000 Unicode code-point characters in the input panel.",
  },
  {
    question:
      "What is the difference between Title Case and Capitalize Words?",
    answer:
      "Title Case can keep common minor words such as “and,” “of,” and “the” lowercase when they appear in the middle. Capitalize Words capitalizes the first letter of every detected word.",
  },
  {
    question:
      "What is camelCase used for?",
    answer:
      "camelCase is commonly used for JavaScript variables, object properties, functions, and other programming identifiers. The first word begins with lowercase and later words begin with uppercase.",
  },
  {
    question:
      "Can I download converted text?",
    answer:
      "Yes. After conversion, the result can be downloaded as a TXT file or a Markdown file.",
  },
  {
    question:
      "How are reading and speaking times estimated?",
    answer:
      "Reading time is calculated using approximately 200 words per minute, while speaking time uses approximately 130 words per minute. These values are estimates.",
  },
] as const;

const webApplicationStructuredData = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: "ConverterHub Text Case Converter",
  applicationCategory: "UtilitiesApplication",
  operatingSystem: "Any",
  description:
    "A browser-based text case converter supporting capitalization formats, developer naming styles, text statistics, clipboard actions, and text downloads.",
  offers: {
    "@type": "Offer",
    price: "0",
    priceCurrency: "USD",
  },
  featureList: [
    "Uppercase conversion",
    "Lowercase conversion",
    "Title Case conversion",
    "Sentence case conversion",
    "Capitalize Words conversion",
    "Alternating Case conversion",
    "Inverse Case conversion",
    "camelCase conversion",
    "PascalCase conversion",
    "snake_case conversion",
    "kebab-case conversion",
    "CONSTANT_CASE conversion",
    "dot.case conversion",
    "Text statistics",
    "TXT and Markdown downloads",
  ],
};

const faqStructuredData = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: FAQ_ITEMS.map((item) => ({
    "@type": "Question",
    name: item.question,
    acceptedAnswer: {
      "@type": "Answer",
      text: item.answer,
    },
  })),
};

function createSafeJsonLd(
  data: object,
): string {
  return JSON.stringify(data).replace(
    /</g,
    "\\u003c",
  );
}

export default function TextCaseConverterPage() {
  return (
    <main className="bg-gray-50">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: createSafeJsonLd(
            webApplicationStructuredData,
          ),
        }}
      />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: createSafeJsonLd(
            faqStructuredData,
          ),
        }}
      />

      <section className="border-b border-gray-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-2 text-sm text-gray-600"
          >
            <Link
              href="/"
              className="transition hover:text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
            >
              Home
            </Link>

            <span aria-hidden="true">
              /
            </span>

            <Link
              href="/text-tools"
              className="transition hover:text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
            >
              Text Tools
            </Link>

            <span aria-hidden="true">
              /
            </span>

            <span
              aria-current="page"
              className="font-semibold text-gray-950"
            >
              Text Case Converter
            </span>
          </nav>

          <div className="mt-8 max-w-4xl">
            <div className="flex flex-wrap gap-3">
              <span className="inline-flex min-h-8 items-center rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-blue-700">
                Browser-based
              </span>

              <span className="inline-flex min-h-8 items-center rounded-full border border-green-200 bg-green-50 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-green-700">
                Local processing
              </span>
            </div>

            <h1 className="mt-5 text-3xl font-bold tracking-tight text-gray-950 sm:text-4xl lg:text-5xl">
              Text Case Converter
            </h1>

            <p className="mt-5 max-w-3xl text-base leading-8 text-gray-600 sm:text-lg">
              Convert text to uppercase, lowercase, title case,
              sentence case, camelCase, PascalCase, snake_case,
              kebab-case, and other useful formats directly in your
              browser.
            </p>

            <div className="mt-7 flex flex-wrap gap-3">
              <span className="inline-flex items-center gap-2 rounded-full border border-gray-200 bg-gray-50 px-3 py-2 text-sm font-medium text-gray-700">
                <span aria-hidden="true">
                  Aa
                </span>

                13 formats
              </span>

              <span className="inline-flex items-center gap-2 rounded-full border border-gray-200 bg-gray-50 px-3 py-2 text-sm font-medium text-gray-700">
                <span aria-hidden="true">
                  📊
                </span>

                Text statistics
              </span>

              <span className="inline-flex items-center gap-2 rounded-full border border-gray-200 bg-gray-50 px-3 py-2 text-sm font-medium text-gray-700">
                <span aria-hidden="true">
                  ↓
                </span>

                TXT and MD download
              </span>

              <span className="inline-flex items-center gap-2 rounded-full border border-gray-200 bg-gray-50 px-3 py-2 text-sm font-medium text-gray-700">
                <span aria-hidden="true">
                  🔒
                </span>

                No conversion API
              </span>
            </div>
          </div>
        </div>
      </section>

      <section
        aria-labelledby="text-case-tool-heading"
        className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8"
      >
        <h2
          id="text-case-tool-heading"
          className="sr-only"
        >
          Online Text Case Converter tool
        </h2>

        <TextCaseConverter />
      </section>

      <section className="border-y border-gray-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-16 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <p className="text-sm font-semibold uppercase tracking-wide text-blue-600">
              Supported formats
            </p>

            <h2 className="mt-3 text-2xl font-bold tracking-tight text-gray-950 sm:text-3xl">
              Convert text into thirteen useful styles
            </h2>

            <p className="mt-4 text-base leading-7 text-gray-600">
              Choose a standard capitalization format or prepare text
              for programming identifiers, URLs, file names, and
              structured data.
            </p>
          </div>

          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {SUPPORTED_FORMATS.map(
              (format) => (
                <article
                  key={format.label}
                  className="rounded-2xl border border-gray-200 bg-gray-50 p-5"
                >
                  <h3 className="break-words text-sm font-semibold text-gray-950">
                    {format.label}
                  </h3>

                  <p className="mt-3 break-all rounded-lg border border-gray-200 bg-white px-3 py-3 font-mono text-xs text-blue-700">
                    {format.example}
                  </p>
                </article>
              ),
            )}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-16 lg:px-8">
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-sm font-semibold uppercase tracking-wide text-blue-600">
            Main features
          </p>

          <h2 className="mt-3 text-2xl font-bold tracking-tight text-gray-950 sm:text-3xl">
            More than simple capitalization
          </h2>

          <p className="mt-4 text-base leading-7 text-gray-600">
            Convert text, inspect detailed measurements, copy the
            result, and download it without leaving the page.
          </p>
        </div>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((feature) => (
            <article
              key={feature.title}
              className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm"
            >
              <span
                aria-hidden="true"
                className="flex h-11 min-w-11 w-fit items-center justify-center rounded-xl bg-blue-50 px-2 text-lg font-bold text-blue-700"
              >
                {feature.icon}
              </span>

              <h3 className="mt-5 text-base font-semibold text-gray-950">
                {feature.title}
              </h3>

              <p className="mt-2 text-sm leading-6 text-gray-600">
                {feature.description}
              </p>
            </article>
          ))}
        </div>
      </section>

      <section className="border-y border-gray-200 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-16 lg:px-8">
          <div className="grid gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:items-start">
            <div>
              <p className="text-sm font-semibold uppercase tracking-wide text-blue-600">
                Common uses
              </p>

              <h2 className="mt-3 text-2xl font-bold tracking-tight text-gray-950 sm:text-3xl">
                Useful for writers and developers
              </h2>

              <p className="mt-4 text-base leading-7 text-gray-600">
                The converter can standardize everyday writing and
                prepare words for code, URLs, file names, labels, and
                data fields.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              {USE_CASES.map((useCase) => (
                <article
                  key={useCase.title}
                  className="rounded-2xl border border-gray-200 bg-gray-50 p-5"
                >
                  <h3 className="text-base font-semibold text-gray-950">
                    {useCase.title}
                  </h3>

                  <p className="mt-2 text-sm leading-6 text-gray-600">
                    {useCase.description}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-16 lg:px-8">
        <div className="grid gap-6 lg:grid-cols-2">
          <article className="rounded-2xl border border-blue-200 bg-blue-50 p-6">
            <span
              aria-hidden="true"
              className="flex h-12 w-12 items-center justify-center rounded-xl bg-white text-xl font-bold text-blue-700 shadow-sm"
            >
              Aa
            </span>

            <h2 className="mt-5 text-xl font-semibold text-blue-950">
              How conversion works
            </h2>

            <div className="mt-4 space-y-3 text-sm leading-7 text-blue-900">
              <p>
                Enter or paste text into the input panel and select a
                conversion format.
              </p>

              <p>
                ConverterHub applies the selected transformation in
                the browser and displays the result in the output
                panel.
              </p>

              <p>
                You can then copy the output or download it as a TXT
                or Markdown file.
              </p>
            </div>
          </article>

          <article className="rounded-2xl border border-green-200 bg-green-50 p-6">
            <span
              aria-hidden="true"
              className="flex h-12 w-12 items-center justify-center rounded-xl bg-white text-2xl shadow-sm"
            >
              🔒
            </span>

            <h2 className="mt-5 text-xl font-semibold text-green-950">
              Local processing and privacy
            </h2>

            <p className="mt-4 text-sm leading-7 text-green-900">
              Text conversion and statistics calculation run within
              the browser. This tool component does not intentionally
              transmit the input or converted output to an external
              text-processing service.
            </p>

            <p className="mt-3 text-sm leading-7 text-green-900">
              Clipboard actions require browser permission, while file
              downloads are created locally using browser Blob and
              object URL APIs.
            </p>
          </article>
        </div>
      </section>

      <section className="border-t border-gray-200 bg-white">
        <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6 sm:py-16 lg:px-8">
          <div className="text-center">
            <p className="text-sm font-semibold uppercase tracking-wide text-blue-600">
              Frequently asked questions
            </p>

            <h2 className="mt-3 text-2xl font-bold tracking-tight text-gray-950 sm:text-3xl">
              Text Case Converter FAQ
            </h2>
          </div>

          <div className="mt-9 space-y-4">
            {FAQ_ITEMS.map((item) => (
              <details
                key={item.question}
                className="group rounded-2xl border border-gray-200 bg-gray-50"
              >
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-5 text-left text-base font-semibold text-gray-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-500">
                  <span>
                    {item.question}
                  </span>

                  <span
                    aria-hidden="true"
                    className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white text-lg text-gray-600 transition group-open:rotate-45"
                  >
                    +
                  </span>
                </summary>

                <div className="border-t border-gray-200 px-5 py-5">
                  <p className="text-sm leading-7 text-gray-600">
                    {item.answer}
                  </p>
                </div>
              </details>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
