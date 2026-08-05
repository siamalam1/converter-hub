import { permanentRedirect } from "next/navigation";

export default function DuplicateLinesRedirect() {
  permanentRedirect("/text-tools/text-case-converter");
}
