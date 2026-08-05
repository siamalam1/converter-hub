import type { Metadata } from "next";

import PdfCompressor from "@/components/pdf-compressor/PdfCompressor";

export const metadata: Metadata = {
  alternates: {
    canonical: "/pdf-tools/compress-pdf",
  },
  title: "PDF Compressor — Reduce PDF File Size",
  description:
    "Optimize and reduce PDF file size directly in your browser. Choose a compression level and download the optimized document.",
};

export default function CompressPdfPage() {
  return (
    <main>
      <section className="border-b border-gray-200 bg-gray-50">
        <div className="mx-auto max-w-5xl px-6 py-12 text-center sm:py-16">
          <p className="text-sm font-semibold uppercase tracking-wider text-blue-600">
            PDF Tools
          </p>

          <h1 className="mt-3 text-3xl font-bold tracking-tight text-gray-950 sm:text-4xl">
            PDF Compressor
          </h1>

          <p className="mx-auto mt-4 max-w-2xl text-base leading-7 text-gray-600 sm:text-lg">
            Optimize a PDF directly in your browser. Choose a
            compression level, compare the original and output sizes,
            and download the optimized document.
          </p>
        </div>
      </section>

      <PdfCompressor />
    </main>
  );
}
