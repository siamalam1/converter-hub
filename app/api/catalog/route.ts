import { NextResponse } from "next/server";

import { fileConverterCategories } from "@/data/file-converter-catalog";

export function GET() {
  return NextResponse.json({ version: 1, categories: fileConverterCategories }, { headers: { "Cache-Control": "public, max-age=300, s-maxage=3600, stale-while-revalidate=86400", "X-Content-Type-Options": "nosniff" } });
}
