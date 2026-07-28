import CategoryPage from "@/components/CategoryPage";
import { qrTools } from "@/data/qr-tools";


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