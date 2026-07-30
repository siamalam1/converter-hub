import CategoryPage from "@/components/CategoryPage";
import { qrTools } from "@/data/qr-tools";
import { createPageMetadata } from "@/lib/page-metadata";

export const metadata = createPageMetadata({
  title: "QR Code and Barcode Tools",
  description:
    "Create downloadable QR codes and barcodes with focused browser-based generators.",
  path: "/qr-tools",
});

export default function QRToolsPage() {
  return (
    <CategoryPage
      badge="📱 QR Tools"
      title="QR & Barcode Tools"
      description="Create QR codes and barcodes instantly with our fast and easy online tools."
      currentPage="QR Tools"
      tools={qrTools}
    />
  );
}
