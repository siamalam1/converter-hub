import type { MetadataRoute } from "next";

import {
  absoluteSiteUrl,
  getSiteUrl,
} from "@/lib/site-url";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/api/", "/admin/"],
    },
    host: getSiteUrl().origin,
    sitemap: absoluteSiteUrl("/sitemap.xml"),
  };
}
