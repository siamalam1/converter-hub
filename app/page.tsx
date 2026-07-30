import Hero from "@/components/Hero";
import ToolCategories from "@/components/ToolCategories";
import About from "@/components/About";
import CTA from "@/components/CTA";
import { createPageMetadata } from "@/lib/page-metadata";

export const metadata = createPageMetadata({
  title: "ConverterHub — Free Online Image, PDF, Text & SEO Tools",
  description:
    "Use browser-based tools for images, PDFs, text, QR codes, SEO, units, and currencies without creating an account.",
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
