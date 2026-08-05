import DataFormatterWorkspace from "@/components/consolidated/DataFormatterWorkspace";
import { createPageMetadata } from "@/lib/page-metadata";

export const metadata = createPageMetadata({
  title: "Data Formatter — JSON & XML",
  description: "Format, validate, minify, and inspect JSON and XML in one organized workspace.",
  path: "/text-tools/json-formatter",
});

export default function DataFormatterPage() {
  return <DataFormatterWorkspace />;
}
