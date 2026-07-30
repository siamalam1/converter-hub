import type {
  Metadata,
} from "next";

import Link from "next/link";

import {
  JsonFormatter,
} from "@/components/json-formatter";
import { absoluteSiteUrl } from "@/lib/site-url";

const PAGE_URL = absoluteSiteUrl(
  "/text-tools/json-formatter",
);

const PAGE_TITLE =
  "JSON Formatter, Validator and Minifier";

const PAGE_DESCRIPTION =
  "Format, beautify, validate, minify and inspect JSON online. Upload a JSON file, detect syntax errors, view statistics and explore JSON in an interactive tree.";

export const metadata: Metadata = {
  title: PAGE_TITLE,

  description:
    PAGE_DESCRIPTION,

  keywords: [
    "JSON formatter",
    "JSON validator",
    "JSON beautifier",
    "JSON minifier",
    "format JSON online",
    "validate JSON online",
    "JSON viewer",
    "JSON tree viewer",
    "JSON syntax checker",
    "online JSON tool",
  ],

  alternates: {
    canonical:
      PAGE_URL,
  },

  openGraph: {
    title: PAGE_TITLE,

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
    icon: "✨",
    title:
      "Beautify JSON",
    description:
      "Transform compact or difficult-to-read JSON into a clean, indented and readable structure.",
  },
  {
    icon: "📦",
    title:
      "Minify JSON",
    description:
      "Remove unnecessary spaces and line breaks to produce a smaller JSON output.",
  },
  {
    icon: "✅",
    title:
      "Validate syntax",
    description:
      "Detect invalid JSON and review a helpful error message with line, column and nearby source details.",
  },
  {
    icon: "📁",
    title:
      "Upload JSON files",
    description:
      "Load JSON content from supported .json and .txt files directly inside the browser.",
  },
  {
    icon: "📊",
    title:
      "JSON statistics",
    description:
      "Review keys, values, objects, arrays, primitive types, nesting depth, lines and character counts.",
  },
  {
    icon: "🌳",
    title:
      "Interactive tree",
    description:
      "Explore nested objects and arrays, search nodes, expand branches and copy JSON paths.",
  },
] as const;

const usageSteps = [
  {
    number: "01",
    title:
      "Add JSON content",
    description:
      "Write or paste JSON in the editor, or switch to file mode and upload a supported JSON or text file.",
  },
  {
    number: "02",
    title:
      "Choose output settings",
    description:
      "Select pretty or minified output, choose indentation and optionally sort object keys.",
  },
  {
    number: "03",
    title:
      "Process the JSON",
    description:
      "Run validation to generate formatted output, statistics and the interactive tree view.",
  },
  {
    number: "04",
    title:
      "Copy or download",
    description:
      "Review the output, make manual changes if needed, then copy or download it as JSON or plain text.",
  },
] as const;

const syntaxRules = [
  {
    title:
      "Use double quotes",
    description:
      "JSON property names and string values must use double quotation marks.",
    validExample:
      '{"name":"ConverterHub"}',
    invalidExample:
      "{'name':'ConverterHub'}",
  },
  {
    title:
      "Do not use trailing commas",
    description:
      "The final property or array item must not be followed by a comma.",
    validExample:
      '{"active":true}',
    invalidExample:
      '{"active":true,}',
  },
  {
    title:
      "Use supported values",
    description:
      "JSON supports strings, numbers, booleans, null, objects and arrays.",
    validExample:
      '{"value":null}',
    invalidExample:
      '{"value":undefined}',
  },
  {
    title:
      "Close every structure",
    description:
      "Every opening brace or bracket must have a matching closing brace or bracket.",
    validExample:
      '{"items":[1,2]}',
    invalidExample:
      '{"items":[1,2}',
  },
] as const;

const faqItems = [
  {
    question:
      "What does the JSON Formatter do?",
    answer:
      "It validates JSON syntax and generates readable pretty-formatted output or compact minified output. It also provides statistics and an interactive tree view.",
  },
  {
    question:
      "Are uploaded JSON files sent to a server?",
    answer:
      "The file-upload component reads supported files inside the browser. The formatting, validation, statistics and download workflow are designed to run locally in the browser.",
  },
  {
    question:
      "Why is my JSON invalid?",
    answer:
      "Common causes include single quotes, trailing commas, missing commas, incomplete braces or brackets, invalid escape sequences and unsupported values such as undefined, NaN or Infinity.",
  },
  {
    question:
      "Does sorting keys change JSON values?",
    answer:
      "Sorting changes the order of object property names. It does not change the property values and does not reorder array items.",
  },
  {
    question:
      "Can I edit the generated result?",
    answer:
      "Yes. The output editor is editable. Copy and download actions use the current edited result, while statistics and the tree view continue to represent the last processed JSON.",
  },
  {
    question:
      "Which files can I upload?",
    answer:
      "The current tool accepts .json and .txt files up to the configured upload limit.",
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
    "JSON formatting",
    "JSON validation",
    "JSON minification",
    "JSON file upload",
    "JSON statistics",
    "JSON tree view",
    "JSON path copy",
    "JSON download",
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

export default function JsonFormatterPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html:
            JSON.stringify(
              softwareApplicationSchema,
            ),
        }}
      />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html:
            JSON.stringify(
              faqSchema,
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
                href="/text-tools"
                className="font-medium transition hover:text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
              >
                Text Tools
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
                JSON Formatter
              </span>
            </nav>
          </div>
        </section>

        <section className="border-b border-blue-100 bg-gradient-to-br from-blue-50 via-white to-cyan-50">
          <div className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
            <div className="mx-auto max-w-4xl text-center">
              <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl border border-blue-200 bg-white text-4xl shadow-sm">
                <span aria-hidden="true">
                  🧾
                </span>
              </div>

              <p className="mt-6 text-xs font-semibold uppercase tracking-[0.2em] text-blue-700">
                Browser-based JSON tool
              </p>

              <h1 className="mt-3 text-4xl font-bold tracking-tight text-gray-950 sm:text-5xl lg:text-6xl">
                JSON Formatter,
                Validator and Minifier
              </h1>

              <p className="mx-auto mt-5 max-w-3xl text-base leading-8 text-gray-600 sm:text-lg">
                Format, validate, minify
                and inspect JSON directly
                in your browser. Review
                syntax errors, analyse the
                data structure and explore
                nested values in a visual
                tree.
              </p>

              <div className="mt-8 flex flex-wrap justify-center gap-3">
                <span className="inline-flex min-h-10 items-center justify-center rounded-full border border-blue-200 bg-white px-4 py-2 text-sm font-semibold text-blue-800 shadow-sm">
                  ✓ Pretty formatting
                </span>

                <span className="inline-flex min-h-10 items-center justify-center rounded-full border border-blue-200 bg-white px-4 py-2 text-sm font-semibold text-blue-800 shadow-sm">
                  ✓ Syntax validation
                </span>

                <span className="inline-flex min-h-10 items-center justify-center rounded-full border border-blue-200 bg-white px-4 py-2 text-sm font-semibold text-blue-800 shadow-sm">
                  ✓ JSON tree view
                </span>

                <span className="inline-flex min-h-10 items-center justify-center rounded-full border border-blue-200 bg-white px-4 py-2 text-sm font-semibold text-blue-800 shadow-sm">
                  ✓ Local processing
                </span>
              </div>
            </div>
          </div>
        </section>

        <section
          aria-labelledby="json-formatter-tool-heading"
          className="bg-gray-50"
        >
          <div className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8 lg:py-16">
            <div className="sr-only">
              <h2 id="json-formatter-tool-heading">
                JSON Formatter tool
              </h2>
            </div>

            <JsonFormatter />
          </div>
        </section>

        <section className="border-t border-gray-200 bg-white">
          <div className="mx-auto w-full max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
            <div className="mx-auto max-w-3xl text-center">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-blue-700">
                Tool features
              </p>

              <h2 className="mt-3 text-3xl font-bold tracking-tight text-gray-950 sm:text-4xl">
                Everything needed to
                inspect and clean JSON
              </h2>

              <p className="mt-4 text-base leading-7 text-gray-600">
                Use one workflow for
                validation, formatting,
                minification, analysis,
                tree exploration, copy and
                download.
              </p>
            </div>

            <div className="mt-10 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
              {featureItems.map(
                (feature) => (
                  <article
                    key={
                      feature.title
                    }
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
                      {
                        feature.description
                      }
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
                Format JSON in four steps
              </h2>
            </div>

            <ol className="mt-10 grid gap-5 md:grid-cols-2 xl:grid-cols-4">
              {usageSteps.map(
                (step) => (
                  <li
                    key={
                      step.number
                    }
                    className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm"
                  >
                    <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-blue-600 text-sm font-bold text-white">
                      {step.number}
                    </span>

                    <h3 className="mt-5 text-lg font-semibold text-gray-950">
                      {step.title}
                    </h3>

                    <p className="mt-2 text-sm leading-7 text-gray-600">
                      {
                        step.description
                      }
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
                JSON syntax guide
              </p>

              <h2 className="mt-3 text-3xl font-bold tracking-tight text-gray-950 sm:text-4xl">
                Common rules for valid JSON
              </h2>

              <p className="mt-4 text-base leading-7 text-gray-600">
                Review these rules when
                validation reports a syntax
                error.
              </p>
            </div>

            <div className="mt-10 grid gap-5 lg:grid-cols-2">
              {syntaxRules.map(
                (rule) => (
                  <article
                    key={
                      rule.title
                    }
                    className="rounded-2xl border border-gray-200 bg-gray-50 p-6"
                  >
                    <h3 className="text-lg font-semibold text-gray-950">
                      {rule.title}
                    </h3>

                    <p className="mt-2 text-sm leading-7 text-gray-600">
                      {
                        rule.description
                      }
                    </p>

                    <div className="mt-5 grid gap-3 sm:grid-cols-2">
                      <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4">
                        <p className="text-xs font-semibold uppercase tracking-wide text-emerald-700">
                          Valid
                        </p>

                        <code className="mt-2 block break-all font-mono text-xs leading-6 text-emerald-950">
                          {
                            rule.validExample
                          }
                        </code>
                      </div>

                      <div className="rounded-xl border border-red-200 bg-red-50 p-4">
                        <p className="text-xs font-semibold uppercase tracking-wide text-red-700">
                          Invalid
                        </p>

                        <code className="mt-2 block break-all font-mono text-xs leading-6 text-red-950">
                          {
                            rule.invalidExample
                          }
                        </code>
                      </div>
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
                  Privacy-focused workflow
                </p>

                <h2 className="mt-2 text-2xl font-bold tracking-tight text-gray-950 sm:text-3xl">
                  JSON is processed inside
                  your browser
                </h2>

                <p className="mt-4 max-w-4xl text-base leading-8 text-gray-600">
                  The tool uses browser APIs
                  to read supported files,
                  parse JSON, generate
                  formatted output, calculate
                  statistics and create
                  downloads. Avoid entering
                  sensitive information on
                  shared or untrusted
                  devices.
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
                JSON Formatter FAQ
              </h2>
            </div>

            <div className="mt-10 space-y-4">
              {faqItems.map(
                (item) => (
                  <details
                    key={
                      item.question
                    }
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
                Explore more Text Tools
              </h2>

              <p className="mx-auto mt-3 max-w-2xl text-sm leading-7 text-gray-300">
                Generate passwords, convert
                text case, count words,
                remove duplicate lines and
                format structured data.
              </p>

              <Link
                href="/text-tools"
                className="mt-6 inline-flex min-h-12 items-center justify-center rounded-xl bg-white px-6 py-3 text-sm font-semibold text-gray-950 transition hover:bg-blue-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-gray-950"
              >
                View all Text Tools
              </Link>
            </div>
          </div>
        </section>
      </main>
    </>
  );
}
