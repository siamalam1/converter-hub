import { permanentRedirect } from "next/navigation";

export default function SitemapGeneratorRedirect() {
  permanentRedirect("/seo-tools/robots-txt-generator");
}
