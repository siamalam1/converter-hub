import { permanentRedirect } from "next/navigation";

export default function QrToolsRedirect() {
  permanentRedirect("/generate");
}
