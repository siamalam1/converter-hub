import ImageResizer from "@/components/image-resizer/ImageResizer";
import { createPageMetadata } from "@/lib/page-metadata";

export const metadata = createPageMetadata({
  title: "Image Resizer",
  description:
    "Resize supported images locally in your browser with aspect-ratio and output-format controls.",
  path: "/image-tools/image-resizer",
});

export default function ImageResizerPage() {
  return (
    <main>
      <ImageResizer />
    </main>
  );
}
