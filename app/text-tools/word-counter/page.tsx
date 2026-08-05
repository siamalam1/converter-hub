import { permanentRedirect } from "next/navigation";

export default function WordCounterRedirect() {
  permanentRedirect("/text-tools/text-case-converter");
}
