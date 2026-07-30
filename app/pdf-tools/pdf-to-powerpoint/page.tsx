import type { Metadata } from "next";

import PdfToPowerPoint from "@/components/pdf-to-powerpoint/PdfToPowerPoint";

export const metadata: Metadata = {
  alternates: {
    canonical: "/pdf-tools/pdf-to-powerpoint",
  },
  title: "PDF to PowerPoint — Convert PDF Pages to PPTX Slides",
  description:
    "Convert every PDF page into a PowerPoint slide directly in your browser. Choose the slide layout, rendering quality, and page fitting before downloading the PPTX file.",
};

export default function PdfToPowerPointPage() {
  return (
    <main>
      <section className="border-b border-gray-200 bg-gray-50">
        <div className="mx-auto max-w-5xl px-6 py-12 text-center sm:py-16">
          <p className="text-sm font-semibold uppercase tracking-wider text-blue-600">
            PDF Tools
          </p>

          <h1 className="mt-3 text-3xl font-bold tracking-tight text-gray-950 sm:text-4xl">
            PDF to PowerPoint
          </h1>

          <p className="mx-auto mt-4 max-w-2xl text-base leading-7 text-gray-600 sm:text-lg">
            Convert each page of a PDF into a separate PowerPoint
            slide. Choose the slide dimensions, rendering quality, and
            page-fitting method before downloading the presentation.
          </p>
        </div>
      </section>

      <PdfToPowerPoint />
    </main>
  );
}
