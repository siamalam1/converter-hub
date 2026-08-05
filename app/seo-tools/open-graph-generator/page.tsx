import { permanentRedirect } from "next/navigation";

export default function OpenGraphGeneratorRedirect() {
  permanentRedirect("/seo-tools/meta-tag-generator");
}
