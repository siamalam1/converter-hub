import ActionHubPage from "@/components/ActionHubPage";
import { toolSegments } from "@/data/tool-segments";
import { createPageMetadata } from "@/lib/page-metadata";

export const metadata = createPageMetadata({
  title: "Organize Files — Merge, Split, Resize & Crop",
  description:
    "Organize PDFs and images with merge, split, resize, and crop tools.",
  path: "/organize",
});

export default function OrganizePage() {
  return (
    <ActionHubPage
      segment={toolSegments.find(
        (segment) =>
          segment.slug === "organize",
      )!}
    />
  );
}
