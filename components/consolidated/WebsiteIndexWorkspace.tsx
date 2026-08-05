"use client";

import ToolWorkspace from "@/components/consolidated/ToolWorkspace";
import { RobotsTxtGenerator } from "@/components/robots-txt-generator";
import { SitemapGenerator } from "@/components/sitemap-generator";

export default function WebsiteIndexWorkspace() {
  return <ToolWorkspace label="Generate" title="Website Index Generator" description="Create crawler rules and XML sitemaps without moving between separate tools." tabs={[
    { id: "robots", label: "Robots.txt", description: "Build and validate crawler access rules and sitemap references.", content: <RobotsTxtGenerator /> },
    { id: "sitemap", label: "XML sitemap", description: "Build and validate a structured XML sitemap for website URLs.", content: <SitemapGenerator /> },
  ]} />;
}
