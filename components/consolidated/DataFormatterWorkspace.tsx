"use client";

import ToolWorkspace from "@/components/consolidated/ToolWorkspace";
import { JsonFormatter } from "@/components/json-formatter";
import { XmlFormatter } from "@/components/xml-formatter";

export default function DataFormatterWorkspace() {
  return <ToolWorkspace label="Text & Data" title="Data Formatter" description="Format, validate, minify, and inspect structured data without switching tools." tabs={[
    { id: "json", label: "JSON", description: "Format, validate, repair, minify, and inspect JSON data.", content: <JsonFormatter /> },
    { id: "xml", label: "XML", description: "Format, validate, minify, and inspect XML documents.", content: <XmlFormatter /> },
  ]} />;
}
