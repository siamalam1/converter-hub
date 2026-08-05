import { permanentRedirect } from "next/navigation";

export default function ImageCropperRedirect() {
  permanentRedirect("/image-tools/image-resizer");
}
