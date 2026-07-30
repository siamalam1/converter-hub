import type { Metadata } from "next";

import ImageConverter from "@/components/image-converter/ImageConverter";

export const metadata: Metadata = {
  alternates: {
    canonical: "/image-tools/image-converter",
  },
  title: "Image Converter — Convert JPG, PNG, WebP & AVIF",
  description:
    "Convert images between JPG, PNG, WebP, and AVIF formats directly in your browser. Choose your preferred output format and quality.",
};

export default function ImageConverterPage() {
  return (
    <main>
      <section className="border-b border-gray-200 bg-gray-50">
        <div className="mx-auto max-w-5xl px-6 py-12 text-center sm:py-16">
          <p className="text-sm font-semibold uppercase tracking-wider text-blue-600">
            Image Tools
          </p>

          <h1 className="mt-3 text-3xl font-bold tracking-tight text-gray-950 sm:text-4xl">
            Image Converter
          </h1>

          <p className="mx-auto mt-4 max-w-2xl text-base leading-7 text-gray-600 sm:text-lg">
            Convert JPG, PNG, WebP, and AVIF images securely in your
            browser. Choose an output format, adjust the quality, and
            download the converted file.
          </p>
        </div>
      </section>

      <ImageConverter />
    </main>
  );
}
