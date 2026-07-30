import CategoryPage from "@/components/CategoryPage";
import { converterTools } from "@/data/converter-tools";
import { createPageMetadata } from "@/lib/page-metadata";

export const metadata = createPageMetadata({
  title: "Online Unit and Currency Converters",
  description:
    "Convert measurement units and supported fiat or cryptocurrency values with focused online converter tools.",
  path: "/converter",
});

export default function ConverterPage() {
  return (
    <CategoryPage
      badge="🔄 Converter"
      title="Online Converter Tools"
      description="Convert units and currencies quickly with accurate and reliable online tools."
      currentPage="Converter"
      tools={converterTools}
    />
  );
}
