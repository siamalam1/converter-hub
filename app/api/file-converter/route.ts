import { NextResponse } from "next/server";

export function GET() {
  return NextResponse.json({ error: "The external developer API is disabled. Use the AM Converter Tools website or mobile app." }, { status: 410, headers: { "Cache-Control": "no-store" } });
}
