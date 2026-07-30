import type { Metadata } from "next";

import PdfSplit from "@/components/pdf-split/PdfSplit";

export const metadata: Metadata = {
  alternates: {
    canonical: "/pdf-tools/pdf-split",
  },
  title: "Split PDF — Extract Pages from a PDF",
  description:
    "Split a PDF into individual pages, extract a page range, or select specific pages directly in your browser.",
};

export default function PdfSplitPage() {
  return (
    <main>
      <section className="border-b border-gray-200 bg-gray-50">
        <div className="mx-auto max-w-5xl px-6 py-12 text-center sm:py-16">
          <p className="text-sm font-semibold uppercase tracking-wider text-blue-600">
            PDF Tools
          </p>

          <h1 className="mt-3 text-3xl font-bold tracking-tight text-gray-950 sm:text-4xl">
            Split PDF
          </h1>

          <p className="mx-auto mt-4 max-w-2xl text-base leading-7 text-gray-600 sm:text-lg">
            Split every page into separate PDF files, extract a
            continuous page range, or create a new PDF from selected
            pages.
          </p>
        </div>
      </section>

      <PdfSplit />
    </main>
  );
}
