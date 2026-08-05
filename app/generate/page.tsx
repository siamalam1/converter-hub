import ActionHubPage from "@/components/ActionHubPage";
import { toolSegments } from "@/data/tool-segments";
import { createPageMetadata } from "@/lib/page-metadata";

export const metadata = createPageMetadata({
  title: "Generate — QR, Barcode, Password & SEO Tools",
  description:
    "Generate QR codes, barcodes, passwords, metadata, sitemaps, and social previews.",
  path: "/generate",
});

export default function GeneratePage() {
  return (
    <ActionHubPage
      segment={toolSegments.find(
        (segment) =>
          segment.slug === "generate",
      )!}
    />
  );
}
