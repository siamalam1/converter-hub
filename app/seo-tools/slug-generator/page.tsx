import { permanentRedirect } from "next/navigation";

export default function SlugGeneratorRedirect() {
  permanentRedirect("/text-tools/text-case-converter");
}
