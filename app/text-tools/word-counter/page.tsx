import type {
  Metadata,
} from "next";

import Link from "next/link";

import {
  WordCounter,
} from "@/components/word-counter";
import { absoluteSiteUrl } from "@/lib/site-url";

const PAGE_TITLE =
  "Word Counter – Count Words, Characters and Reading Time";

const PAGE_DESCRIPTION =
  "Count words, characters, sentences, paragraphs, keyword density, reading time and speaking time. Analyse typed text or extract text from documents, spreadsheets, PDFs and images.";

const PAGE_PATH =
  "/text-tools/word-counter";

const PAGE_URL =
  absoluteSiteUrl(PAGE_PATH);

export const metadata: Metadata = {
  title: PAGE_TITLE,

  description:
    PAGE_DESCRIPTION,

  keywords: [
    "word counter",
    "character counter",
    "sentence counter",
    "paragraph counter",
    "reading time calculator",
    "speaking time calculator",
    "keyword density checker",
    "document word counter",
    "PDF word counter",
    "image text counter",
    "OCR word counter",
  ],

  alternates: {
    canonical: PAGE_PATH,
  },

  openGraph: {
    type: "website",
    title: PAGE_TITLE,
    description:
      PAGE_DESCRIPTION,
    url: PAGE_PATH,
    siteName: "ConverterHub",
  },

  twitter: {
    card: "summary_large_image",
    title: PAGE_TITLE,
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
    icon: "📝",
    title:
      "Live text analysis",
    description:
      "Count words, characters, sentences, paragraphs and lines automatically while writing or editing.",
  },
  {
    icon: "📄",
    title:
      "Document extraction",
    description:
      "Extract readable text from plain-text files, PDFs, DOCX documents and spreadsheets.",
  },
  {
    icon: "🖼️",
    title:
      "Image OCR",
    description:
      "Recognise text inside PNG, JPG, JPEG and WebP images before analysing the extracted content.",
  },
  {
    icon: "🔍",
    title:
      "Keyword density",
    description:
      "Discover frequently used words, occurrence counts and keyword-density percentages.",
  },
  {
    icon: "⏱️",
    title:
      "Time estimates",
    description:
      "Estimate silent reading time, speaking time and different reading-pace ranges.",
  },
  {
    icon: "🔒",
    title:
      "Browser-based processing",
    description:
      "Text and supported files are processed using the browser-based tool without requiring a custom upload API.",
  },
] as const;

const supportedFormats = [
  {
    category:
      "Plain-text files",
    formats:
      "TXT, MD, JSON, XML, HTML, HTM, CSS, JS, JSX, TS and TSX",
  },
  {
    category:
      "Documents",
    formats:
      "PDF and DOCX",
  },
  {
    category:
      "Spreadsheets",
    formats:
      "XLSX, XLS and CSV",
  },
  {
    category:
      "Images",
    formats:
      "PNG, JPG, JPEG and WebP",
  },
] as const;

const faqItems = [
  {
    question:
      "How does the Word Counter calculate words?",
    answer:
      "The tool detects sequences of Unicode letters and numbers, including words containing apostrophes. The result updates whenever the current text changes.",
  },
  {
    question:
      "Can the Word Counter analyse PDF and DOCX files?",
    answer:
      "Yes. Select Upload Document and choose a supported PDF or DOCX file. The tool extracts readable text and places it in an editable preview before analysis.",
  },
  {
    question:
      "Can it count words from an image?",
    answer:
      "Yes. Select Upload Image and choose a PNG, JPG, JPEG or WebP image. OCR attempts to recognise the visible text, which can then be reviewed and corrected.",
  },
  {
    question:
      "Why can OCR results contain mistakes?",
    answer:
      "OCR accuracy depends on image resolution, text size, contrast, rotation, background noise, language and font style. Review extracted image text before relying on the final count.",
  },
  {
    question:
      "How is reading time estimated?",
    answer:
      "Reading time is estimated by dividing the detected word count by an average reading speed. Speaking time uses a slower words-per-minute value.",
  },
  {
    question:
      "What does lexical diversity mean?",
    answer:
      "Lexical diversity compares the number of unique words with the total word count. A higher percentage generally indicates greater vocabulary variety.",
  },
] as const;

const softwareApplicationStructuredData = {
  "@context":
    "https://schema.org",

  "@type":
    "SoftwareApplication",

  name:
    "ConverterHub Word Counter",

  applicationCategory:
    "UtilitiesApplication",

  operatingSystem:
    "Any",

  description:
    PAGE_DESCRIPTION,

  url:
    PAGE_URL,

  offers: {
    "@type": "Offer",
    price: "0",
    priceCurrency: "USD",
  },

  featureList: [
    "Word counting",
    "Character counting",
    "Sentence counting",
    "Paragraph counting",
    "Keyword density analysis",
    "Reading time estimation",
    "Speaking time estimation",
    "PDF text extraction",
    "DOCX text extraction",
    "Spreadsheet text extraction",
    "Image OCR",
  ],
};

const faqStructuredData = {
  "@context":
    "https://schema.org",

  "@type":
    "FAQPage",

  mainEntity:
    faqItems.map((item) => ({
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
    })),
};

export default function WordCounterPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html:
            JSON.stringify(
              softwareApplicationStructuredData,
            ),
        }}
      />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html:
            JSON.stringify(
              faqStructuredData,
            ),
        }}
      />

      <main className="bg-gray-50">
        <section className="border-b border-gray-200 bg-white">
          <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
            <nav
              aria-label="Breadcrumb"
              className="mb-8"
            >
              <ol className="flex flex-wrap items-center gap-2 text-sm text-gray-600">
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

                <li
                  aria-current="page"
                  className="font-semibold text-gray-950"
                >
                  Word Counter
                </li>
              </ol>
            </nav>

            <div className="mx-auto max-w-4xl text-center">
              <div className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-4 py-2 text-sm font-semibold text-blue-800">
                <span
                  aria-hidden="true"
                >
                  📝
                </span>

                Free online text analysis
              </div>

              <h1 className="mt-6 text-3xl font-bold tracking-tight text-gray-950 sm:text-4xl lg:text-5xl">
                Word Counter
              </h1>

              <p className="mx-auto mt-5 max-w-3xl text-base leading-8 text-gray-600 sm:text-lg">
                Count words, characters,
                sentences, paragraphs,
                keyword density, reading
                time and speaking time.
                Write text directly or
                extract it from documents,
                spreadsheets, PDFs and
                images.
              </p>

              <div className="mt-7 flex flex-wrap justify-center gap-2">
                {[
                  "Live counting",
                  "Document support",
                  "Image OCR",
                  "Keyword density",
                  "Reading time",
                ].map((label) => (
                  <span
                    key={label}
                    className="rounded-full border border-gray-200 bg-gray-50 px-3 py-1.5 text-xs font-semibold text-gray-700"
                  >
                    {label}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section
          aria-label="Word Counter tool"
          className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8"
        >
          <WordCounter />
        </section>

        <section
          aria-labelledby="word-counter-features-heading"
          className="border-y border-gray-200 bg-white"
        >
          <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
            <div className="mx-auto max-w-3xl text-center">
              <p className="text-xs font-semibold uppercase tracking-wide text-blue-600">
                Tool features
              </p>

              <h2
                id="word-counter-features-heading"
                className="mt-2 text-2xl font-bold tracking-tight text-gray-950 sm:text-3xl"
              >
                More than a basic word
                counter
              </h2>

              <p className="mt-4 text-base leading-7 text-gray-600">
                Analyse text structure,
                vocabulary, reading length
                and content extracted from
                multiple supported file
                formats.
              </p>
            </div>

            <div className="mt-10 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {featureItems.map(
                (feature) => (
                  <article
                    key={feature.title}
                    className="rounded-2xl border border-gray-200 bg-gray-50 p-5"
                  >
                    <span
                      aria-hidden="true"
                      className="flex h-12 w-12 items-center justify-center rounded-xl bg-white text-2xl shadow-sm"
                    >
                      {feature.icon}
                    </span>

                    <h3 className="mt-5 text-base font-semibold text-gray-950">
                      {feature.title}
                    </h3>

                    <p className="mt-2 text-sm leading-6 text-gray-600">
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

        <section
          aria-labelledby="supported-word-counter-files-heading"
          className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8"
        >
          <div className="grid gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:items-start">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-blue-600">
                File support
              </p>

              <h2
                id="supported-word-counter-files-heading"
                className="mt-2 text-2xl font-bold tracking-tight text-gray-950 sm:text-3xl"
              >
                Supported documents and
                images
              </h2>

              <p className="mt-4 text-base leading-7 text-gray-600">
                Choose the appropriate
                source tab before selecting
                a document or image. File
                size limits vary by
                category.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              {supportedFormats.map(
                (item) => (
                  <article
                    key={item.category}
                    className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm"
                  >
                    <h3 className="text-sm font-semibold text-gray-950">
                      {item.category}
                    </h3>

                    <p className="mt-2 text-sm leading-6 text-gray-600">
                      {item.formats}
                    </p>
                  </article>
                ),
              )}
            </div>
          </div>
        </section>

        <section
          aria-labelledby="word-counter-faq-heading"
          className="border-t border-gray-200 bg-white"
        >
          <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
            <div className="text-center">
              <p className="text-xs font-semibold uppercase tracking-wide text-blue-600">
                Common questions
              </p>

              <h2
                id="word-counter-faq-heading"
                className="mt-2 text-2xl font-bold tracking-tight text-gray-950 sm:text-3xl"
              >
                Word Counter FAQ
              </h2>
            </div>

            <div className="mt-10 space-y-4">
              {faqItems.map(
                (item) => (
                  <details
                    key={item.question}
                    className="group rounded-2xl border border-gray-200 bg-gray-50 p-5 open:bg-white open:shadow-sm"
                  >
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-left text-base font-semibold text-gray-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2">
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

                    <p className="mt-4 border-t border-gray-200 pt-4 text-sm leading-7 text-gray-600">
                      {item.answer}
                    </p>
                  </details>
                ),
              )}
            </div>
          </div>
        </section>
      </main>
    </>
  );
}
