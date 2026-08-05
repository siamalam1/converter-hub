import { permanentRedirect } from "next/navigation";

export default function ImageToPdfRedirect() {
  permanentRedirect("/converter/file-converter/image");
}
