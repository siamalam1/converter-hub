import CodeGeneratorWorkspace from "@/components/consolidated/CodeGeneratorWorkspace";
import { createPageMetadata } from "@/lib/page-metadata";

export const metadata = createPageMetadata({
  title: "QR & Barcode Generator",
  description: "Create customizable QR codes and common barcode formats in one generator workspace.",
  path: "/qr-tools/qr-code-generator",
});

export default function CodeGeneratorPage() {
  return <CodeGeneratorWorkspace />;
}
