import type { Metadata } from "next";
import Link from "next/link";

import {
  RemoveDuplicateLines,
} from "@/components/remove-duplicate-lines";
import { absoluteSiteUrl } from "@/lib/site-url";

const pageUrl = absoluteSiteUrl(
  "/text-tools/remove-duplicate-lines",
);

const pageTitle =
  "Remove Duplicate Lines Online from Text, PDF, DOCX, Excel and Images";

const pageDescription =
  "Remove repeated lines from text, PDF, DOCX, Excel, CSV, plain-text files and images. Extract content, review duplicate groups, keep first or last occurrences, copy results and download TXT.";

export const metadata: Metadata = {
  title: pageTitle,
  description: pageDescription,

  keywords: [
    "remove duplicate lines",
    "duplicate line remover",
    "remove repeated lines",
    "remove duplicate text",
    "remove duplicates from PDF",
    "remove duplicates from DOCX",
    "remove duplicates from Excel",
    "remove duplicates from CSV",
    "remove duplicate lines from image",
    "online duplicate line remover",
    "unique line generator",
    "remove duplicate list items",
  ],

  alternates: {
    canonical: pageUrl,
  },

  openGraph: {
    title: pageTitle,
    description: pageDescription,
    url: pageUrl,
    siteName: "ConverterHub",
    type: "website",
    locale: "en_US",
  },

  twitter: {
    card: "summary_large_image",
    title: pageTitle,
    description: pageDescription,
  },

  robots: {
    index: true,
    follow: true,

    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
};

const supportedFormats = [
  {
    category: "Direct text",
    icon: "📝",
    formats: "Write or paste text directly",
    description:
      "Enter lists, names, URLs, emails, keywords, records, paragraphs, or any other line-based content.",
  },
  {
    category: "Plain-text files",
    icon: "📃",
    formats:
      "TXT, MD, JSON, XML, HTML, CSS, JS, JSX, TS and TSX",
    description:
      "Read line-based text directly from supported plain-text and source-code files.",
  },
  {
    category: "PDF documents",
    icon: "📕",
    formats: "PDF",
    description:
      "Extract selectable text from PDF documents and analyse repeated lines.",
  },
  {
    category: "Word documents",
    icon: "📘",
    formats: "DOCX",
    description:
      "Extract readable content from modern Microsoft Word documents.",
  },
  {
    category: "Spreadsheets",
    icon: "📊",
    formats: "XLSX, XLS and CSV",
    description:
      "Extract rows and cell-based content from spreadsheets before duplicate detection.",
  },
  {
    category: "Images with text",
    icon: "🖼️",
    formats: "PNG, JPG, JPEG and WebP",
    description:
      "Use browser-based OCR to recognise visible text before removing repeated lines.",
  },
] as const;

const featureCards = [
  {
    icon: "🔎",
    title: "Detailed duplicate detection",
    description:
      "See every repeated line, occurrence count, original line numbers, preserved occurrence and removed occurrences.",
  },
  {
    icon: "📄",
    title: "Document text extraction",
    description:
      "Extract readable text from PDF, DOCX, Excel, CSV and supported plain-text files.",
  },
  {
    icon: "👁️",
    title: "Image OCR support",
    description:
      "Recognise visible text from PNG, JPG, JPEG and WebP images before duplicate processing.",
  },
  {
    icon: "🔠",
    title: "Case comparison control",
    description:
      "Choose whether uppercase and lowercase versions should be considered identical or different.",
  },
  {
    icon: "↔️",
    title: "Whitespace normalisation",
    description:
      "Trim surrounding spaces and optionally treat repeated internal whitespace as a single space.",
  },
  {
    icon: "📌",
    title: "Keep first or last",
    description:
      "Choose whether the first matching occurrence or the final matching occurrence should remain.",
  },
  {
    icon: "↕️",
    title: "Flexible result sorting",
    description:
      "Keep original order or sort unique lines alphabetically, reverse alphabetically, shortest first or longest first.",
  },
  {
    icon: "📊",
    title: "Complete statistics",
    description:
      "Review original lines, unique lines, duplicates removed, duplicate groups, empty lines and reduction percentages.",
  },
  {
    icon: "✏️",
    title: "Editable extracted text",
    description:
      "Correct OCR, PDF, document or spreadsheet extraction before running duplicate detection.",
  },
  {
    icon: "📋",
    title: "Copy and download",
    description:
      "Edit the final output, copy it to the clipboard or download it as a local TXT file.",
  },
  {
    icon: "🔒",
    title: "Browser-based processing",
    description:
      "Text and selected files are processed inside the browser without requiring a server upload.",
  },
  {
    icon: "📱",
    title: "Responsive interface",
    description:
      "Use the tool comfortably on desktop computers, tablets and mobile devices.",
  },
] as const;

const howToUseSteps = [
  {
    number: "01",
    title: "Choose a content source",
    description:
      "Select Write Text, Upload Document or Upload Image depending on where the repeated lines are located.",
  },
  {
    number: "02",
    title: "Enter text or select a file",
    description:
      "Paste line-based text directly or upload a supported PDF, DOCX, spreadsheet, plain-text file or image.",
  },
  {
    number: "03",
    title: "Review extracted content",
    description:
      "For documents and images, inspect the extracted text and correct any line breaks or OCR mistakes.",
  },
  {
    number: "04",
    title: "Choose comparison options",
    description:
      "Configure case sensitivity, whitespace handling, empty-line removal, preserved occurrence and result sorting.",
  },
  {
    number: "05",
    title: "Remove duplicate lines",
    description:
      "Run the processor to generate unique lines, duplicate statistics and detailed matched groups.",
  },
  {
    number: "06",
    title: "Copy or download the result",
    description:
      "Review and edit the final output before copying it or downloading it as a TXT file.",
  },
] as const;

const useCases = [
  "Clean duplicate email-address lists",
  "Remove repeated URLs or domain names",
  "Deduplicate names, IDs or product codes",
  "Clean copied spreadsheet rows",
  "Remove repeated keywords and tags",
  "Analyse repeated PDF or DOCX lines",
  "Extract and clean text from screenshots",
  "Prepare unique data for imports",
] as const;

const faqItems = [
  {
    question:
      "Can this tool remove duplicate lines from uploaded files?",
    answer:
      "Yes. It can extract and analyse text from supported plain-text files, PDF documents, DOCX files, XLSX and XLS spreadsheets, CSV files and supported image formats.",
  },
  {
    question: "Which image formats are supported?",
    answer:
      "The image source supports PNG, JPG, JPEG and WebP files. OCR is used to recognise visible text before duplicate detection.",
  },
  {
    question:
      "Does the tool support old Microsoft Word DOC files?",
    answer:
      "The current document extractor supports DOCX files. The older binary DOC format is not included in the current extraction workflow.",
  },
  {
    question:
      "Can it process scanned PDF documents?",
    answer:
      "Standard PDF extraction works best when the PDF contains selectable text. Image-only or scanned PDFs may not produce readable text unless a separate PDF OCR workflow is added.",
  },
  {
    question:
      "What does case-sensitive comparison mean?",
    answer:
      "When case-sensitive comparison is enabled, values such as Apple, apple and APPLE are treated as different lines. When it is disabled, they can be grouped as duplicates.",
  },
  {
    question:
      "Can spaces affect duplicate detection?",
    answer:
      "Yes. You can trim surrounding whitespace and optionally normalise repeated internal spaces or tabs before comparing lines.",
  },
  {
    question:
      "Can I keep the final occurrence instead of the first?",
    answer:
      "Yes. The occurrence setting lets you preserve either the first matching line or the last matching line.",
  },
  {
    question:
      "Will sorting change the original line numbers?",
    answer:
      "No. Sorting changes the final output order only. Duplicate-group details continue to show line numbers from the original input.",
  },
  {
    question:
      "Can I edit extracted text before processing?",
    answer:
      "Yes. Text extracted from documents, spreadsheets, PDFs and images appears in an editable preview before duplicate processing.",
  },
  {
    question: "Can I edit the final result?",
    answer:
      "Yes. The final output remains editable. Manual changes affect copied and downloaded output, while the processing statistics continue to represent the original generated result.",
  },
  {
    question:
      "Are my files uploaded to a server?",
    answer:
      "The tool is designed to run extraction and duplicate processing inside the browser. Selected files remain associated with the local browser session.",
  },
  {
    question: "What file is downloaded?",
    answer:
      "The processed output is downloaded as remove-duplicate-lines-result.txt.",
  },
] as const;

const softwareApplicationSchema = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: "Remove Duplicate Lines",
  applicationCategory: "UtilitiesApplication",
  operatingSystem:
    "Any operating system with a modern web browser",
  url: pageUrl,
  description: pageDescription,
  browserRequirements:
    "Requires JavaScript and a modern browser.",

  featureList: [
    "Direct text duplicate removal",
    "PDF text extraction",
    "DOCX text extraction",
    "XLSX, XLS and CSV extraction",
    "Image OCR text extraction",
    "Case-sensitive comparison",
    "Whitespace normalisation",
    "Keep first or last occurrence",
    "Result sorting",
    "Duplicate group details",
    "TXT download",
  ],

  offers: {
    "@type": "Offer",
    price: "0",
    priceCurrency: "USD",
  },
};

const breadcrumbSchema = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",

  itemListElement: [
    {
      "@type": "ListItem",
      position: 1,
      name: "Home",
      item: absoluteSiteUrl("/"),
    },
    {
      "@type": "ListItem",
      position: 2,
      name: "Text Tools",
      item: absoluteSiteUrl("/text-tools"),
    },
    {
      "@type": "ListItem",
      position: 3,
      name: "Remove Duplicate Lines",
      item: pageUrl,
    },
  ],
};

const faqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",

  mainEntity: faqItems.map((item) => ({
    "@type": "Question",
    name: item.question,

    acceptedAnswer: {
      "@type": "Answer",
      text: item.answer,
    },
  })),
};

export default function RemoveDuplicateLinesPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(
            softwareApplicationSchema,
          ),
        }}
      />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(
            breadcrumbSchema,
          ),
        }}
      />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(
            faqSchema,
          ),
        }}
      />

      <main className="bg-gray-50">
        <section className="border-b border-gray-200 bg-white">
          <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
            <nav
              aria-label="Breadcrumb"
              className="overflow-x-auto"
            >
              <ol className="flex min-w-max items-center gap-2 text-sm text-gray-600">
                <li>
                  <Link
                    href="/"
                    className="font-medium transition hover:text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
                  >
                    Home
                  </Link>
                </li>

                <li
                  aria-hidden="true"
                  className="text-gray-400"
                >
                  /
                </li>

                <li>
                  <Link
                    href="/text-tools"
                    className="font-medium transition hover:text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
                  >
                    Text Tools
                  </Link>
                </li>

                <li
                  aria-hidden="true"
                  className="text-gray-400"
                >
                  /
                </li>

                <li>
                  <span
                    aria-current="page"
                    className="font-semibold text-gray-950"
                  >
                    Remove Duplicate Lines
                  </span>
                </li>
              </ol>
            </nav>

            <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-center">
              <div>
                <div className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-3 py-1.5 text-sm font-semibold text-blue-700">
                  <span aria-hidden="true">
                    🧹
                  </span>

                  Text, document and image tool
                </div>

                <h1 className="mt-5 max-w-4xl text-3xl font-bold tracking-tight text-gray-950 sm:text-4xl lg:text-5xl">
                  Remove Duplicate Lines from
                  Text, PDF, DOCX, Excel and
                  Images
                </h1>

                <p className="mt-5 max-w-3xl text-base leading-8 text-gray-600 sm:text-lg">
                  Enter text directly or
                  extract readable content
                  from supported documents,
                  spreadsheets and images.
                  Find repeated lines, inspect
                  every occurrence, preserve
                  the first or final match,
                  and download a clean
                  unique-line result.
                </p>

                <div className="mt-6 flex flex-wrap gap-3 text-sm font-medium text-gray-700">
                  {[
                    "PDF and DOCX",
                    "Excel and CSV",
                    "Image OCR",
                    "Duplicate groups",
                    "TXT download",
                  ].map((item) => (
                    <span
                      key={item}
                      className="rounded-full border border-gray-200 bg-gray-50 px-3 py-1.5"
                    >
                      {item}
                    </span>
                  ))}
                </div>
              </div>

              <aside className="rounded-3xl border border-blue-200 bg-blue-50 p-6 shadow-sm">
                <span
                  aria-hidden="true"
                  className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-3xl shadow-sm"
                >
                  🔒
                </span>

                <h2 className="mt-5 text-lg font-semibold text-blue-950">
                  Private browser-based workflow
                </h2>

                <p className="mt-2 text-sm leading-6 text-blue-900">
                  Selected text and files are
                  processed inside the browser.
                  Review extracted content
                  before generating the final
                  unique-line result.
                </p>

                <div className="mt-5 space-y-3">
                  {[
                    "No account required",
                    "Editable extracted text",
                    "Local TXT download",
                  ].map((item) => (
                    <div
                      key={item}
                      className="flex items-center gap-3 text-sm font-semibold text-blue-950"
                    >
                      <span
                        aria-hidden="true"
                        className="flex h-6 w-6 items-center justify-center rounded-full bg-white text-xs"
                      >
                        ✓
                      </span>

                      {item}
                    </div>
                  ))}
                </div>
              </aside>
            </div>
          </div>
        </section>

        <section
          aria-label="Remove Duplicate Lines tool"
          className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8"
        >
          <RemoveDuplicateLines />
        </section>

        <section className="border-y border-gray-200 bg-white">
          <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
            <div className="max-w-3xl">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-blue-600">
                Supported sources
              </p>

              <h2 className="mt-3 text-2xl font-bold tracking-tight text-gray-950 sm:text-3xl">
                Remove duplicate lines from
                multiple file types
              </h2>

              <p className="mt-4 text-base leading-7 text-gray-600">
                Use direct text input or
                extract content from
                documents, spreadsheets,
                plain-text files and images.
              </p>
            </div>

            <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {supportedFormats.map(
                (format) => (
                  <article
                    key={format.category}
                    className="rounded-2xl border border-gray-200 bg-gray-50 p-5"
                  >
                    <span
                      aria-hidden="true"
                      className="flex h-12 w-12 items-center justify-center rounded-xl bg-white text-2xl shadow-sm"
                    >
                      {format.icon}
                    </span>

                    <h3 className="mt-4 text-base font-semibold text-gray-950">
                      {format.category}
                    </h3>

                    <p className="mt-2 text-sm font-semibold text-blue-700">
                      {format.formats}
                    </p>

                    <p className="mt-2 text-sm leading-6 text-gray-600">
                      {format.description}
                    </p>
                  </article>
                ),
              )}
            </div>

            <div className="mt-6 rounded-2xl border border-amber-200 bg-amber-50 px-5 py-5">
              <div className="flex items-start gap-3">
                <span
                  aria-hidden="true"
                  className="mt-0.5 text-xl"
                >
                  ℹ️
                </span>

                <div>
                  <p className="text-sm font-semibold text-amber-950">
                    PDF and OCR extraction
                    notes
                  </p>

                  <p className="mt-1 text-sm leading-6 text-amber-900">
                    Selectable-text PDFs
                    provide the most reliable
                    PDF results. Image-only or
                    scanned PDFs may require a
                    dedicated PDF OCR workflow.
                    Image OCR accuracy depends
                    on text size, contrast,
                    clarity and image quality.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-blue-600">
              Tool features
            </p>

            <h2 className="mt-3 text-2xl font-bold tracking-tight text-gray-950 sm:text-3xl">
              More than a basic duplicate
              text remover
            </h2>

            <p className="mt-4 text-base leading-7 text-gray-600">
              Extract, review, compare,
              organise and export line-based
              content using one responsive
              workflow.
            </p>
          </div>

          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {featureCards.map((feature) => (
              <article
                key={feature.title}
                className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm"
              >
                <span
                  aria-hidden="true"
                  className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-2xl"
                >
                  {feature.icon}
                </span>

                <h3 className="mt-4 text-base font-semibold text-gray-950">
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
          <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
            <div className="max-w-3xl">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-blue-600">
                How to use
              </p>

              <h2 className="mt-3 text-2xl font-bold tracking-tight text-gray-950 sm:text-3xl">
                Remove repeated lines in six
                steps
              </h2>

              <p className="mt-4 text-base leading-7 text-gray-600">
                Follow the same workflow for
                manually entered text,
                uploaded documents and
                images.
              </p>
            </div>

            <ol className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {howToUseSteps.map((step) => (
                <li
                  key={step.number}
                  className="rounded-2xl border border-gray-200 bg-gray-50 p-5"
                >
                  <span className="inline-flex rounded-full bg-blue-600 px-3 py-1 text-xs font-bold text-white">
                    {step.number}
                  </span>

                  <h3 className="mt-4 text-base font-semibold text-gray-950">
                    {step.title}
                  </h3>

                  <p className="mt-2 text-sm leading-6 text-gray-600">
                    {step.description}
                  </p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="grid gap-8 lg:grid-cols-2">
            <div className="rounded-3xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-blue-600">
                Common uses
              </p>

              <h2 className="mt-3 text-2xl font-bold tracking-tight text-gray-950">
                Useful for lists, records and
                extracted documents
              </h2>

              <div className="mt-6 grid gap-3 sm:grid-cols-2">
                {useCases.map((useCase) => (
                  <div
                    key={useCase}
                    className="flex items-start gap-3 rounded-xl border border-gray-200 bg-gray-50 px-4 py-3"
                  >
                    <span
                      aria-hidden="true"
                      className="mt-0.5 text-green-600"
                    >
                      ✓
                    </span>

                    <p className="text-sm font-medium leading-6 text-gray-700">
                      {useCase}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-3xl border border-blue-200 bg-blue-50 p-6 sm:p-8">
              <span
                aria-hidden="true"
                className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-3xl shadow-sm"
              >
                🔐
              </span>

              <p className="mt-6 text-xs font-semibold uppercase tracking-[0.2em] text-blue-700">
                Privacy
              </p>

              <h2 className="mt-3 text-2xl font-bold tracking-tight text-blue-950">
                Process content inside your
                browser
              </h2>

              <p className="mt-4 text-sm leading-7 text-blue-900">
                Duplicate detection,
                editable previews, clipboard
                copying and TXT generation
                run inside the browser.
                Selected content is not
                required to leave the local
                tool interface.
              </p>

              <ul className="mt-6 space-y-3">
                {[
                  "No account or sign-in required",
                  "Review extracted text before processing",
                  "Correct OCR output manually",
                  "Download generated text locally",
                ].map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-3 text-sm font-semibold leading-6 text-blue-950"
                  >
                    <span
                      aria-hidden="true"
                      className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white text-xs"
                    >
                      ✓
                    </span>

                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        <section className="border-t border-gray-200 bg-white">
          <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6 lg:px-8">
            <div className="text-center">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-blue-600">
                Frequently asked questions
              </p>

              <h2 className="mt-3 text-2xl font-bold tracking-tight text-gray-950 sm:text-3xl">
                Remove Duplicate Lines FAQ
              </h2>

              <p className="mx-auto mt-4 max-w-2xl text-base leading-7 text-gray-600">
                Answers about supported
                files, comparison options,
                OCR, PDF extraction, privacy
                and result handling.
              </p>
            </div>

            <div className="mt-8 space-y-4">
              {faqItems.map((item) => (
                <details
                  key={item.question}
                  className="group overflow-hidden rounded-2xl border border-gray-200 bg-gray-50"
                >
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-5 text-left text-sm font-semibold text-gray-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-inset sm:text-base">
                    <span>{item.question}</span>

                    <span
                      aria-hidden="true"
                      className="text-xl text-blue-600 transition-transform group-open:rotate-45"
                    >
                      +
                    </span>
                  </summary>

                  <div className="border-t border-gray-200 bg-white px-5 py-5">
                    <p className="text-sm leading-7 text-gray-600">
                      {item.answer}
                    </p>
                  </div>
                </details>
              ))}
            </div>

            <div className="mt-10 rounded-3xl border border-blue-200 bg-blue-50 px-6 py-8 text-center sm:px-10">
              <h2 className="text-xl font-bold text-blue-950 sm:text-2xl">
                Explore more Text Tools
              </h2>

              <p className="mx-auto mt-3 max-w-2xl text-sm leading-7 text-blue-900">
                Use ConverterHub&apos;s
                other browser-based tools
                for text analysis,
                formatting and generation.
              </p>

              <Link
                href="/text-tools"
                className="mt-6 inline-flex min-h-12 items-center justify-center rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
              >
                Browse Text Tools
              </Link>
            </div>
          </div>
        </section>
      </main>
    </>
  );
}
