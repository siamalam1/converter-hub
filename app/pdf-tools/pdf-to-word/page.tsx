import type { Metadata } from "next";

import PdfToWord from "@/components/pdf-to-word/PdfToWord";

export const metadata: Metadata = {
  alternates: {
    canonical: "/pdf-tools/pdf-to-word",
  },
  title: "PDF to Word — Convert PDF to Editable DOCX",
  description:
    "Convert selectable PDF text into an editable Word document directly in your browser. Preserve page breaks, organize paragraphs, and download the generated DOCX file.",
};

export default function PdfToWordPage() {
  return (
    <main>
      <section className="border-b border-gray-200 bg-gray-50">
        <div className="mx-auto max-w-5xl px-6 py-12 text-center sm:py-16">
          <p className="text-sm font-semibold uppercase tracking-wider text-blue-600">
            PDF Tools
          </p>

          <h1 className="mt-3 text-3xl font-bold tracking-tight text-gray-950 sm:text-4xl">
            PDF to Word
          </h1>

          <p className="mx-auto mt-4 max-w-2xl text-base leading-7 text-gray-600 sm:text-lg">
            Extract selectable text from a PDF and convert it into an
            editable Word document. Choose the output structure,
            paragraph spacing, and page organization before
            downloading.
          </p>
        </div>
      </section>

      <PdfToWord />
    </main>
  );
}
