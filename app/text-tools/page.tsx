import ActionHubPage from "@/components/ActionHubPage";
import { toolSegments } from "@/data/tool-segments";
import { createPageMetadata } from "@/lib/page-metadata";

export const metadata = createPageMetadata({
  title: "Text & Data Tools",
  description: "Transform text, format structured data, and calculate unit or currency conversions.",
  path: "/text-tools",
});

export default function TextToolsPage() {
  return <ActionHubPage segment={toolSegments.find((segment) => segment.slug === "text-data")!} />;
}
