import TextCaseWorkspace from "@/components/consolidated/TextCaseWorkspace";
import { createPageMetadata } from "@/lib/page-metadata";

export const metadata = createPageMetadata({
  title: "Text Case Converter — Convert, Count & Clean Text",
  description: "Change text case, count words and characters, remove duplicate lines, and create URL slugs in one workspace.",
  path: "/text-tools/text-case-converter",
});

export default function TextCaseConverterPage() {
  return <TextCaseWorkspace />;
}
