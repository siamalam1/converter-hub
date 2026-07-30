import type { Metadata } from "next";

import PdfToJpg from "@/components/pdf-to-jpg/PdfToJpg";

export const metadata: Metadata = {
  alternates: {
    canonical: "/pdf-tools/pdf-to-jpg",
  },
  title: "PDF to JPG — Convert PDF Pages to Images",
  description:
    "Convert every page of a PDF into high-quality JPG images directly in your browser. Adjust image quality and rendering resolution before downloading.",
};

export default function PdfToJpgPage() {
  return (
    <main>
      <section className="border-b border-gray-200 bg-gray-50">
        <div className="mx-auto max-w-5xl px-6 py-12 text-center sm:py-16">
          <p className="text-sm font-semibold uppercase tracking-wider text-blue-600">
            PDF Tools
          </p>

          <h1 className="mt-3 text-3xl font-bold tracking-tight text-gray-950 sm:text-4xl">
            PDF to JPG
          </h1>

          <p className="mx-auto mt-4 max-w-2xl text-base leading-7 text-gray-600 sm:text-lg">
            Convert each page of a PDF into a separate JPG image.
            Choose the image quality and rendering resolution, then
            download every generated image individually.
          </p>
        </div>
      </section>

      <PdfToJpg />
    </main>
  );
}
