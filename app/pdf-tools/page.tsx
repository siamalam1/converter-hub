import CategoryPage from "@/components/CategoryPage";
import { pdfTools } from "@/data/pdf-tools";



export default function PDFToolsPage() {
  return (
    <CategoryPage
      badge="📄 PDF Tools"
      title="Professional PDF Tools"
      description="Merge, split, compress and convert PDF documents quickly, securely, and effortlessly."
      currentPage="PDF Tools"
      tools={pdfTools}
    />
  );
}