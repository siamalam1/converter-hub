import { fileConverterCategories } from "@/data/file-converter-catalog";
import type { Tool } from "@/types/tool";

export type ToolSegment = {
  slug: string;
  name: string;
  shortName: string;
  description: string;
  href: string;
  accent: string;
  tools: Tool[];
};

const converterCategoryTools: Tool[] = fileConverterCategories.map((category) => ({
  title: `${category.name} Converter`,
  description: category.description,
  href: `/converter/file-converter/${category.slug}`,
  emoji: category.emoji,
}));

export const toolSegments: ToolSegment[] = [
  {
    slug: "convert",
    name: "Convert",
    shortName: "Convert",
    description: "Convert files through the complete self-hosted format catalog.",
    href: "/converter/file-converter",
    accent: "blue",
    tools: converterCategoryTools,
  },
  {
    slug: "compress",
    name: "Compress",
    shortName: "Compress",
    description: "Reduce image and PDF file size with focused controls.",
    href: "/compress",
    accent: "emerald",
    tools: [
      { title: "Image Compressor", description: "Reduce image size with quality or target-size controls.", href: "/image-tools/image-compressor", emoji: "IMG" },
      { title: "PDF Compressor", description: "Reduce PDF size while preserving readable output.", href: "/pdf-tools/compress-pdf", emoji: "PDF" },
    ],
  },
  {
    slug: "organize",
    name: "Organize",
    shortName: "Organize",
    description: "Edit images and organize PDF pages in two clean workspaces.",
    href: "/organize",
    accent: "violet",
    tools: [
      { title: "Image Editor", description: "Resize and crop images from one workspace.", href: "/image-tools/image-resizer", emoji: "IMG" },
      { title: "PDF Organizer", description: "Merge and split PDF documents from one workspace.", href: "/pdf-tools/pdf-merge", emoji: "PDF" },
    ],
  },
  {
    slug: "generate",
    name: "Generate",
    shortName: "Generate",
    description: "Create codes, credentials, metadata, and website index files.",
    href: "/generate",
    accent: "amber",
    tools: [
      { title: "QR & Barcode Generator", description: "Create QR codes and common barcode formats.", href: "/qr-tools/qr-code-generator", emoji: "QR" },
      { title: "Password Generator", description: "Create strong passwords with configurable rules.", href: "/text-tools/password-generator", emoji: "KEY" },
      { title: "Metadata Generator", description: "Create SEO, Open Graph, and social card metadata.", href: "/seo-tools/meta-tag-generator", emoji: "SEO" },
      { title: "Website Index Generator", description: "Create robots.txt rules and XML sitemaps.", href: "/seo-tools/robots-txt-generator", emoji: "WEB" },
    ],
  },
  {
    slug: "text-data",
    name: "Text & Data",
    shortName: "Text & Data",
    description: "Transform text, format structured data, and calculate everyday conversions.",
    href: "/text-tools",
    accent: "rose",
    tools: [
      { title: "Text Case Converter", description: "Change case, count text, remove duplicates, and create slugs.", href: "/text-tools/text-case-converter", emoji: "Aa" },
      { title: "Data Formatter", description: "Format, validate, and inspect JSON or XML.", href: "/text-tools/json-formatter", emoji: "{}" },
      { title: "Unit Converter", description: "Convert measurement units quickly.", href: "/converter/unit-converter", emoji: "UNIT" },
      { title: "Currency Converter", description: "Convert fiat and supported digital currencies.", href: "/converter/currency-converter", emoji: "FX" },
    ],
  },
  {
    slug: "api",
    name: "API",
    shortName: "API",
    description: "Use ConverterHub conversion engines from your own application.",
    href: "/developers",
    accent: "slate",
    tools: [
      { title: "ConverterHub API", description: "Manage keys, inspect endpoints, and test conversion requests.", href: "/developers", emoji: "API" },
    ],
  },
];

export const directoryTools = Array.from(new Map(toolSegments.flatMap((segment) => segment.tools).map((tool) => [tool.href, tool])).values());
