import { permanentRedirect } from "next/navigation";

export default function CharacterCounterRedirect() {
  permanentRedirect("/text-tools/text-case-converter");
}
