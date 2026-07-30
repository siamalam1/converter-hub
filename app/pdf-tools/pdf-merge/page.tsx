import type { Metadata } from "next";

import PdfMerge from "@/components/pdf-merge/PdfMerge";

export const metadata: Metadata = {
  alternates: {
    canonical: "/pdf-tools/pdf-merge",
  },
  title: "Merge PDF — Combine Multiple PDF Files",
  description:
    "Merge multiple PDF files into one document directly in your browser. Reorder files, combine every page, and download the merged PDF.",
};

export default function PdfMergePage() {
  return (
    <main>
      <section className="border-b border-gray-200 bg-gray-50">
        <div className="mx-auto max-w-5xl px-6 py-12 text-center sm:py-16">
          <p className="text-sm font-semibold uppercase tracking-wider text-blue-600">
            PDF Tools
          </p>

          <h1 className="mt-3 text-3xl font-bold tracking-tight text-gray-950 sm:text-4xl">
            Merge PDF
          </h1>

          <p className="mx-auto mt-4 max-w-2xl text-base leading-7 text-gray-600 sm:text-lg">
            Combine multiple PDF files into one document. Arrange the
            files in your preferred order and download the finished
            PDF securely from your browser.
          </p>
        </div>
      </section>

      <PdfMerge />
    </main>
  );
}
