import Breadcrumb from "@/components/Breadcrumb";
import ToolCard from "@/components/ToolCard";
import ToolPageHero from "@/components/ToolPageHero";
import { imageTools } from "@/data/image-tools";
import { createPageMetadata } from "@/lib/page-metadata";

export const metadata = createPageMetadata({
  title: "Online Image Tools",
  description:
    "Compress, resize, crop, convert, and combine supported images into PDF files directly in your browser.",
  path: "/image-tools",
});

export default function ImageToolsPage() {
  return (
    <main className="bg-gray-50">
      <div className="mx-auto max-w-7xl px-6 py-12">
        <Breadcrumb currentPage="Image Tools" />

        <ToolPageHero
          badge="🖼️ Image Tools"
          title="Powerful Online Image Tools"
          description="Compress, resize, crop, convert and optimize your images with fast, secure and easy-to-use online tools."
        />

        <section className="mt-16">
          <div className="mb-10">
            <h2 className="text-3xl font-bold text-gray-900">
              Available Image Tools
            </h2>

            <p className="mt-3 text-lg text-gray-600">
              Choose a tool below to start editing your images.
            </p>
          </div>

          <div className="grid gap-8 md:grid-cols-2 xl:grid-cols-3">
            {imageTools.map((tool) => (
              <ToolCard
                key={tool.title}
                title={tool.title}
                description={tool.description}
                href={tool.href}
                emoji={tool.emoji}
              />
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
