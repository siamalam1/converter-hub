import { permanentRedirect } from "next/navigation";

export default function PdfToWordRedirect() {
  permanentRedirect("/converter/file-converter/document/pdf");
}
