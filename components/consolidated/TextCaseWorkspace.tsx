"use client";

import ToolWorkspace from "@/components/consolidated/ToolWorkspace";
import { RemoveDuplicateLines } from "@/components/remove-duplicate-lines";
import { SlugGenerator } from "@/components/slug-generator";
import TextCaseConverter from "@/components/text-case-converter/TextCaseConverter";
import { WordCounter } from "@/components/word-counter";

export default function TextCaseWorkspace() {
  return <ToolWorkspace label="Text & Data" title="Text Case Converter" description="Transform, count, inspect, clean, and prepare text from one focused workspace." tabs={[
    { id: "case", label: "Change case", description: "Convert text to uppercase, lowercase, title case, camelCase, and more.", content: <TextCaseConverter /> },
    { id: "count", label: "Count & analyse", description: "Count words and characters, estimate reading time, and inspect keyword density.", content: <WordCounter /> },
    { id: "duplicates", label: "Remove duplicates", description: "Remove repeated lines from pasted text or supported uploaded documents.", content: <RemoveDuplicateLines /> },
    { id: "slug", label: "Create URL slug", description: "Turn titles and phrases into clean, readable URL slugs.", content: <SlugGenerator /> },
  ]} />;
}
