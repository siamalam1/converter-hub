import type { Metadata } from "next";

import WordToPdf from "@/components/word-to-pdf/WordToPdf";

export const metadata: Metadata = {
  alternates: {
    canonical: "/pdf-tools/word-to-pdf",
  },
  title: "Word to PDF — Convert DOCX Documents to PDF",
  description:
    "Convert DOCX Word documents into PDF files directly in your browser. Choose the page size, orientation, and margins before downloading.",
};

export default function WordToPdfPage() {
  return (
    <main>
      <section className="border-b border-gray-200 bg-gray-50">
        <div className="mx-auto max-w-5xl px-6 py-12 text-center sm:py-16">
          <p className="text-sm font-semibold uppercase tracking-wider text-blue-600">
            PDF Tools
          </p>

          <h1 className="mt-3 text-3xl font-bold tracking-tight text-gray-950 sm:text-4xl">
            Word to PDF
          </h1>

          <p className="mx-auto mt-4 max-w-2xl text-base leading-7 text-gray-600 sm:text-lg">
            Convert a DOCX Word document into a PDF directly in your
            browser. Choose the page size, orientation, and margins,
            then download the generated document.
          </p>
        </div>
      </section>

      <WordToPdf />
    </main>
  );
}
