"use client";

import ToolWorkspace from "@/components/consolidated/ToolWorkspace";
import PdfMerge from "@/components/pdf-merge/PdfMerge";
import PdfSplit from "@/components/pdf-split/PdfSplit";

export default function PdfOrganizerWorkspace() {
  return <ToolWorkspace label="Organize" title="PDF Organizer" description="Combine PDFs or extract the pages you need from one clear workspace." tabs={[
    { id: "merge", label: "Merge PDFs", description: "Arrange and combine multiple PDF files into one document.", content: <PdfMerge /> },
    { id: "split", label: "Split PDF", description: "Extract every page, a page range, or selected pages.", content: <PdfSplit /> },
  ]} />;
}
