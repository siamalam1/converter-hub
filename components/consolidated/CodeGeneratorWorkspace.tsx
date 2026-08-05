"use client";

import BarcodeGenerator from "@/components/barcode-generator/BarcodeGenerator";
import ToolWorkspace from "@/components/consolidated/ToolWorkspace";
import QrCodeGenerator from "@/components/qr-code-generator/QrCodeGenerator";

export default function CodeGeneratorWorkspace() {
  return <ToolWorkspace label="Generate" title="QR & Barcode Generator" description="Create scannable QR codes and product barcodes in the same workspace." tabs={[
    { id: "qr", label: "QR code", description: "Generate a customizable QR code for text, URLs, or contact details.", content: <QrCodeGenerator /> },
    { id: "barcode", label: "Barcode", description: "Generate common barcode formats with size, label, and color controls.", content: <BarcodeGenerator /> },
  ]} />;
}
