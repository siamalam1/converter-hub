import Hero from "@/components/Hero";
import ToolCategories from "@/components/ToolCategories";
import About from "@/components/About";
import CTA from "@/components/CTA";
import { createPageMetadata } from "@/lib/page-metadata";

export const metadata = createPageMetadata({
  title: "ConverterHub — Convert, Compress, Organize & Generate",
  description:
    "Convert files from one workspace, then quickly access compression, organization, generation, text, data, and API tools.",
  path: "/",
});

export default function Home() {
  return (
    <main>
      <Hero />
      <ToolCategories />
      <About />
      <CTA />
    </main>
  );
}
