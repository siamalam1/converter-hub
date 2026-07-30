import type {
  Metadata,
} from "next";

import Link from "next/link";

import {
  XmlFormatter,
} from "@/components/xml-formatter";
import { absoluteSiteUrl } from "@/lib/site-url";

const PAGE_URL = absoluteSiteUrl(
  "/text-tools/xml-formatter",
);

const PAGE_TITLE =
  "XML Formatter, Validator and Minifier";

const PAGE_DESCRIPTION =
  "Format, beautify, validate, minify and inspect XML online. Upload XML files, review parser errors, analyse document statistics and explore XML in an interactive tree.";

export const metadata: Metadata = {
  title:
    PAGE_TITLE,

  description:
    PAGE_DESCRIPTION,

  keywords: [
    "XML formatter",
    "XML validator",
    "XML beautifier",
    "XML minifier",
    "format XML online",
    "validate XML online",
    "XML syntax checker",
    "XML viewer",
    "XML tree viewer",
    "online XML tool",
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
      "✨",

    title:
      "Beautify XML",

    description:
      "Convert compact or difficult-to-read XML into a clean, indented and readable document.",
  },
  {
    icon:
      "📦",

    title:
      "Minify XML",

    description:
      "Remove unnecessary formatting whitespace and create a compact XML result.",
  },
  {
    icon:
      "✅",

    title:
      "Validate syntax",

    description:
      "Detect malformed XML and review parser details, error location and nearby source content.",
  },
  {
    icon:
      "📁",

    title:
      "Upload XML files",

    description:
      "Read supported .xml and .txt files locally inside the browser.",
  },
  {
    icon:
      "📊",

    title:
      "Document statistics",

    description:
      "Inspect elements, attributes, text nodes, namespaces, CDATA, comments and nesting depth.",
  },
  {
    icon:
      "🌳",

    title:
      "Interactive XML tree",

    description:
      "Expand nodes, inspect attributes, search document values and copy reusable XML paths.",
  },
] as const;

const usageSteps = [
  {
    number:
      "01",

    title:
      "Add XML content",

    description:
      "Write or paste XML in the editor, or switch to file mode and upload a supported XML or text file.",
  },
  {
    number:
      "02",

    title:
      "Choose formatting options",

    description:
      "Select pretty or minified output, choose indentation and control declaration and comment preservation.",
  },
  {
    number:
      "03",

    title:
      "Process the XML",

    description:
      "Run strict XML validation to generate output, document statistics and the interactive tree view.",
  },
  {
    number:
      "04",

    title:
      "Copy or download",

    description:
      "Review or edit the generated result, then copy it or download it as XML or plain text.",
  },
] as const;

const syntaxRules = [
  {
    title:
      "Close every element",

    description:
      "Every non-self-closing opening tag must have a matching closing tag.",

    validExample:
      "<name>Argentina Kit</name>",

    invalidExample:
      "<name>Argentina Kit",
  },
  {
    title:
      "Match opening and closing tags",

    description:
      "Closing element names must exactly match their opening element names.",

    validExample:
      "<product></product>",

    invalidExample:
      "<product></item>",
  },
  {
    title:
      "Quote attribute values",

    description:
      "XML attribute values must be enclosed in single or double quotation marks.",

    validExample:
      '<product id="1"/>',

    invalidExample:
      "<product id=1/>",
  },
  {
    title:
      "Use one root element",

    description:
      "A well-formed XML document must contain one top-level root element.",

    validExample:
      "<catalog><product/></catalog>",

    invalidExample:
      "<catalog/><product/>",
  },
] as const;

const faqItems = [
  {
    question:
      "What does the XML Formatter do?",

    answer:
      "It validates XML syntax and generates readable pretty-formatted output or compact minified output. It also provides document statistics and an interactive tree view.",
  },
  {
    question:
      "Are uploaded XML files sent to a server?",

    answer:
      "The current file workflow reads supported files inside the browser. Parsing, formatting, statistics and downloads are designed to run locally in the browser.",
  },
  {
    question:
      "Why is my XML invalid?",

    answer:
      "Common causes include mismatched tags, unclosed elements, missing attribute quotes, duplicate attributes, invalid entity references and multiple root elements.",
  },
  {
    question:
      "Can the tool preserve XML declarations and comments?",

    answer:
      "Yes. Formatting options allow you to preserve or remove the XML declaration and comments from generated output.",
  },
  {
    question:
      "Can I edit the formatted XML result?",

    answer:
      "Yes. The result editor is editable. Copy and download actions use the current edited result.",
  },
  {
    question:
      "Which files can I upload?",

    answer:
      "The current tool accepts supported .xml and .txt files within the configured file-size and input-length limits.",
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
    "XML formatting",
    "XML validation",
    "XML minification",
    "XML file upload",
    "XML statistics",
    "XML tree view",
    "XML path copy",
    "XML download",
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

export default function XmlFormatterPage() {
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
                XML Formatter
              </span>
            </nav>
          </div>
        </section>

        <section className="border-b border-blue-100 bg-gradient-to-br from-blue-50 via-white to-cyan-50">
          <div className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
            <div className="mx-auto max-w-4xl text-center">
              <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl border border-blue-200 bg-white text-4xl shadow-sm">
                <span aria-hidden="true">
                  📄
                </span>
              </div>

              <p className="mt-6 text-xs font-semibold uppercase tracking-[0.2em] text-blue-700">
                Browser-based XML tool
              </p>

              <h1 className="mt-3 text-4xl font-bold tracking-tight text-gray-950 sm:text-5xl lg:text-6xl">
                XML Formatter, Validator and
                Minifier
              </h1>

              <p className="mx-auto mt-5 max-w-3xl text-base leading-8 text-gray-600 sm:text-lg">
                Format, validate, minify and
                inspect XML directly in your
                browser. Review parser
                errors, analyse document
                structure and explore nodes
                in an interactive tree.
              </p>

              <div className="mt-8 flex flex-wrap justify-center gap-3">
                <span className="inline-flex min-h-10 items-center justify-center rounded-full border border-blue-200 bg-white px-4 py-2 text-sm font-semibold text-blue-800 shadow-sm">
                  ✓ Pretty formatting
                </span>

                <span className="inline-flex min-h-10 items-center justify-center rounded-full border border-blue-200 bg-white px-4 py-2 text-sm font-semibold text-blue-800 shadow-sm">
                  ✓ Strict validation
                </span>

                <span className="inline-flex min-h-10 items-center justify-center rounded-full border border-blue-200 bg-white px-4 py-2 text-sm font-semibold text-blue-800 shadow-sm">
                  ✓ XML tree view
                </span>

                <span className="inline-flex min-h-10 items-center justify-center rounded-full border border-blue-200 bg-white px-4 py-2 text-sm font-semibold text-blue-800 shadow-sm">
                  ✓ Local processing
                </span>
              </div>
            </div>
          </div>
        </section>

        <section
          aria-labelledby="xml-formatter-tool-heading"
          className="bg-gray-50"
        >
          <div className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8 lg:py-16">
            <h2
              id="xml-formatter-tool-heading"
              className="sr-only"
            >
              XML Formatter tool
            </h2>

            <XmlFormatter />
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
                inspect and format XML
              </h2>

              <p className="mt-4 text-base leading-7 text-gray-600">
                Use one workflow for XML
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
                Format XML in four steps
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
                XML syntax guide
              </p>

              <h2 className="mt-3 text-3xl font-bold tracking-tight text-gray-950 sm:text-4xl">
                Common rules for valid XML
              </h2>

              <p className="mt-4 text-base leading-7 text-gray-600">
                Review these rules when the
                XML parser reports a syntax
                or document-structure error.
              </p>
            </div>

            <div className="mt-10 grid gap-5 lg:grid-cols-2">
              {syntaxRules.map(
                (rule) => (
                  <article
                    key={rule.title}
                    className="rounded-2xl border border-gray-200 bg-gray-50 p-6"
                  >
                    <h3 className="text-lg font-semibold text-gray-950">
                      {rule.title}
                    </h3>

                    <p className="mt-2 text-sm leading-7 text-gray-600">
                      {rule.description}
                    </p>

                    <div className="mt-5 grid gap-3 sm:grid-cols-2">
                      <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4">
                        <p className="text-xs font-semibold uppercase tracking-wide text-emerald-700">
                          Valid
                        </p>

                        <code className="mt-2 block break-all font-mono text-xs leading-6 text-emerald-950">
                          {rule.validExample}
                        </code>
                      </div>

                      <div className="rounded-xl border border-red-200 bg-red-50 p-4">
                        <p className="text-xs font-semibold uppercase tracking-wide text-red-700">
                          Invalid
                        </p>

                        <code className="mt-2 block break-all font-mono text-xs leading-6 text-red-950">
                          {rule.invalidExample}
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
                  XML is processed inside
                  your browser
                </h2>

                <p className="mt-4 max-w-4xl text-base leading-8 text-gray-600">
                  The tool uses browser APIs
                  to read supported files,
                  parse XML, generate
                  formatted output,
                  calculate statistics and
                  create downloads. Avoid
                  entering sensitive data on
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
                XML Formatter FAQ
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
