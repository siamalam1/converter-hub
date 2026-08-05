import { permanentRedirect } from "next/navigation";

export default function ImageConverterRedirect() {
  permanentRedirect("/converter/file-converter/image");
}
