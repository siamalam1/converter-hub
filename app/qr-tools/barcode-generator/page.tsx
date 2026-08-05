import { permanentRedirect } from "next/navigation";

export default function BarcodeGeneratorRedirect() {
  permanentRedirect("/qr-tools/qr-code-generator");
}
