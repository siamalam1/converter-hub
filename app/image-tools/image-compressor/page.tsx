import ImageCompressor from "@/components/image-compressor/ImageCompressor";
import { createPageMetadata } from "@/lib/page-metadata";

export const metadata = createPageMetadata({
  title: "Image Compressor",
  description:
    "Compress JPG, PNG, WebP, and AVIF images locally in your browser with quality or target-size controls.",
  path: "/image-tools/image-compressor",
});

export default function ImageCompressorPage() {
  return (
    <main>
      <ImageCompressor />
    </main>
  );
}
