import CategoryPage from "@/components/CategoryPage";
import { seoTools } from "@/data/seo-tools";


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