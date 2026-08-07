import { NextResponse } from "next/server";

export function GET() {
  return NextResponse.json({ error: "The external developer API is disabled." }, { status: 410, headers: { "Cache-Control": "no-store" } });
}
