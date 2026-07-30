import ImageCropper from "@/components/image-cropper/ImageCropper";
import { createPageMetadata } from "@/lib/page-metadata";

export const metadata = createPageMetadata({
  title: "Image Cropper",
  description:
    "Crop supported images locally in your browser with freeform or fixed-aspect controls.",
  path: "/image-tools/image-cropper",
});

export default function ImageCropperPage() {
  return (
    <main>
      <ImageCropper />
    </main>
  );
}
