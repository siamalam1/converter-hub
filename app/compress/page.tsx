import ActionHubPage from "@/components/ActionHubPage";
import { toolSegments } from "@/data/tool-segments";
import { createPageMetadata } from "@/lib/page-metadata";

export const metadata = createPageMetadata({
  title: "Compress Files — Image & PDF Compressors",
  description:
    "Reduce image and PDF file sizes with simple, focused compression tools.",
  path: "/compress",
});

export default function CompressPage() {
  return (
    <ActionHubPage
      segment={toolSegments.find(
        (segment) =>
          segment.slug === "compress",
      )!}
    />
  );
}
