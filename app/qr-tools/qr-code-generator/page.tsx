import type { Metadata } from "next";

import QrCodeGenerator from "@/components/qr-code-generator/QrCodeGenerator";

export const metadata: Metadata = {
  alternates: {
    canonical: "/qr-tools/qr-code-generator",
  },
  title: "QR Code Generator — Create Custom QR Codes",
  description:
    "Generate a custom QR code from text, URLs, contact details, or other content. Adjust the size, margin, error correction, and colors, then download the QR code as a PNG image.",
};

export default function QrCodeGeneratorPage() {
  return (
    <main>
      <section className="border-b border-gray-200 bg-gray-50">
        <div className="mx-auto max-w-5xl px-6 py-12 text-center sm:py-16">
          <p className="text-sm font-semibold uppercase tracking-wider text-blue-600">
            QR Tools
          </p>

          <h1 className="mt-3 text-3xl font-bold tracking-tight text-gray-950 sm:text-4xl">
            QR Code Generator
          </h1>

          <p className="mx-auto mt-4 max-w-2xl text-base leading-7 text-gray-600 sm:text-lg">
            Create a custom QR code from a URL, text, contact detail,
            email address, phone number, or other content. Customize its
            size, recovery level, margin, and colors before downloading
            the PNG image.
          </p>
        </div>
      </section>

      <QrCodeGenerator />
    </main>
  );
}
