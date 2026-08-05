import WebsiteIndexWorkspace from "@/components/consolidated/WebsiteIndexWorkspace";
import { createPageMetadata } from "@/lib/page-metadata";

export const metadata = createPageMetadata({
  title: "Website Index Generator — Robots.txt & Sitemap",
  description: "Create robots.txt crawler rules and XML sitemaps from one workspace.",
  path: "/seo-tools/robots-txt-generator",
});

export default function WebsiteIndexGeneratorPage() {
  return <WebsiteIndexWorkspace />;
}
