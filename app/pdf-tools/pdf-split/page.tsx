import { permanentRedirect } from "next/navigation";

export default function PdfSplitRedirect() {
  permanentRedirect("/pdf-tools/pdf-merge");
}
