import OpenGraphImage from "@/app/opengraph-image";

export const alt =
  "AM Converter Tools — practical online tools for images, PDFs, text, QR codes, SEO, units, and currencies";

export const size = {
  width: 1200,
  height: 630,
};

export const contentType = "image/png";

export default function TwitterImage() {
  return OpenGraphImage();
}
