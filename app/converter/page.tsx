import { permanentRedirect } from "next/navigation";

export default function ConverterRedirect() {
  permanentRedirect("/converter/file-converter");
}
