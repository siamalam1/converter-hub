import type { Metadata } from "next";

import BarcodeGenerator from "@/components/barcode-generator/BarcodeGenerator";

export const metadata: Metadata = {
  alternates: {
    canonical: "/qr-tools/barcode-generator",
  },
  title: "Barcode Generator — Create Custom Barcode Images",
  description:
    "Generate custom Code 128, Code 39, EAN, UPC, ITF-14, MSI, and Pharmacode barcode images. Adjust dimensions, labels, margins, and colors before downloading the PNG file.",
};

export default function BarcodeGeneratorPage() {
  return (
    <main>
      <section className="border-b border-gray-200 bg-gray-50">
        <div className="mx-auto max-w-5xl px-6 py-12 text-center sm:py-16">
          <p className="text-sm font-semibold uppercase tracking-wider text-blue-600">
            QR Tools
          </p>

          <h1 className="mt-3 text-3xl font-bold tracking-tight text-gray-950 sm:text-4xl">
            Barcode Generator
          </h1>

          <p className="mx-auto mt-4 max-w-2xl text-base leading-7 text-gray-600 sm:text-lg">
            Create custom barcodes for products, inventory, orders, and
            packaging. Choose a barcode format, customize its dimensions
            and colors, then download the generated PNG image.
          </p>
        </div>
      </section>

      <BarcodeGenerator />
    </main>
  );
}
