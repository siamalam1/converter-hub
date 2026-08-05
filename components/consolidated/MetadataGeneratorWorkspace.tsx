"use client";

import ToolWorkspace from "@/components/consolidated/ToolWorkspace";
import { MetaTagGenerator } from "@/components/meta-tag-generator";
import { OpenGraphGenerator } from "@/components/open-graph-generator";
import { TwitterCardGenerator } from "@/components/twitter-card-generator";

export default function MetadataGeneratorWorkspace() {
  return <ToolWorkspace label="Generate" title="Metadata Generator" description="Create search and social metadata from one organized workspace." tabs={[
    { id: "seo", label: "SEO meta tags", description: "Generate titles, descriptions, canonical URLs, and robots directives.", content: <MetaTagGenerator /> },
    { id: "open-graph", label: "Open Graph", description: "Prepare rich social previews for Open Graph-compatible platforms.", content: <OpenGraphGenerator /> },
    { id: "social-card", label: "Social card", description: "Generate X/Twitter Card metadata and preview the result.", content: <TwitterCardGenerator /> },
  ]} />;
}
