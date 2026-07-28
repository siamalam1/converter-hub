import Breadcrumb from "@/components/Breadcrumb";
import ToolCard from "@/components/ToolCard";
import ToolPageHero from "@/components/ToolPageHero";
import type { Tool } from "@/types/tool";

type CategoryPageProps = {
  badge: string;
  title: string;
  description: string;
  currentPage: string;
  tools: Tool[];
};

export default function CategoryPage({
  badge,
  title,
  description,
  currentPage,
  tools,
}: CategoryPageProps) {
  return (
    <main className="bg-gray-50">
      <div className="mx-auto max-w-7xl px-6 py-12">
        <Breadcrumb currentPage={currentPage} />

        <ToolPageHero
          badge={badge}
          title={title}
          description={description}
        />

        <section className="mt-16">
          <div className="mb-10">
            <h2 className="text-3xl font-bold text-gray-900">
              Available Tools
            </h2>

            <p className="mt-3 text-lg text-gray-600">
              Choose a tool below to get started.
            </p>
          </div>

          <div className="grid gap-8 md:grid-cols-2 xl:grid-cols-3">
            {tools.map((tool) => (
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