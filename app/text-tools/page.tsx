import CategoryPage from "@/components/CategoryPage";
import { textTools } from "@/data/text-tools";
import { createPageMetadata } from "@/lib/page-metadata";

export const metadata = createPageMetadata({
  title: "Online Text Tools",
  description:
    "Count, transform, deduplicate, format, and generate text securely with focused browser-based tools.",
  path: "/text-tools",
});

export default function TextToolsPage() {
  return (
    <CategoryPage
      badge="📝 Text Tools"
      title="Useful Text Tools"
      description="A collection of useful online tools for text editing, formatting and productivity."
      currentPage="Text Tools"
      tools={textTools}
    />
  );
}
