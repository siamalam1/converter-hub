import CategoryPage from "@/components/CategoryPage";
import { converterTools } from "@/data/converter-tools";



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