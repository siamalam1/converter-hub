import { permanentRedirect } from "next/navigation";

export default function PdfToPowerPointRedirect() {
  permanentRedirect("/converter/file-converter/document/pdf");
}
