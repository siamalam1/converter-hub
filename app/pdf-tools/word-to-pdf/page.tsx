import { permanentRedirect } from "next/navigation";

export default function WordToPdfRedirect() {
  permanentRedirect("/converter/file-converter/document/docx");
}
