import type { Metadata } from "next";

import ImageToPdf from "@/components/image-to-pdf/ImageToPdf";

export const metadata: Metadata = {
  alternates: {
    canonical: "/image-tools/image-to-pdf",
  },
  title: "Image to PDF — Convert JPG, PNG & WebP to PDF",
  description:
    "Convert one or multiple images into a PDF directly in your browser. Reorder pages and customize the page size, orientation, and margins.",
};

export default function ImageToPdfPage() {
  return (
    <main>
      <section className="border-b border-gray-200 bg-gray-50">
        <div className="mx-auto max-w-5xl px-6 py-12 text-center sm:py-16">
          <p className="text-sm font-semibold uppercase tracking-wider text-blue-600">
            Image Tools
          </p>

          <h1 className="mt-3 text-3xl font-bold tracking-tight text-gray-950 sm:text-4xl">
            Image to PDF
          </h1>

          <p className="mx-auto mt-4 max-w-2xl text-base leading-7 text-gray-600 sm:text-lg">
            Turn JPG, PNG, WebP, and other supported images into one
            PDF. Arrange the page order, customize the layout, and
            download the finished document.
          </p>
        </div>
      </section>

      <ImageToPdf />
    </main>
  );
}
