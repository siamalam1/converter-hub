import CategoryPage from "@/components/CategoryPage";
import { seoTools } from "@/data/seo-tools";
import { createPageMetadata } from "@/lib/page-metadata";

export const metadata = createPageMetadata({
  title: "Online SEO Generators",
  description:
    "Generate and validate metadata, social cards, robots.txt, sitemaps, and URL slugs for websites.",
  path: "/seo-tools",
});

export default function SEOToolsPage() {
  return (
    <CategoryPage
      badge="🚀 SEO Tools"
      title="Professional SEO Tools"
      description="Generate SEO resources and optimize your website for search engines."
      currentPage="SEO Tools"
      tools={seoTools}
    />
  );
}
