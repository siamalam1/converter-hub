import { permanentRedirect } from "next/navigation";

export default function PdfToJpgRedirect() {
  permanentRedirect("/converter/file-converter/document/pdf");
}
