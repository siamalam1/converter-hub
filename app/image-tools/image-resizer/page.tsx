import ImageEditorWorkspace from "@/components/consolidated/ImageEditorWorkspace";
import { createPageMetadata } from "@/lib/page-metadata";

export const metadata = createPageMetadata({
  title: "Image Editor — Resize & Crop Images",
  description: "Resize and crop supported images locally from one clean image workspace.",
  path: "/image-tools/image-resizer",
});

export default function ImageEditorPage() {
  return <ImageEditorWorkspace />;
}
