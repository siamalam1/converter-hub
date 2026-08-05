import MetadataGeneratorWorkspace from "@/components/consolidated/MetadataGeneratorWorkspace";
import { createPageMetadata } from "@/lib/page-metadata";

export const metadata = createPageMetadata({
  title: "Metadata Generator — SEO & Social Cards",
  description: "Create SEO, Open Graph, and social card metadata in one workspace.",
  path: "/seo-tools/meta-tag-generator",
});

export default function MetadataGeneratorPage() {
  return <MetadataGeneratorWorkspace />;
}
