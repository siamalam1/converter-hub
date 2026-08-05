import PdfOrganizerWorkspace from "@/components/consolidated/PdfOrganizerWorkspace";
import { createPageMetadata } from "@/lib/page-metadata";

export const metadata = createPageMetadata({
  title: "PDF Organizer — Merge & Split PDFs",
  description: "Merge several PDF files or split and extract PDF pages from one workspace.",
  path: "/pdf-tools/pdf-merge",
});

export default function PdfOrganizerPage() {
  return <PdfOrganizerWorkspace />;
}
