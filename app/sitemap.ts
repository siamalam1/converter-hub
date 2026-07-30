import type { MetadataRoute } from "next";

import { absoluteSiteUrl } from "@/lib/site-url";

const sitemapRoutes = [
  {
    pathname: "/",
    changeFrequency: "weekly",
    priority: 1,
  },
  {
    pathname: "/converter",
    changeFrequency: "monthly",
    priority: 0.8,
  },
  {
    pathname: "/converter/currency-converter",
    changeFrequency: "weekly",
    priority: 0.8,
  },
  {
    pathname: "/converter/unit-converter",
    changeFrequency: "monthly",
    priority: 0.8,
  },
  {
    pathname: "/image-tools",
    changeFrequency: "monthly",
    priority: 0.8,
  },
  {
    pathname: "/image-tools/image-compressor",
    changeFrequency: "monthly",
    priority: 0.7,
  },
  {
    pathname: "/image-tools/image-converter",
    changeFrequency: "monthly",
    priority: 0.7,
  },
  {
    pathname: "/image-tools/image-cropper",
    changeFrequency: "monthly",
    priority: 0.7,
  },
  {
    pathname: "/image-tools/image-resizer",
    changeFrequency: "monthly",
    priority: 0.7,
  },
  {
    pathname: "/image-tools/image-to-pdf",
    changeFrequency: "monthly",
    priority: 0.7,
  },
  {
    pathname: "/pdf-tools",
    changeFrequency: "monthly",
    priority: 0.8,
  },
  {
    pathname: "/pdf-tools/compress-pdf",
    changeFrequency: "monthly",
    priority: 0.7,
  },
  {
    pathname: "/pdf-tools/pdf-merge",
    changeFrequency: "monthly",
    priority: 0.7,
  },
  {
    pathname: "/pdf-tools/pdf-split",
    changeFrequency: "monthly",
    priority: 0.7,
  },
  {
    pathname: "/pdf-tools/pdf-to-jpg",
    changeFrequency: "monthly",
    priority: 0.7,
  },
  {
    pathname: "/pdf-tools/pdf-to-powerpoint",
    changeFrequency: "monthly",
    priority: 0.7,
  },
  {
    pathname: "/pdf-tools/pdf-to-word",
    changeFrequency: "monthly",
    priority: 0.7,
  },
  {
    pathname: "/pdf-tools/word-to-pdf",
    changeFrequency: "monthly",
    priority: 0.7,
  },
  {
    pathname: "/qr-tools",
    changeFrequency: "monthly",
    priority: 0.8,
  },
  {
    pathname: "/qr-tools/barcode-generator",
    changeFrequency: "monthly",
    priority: 0.7,
  },
  {
    pathname: "/qr-tools/qr-code-generator",
    changeFrequency: "monthly",
    priority: 0.7,
  },
  {
    pathname: "/seo-tools",
    changeFrequency: "monthly",
    priority: 0.8,
  },
  {
    pathname: "/seo-tools/meta-tag-generator",
    changeFrequency: "monthly",
    priority: 0.7,
  },
  {
    pathname: "/seo-tools/open-graph-generator",
    changeFrequency: "monthly",
    priority: 0.7,
  },
  {
    pathname: "/seo-tools/robots-txt-generator",
    changeFrequency: "monthly",
    priority: 0.7,
  },
  {
    pathname: "/seo-tools/sitemap-generator",
    changeFrequency: "monthly",
    priority: 0.7,
  },
  {
    pathname: "/seo-tools/slug-generator",
    changeFrequency: "monthly",
    priority: 0.7,
  },
  {
    pathname: "/seo-tools/twitter-card-generator",
    changeFrequency: "monthly",
    priority: 0.7,
  },
  {
    pathname: "/text-tools",
    changeFrequency: "monthly",
    priority: 0.8,
  },
  {
    pathname: "/text-tools/character-counter",
    changeFrequency: "monthly",
    priority: 0.7,
  },
  {
    pathname: "/text-tools/json-formatter",
    changeFrequency: "monthly",
    priority: 0.7,
  },
  {
    pathname: "/text-tools/password-generator",
    changeFrequency: "monthly",
    priority: 0.7,
  },
  {
    pathname: "/text-tools/remove-duplicate-lines",
    changeFrequency: "monthly",
    priority: 0.7,
  },
  {
    pathname: "/text-tools/text-case-converter",
    changeFrequency: "monthly",
    priority: 0.7,
  },
  {
    pathname: "/text-tools/word-counter",
    changeFrequency: "monthly",
    priority: 0.7,
  },
  {
    pathname: "/text-tools/xml-formatter",
    changeFrequency: "monthly",
    priority: 0.7,
  },
] as const;

export default function sitemap(): MetadataRoute.Sitemap {
  return sitemapRoutes.map(
    ({ pathname, changeFrequency, priority }) => ({
      url: absoluteSiteUrl(pathname),
      changeFrequency,
      priority,
    }),
  );
}
