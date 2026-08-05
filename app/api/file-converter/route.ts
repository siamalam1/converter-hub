import { NextResponse } from "next/server";

export const runtime = "nodejs";

export function GET() {
  return NextResponse.json(
    {
      name: "ConverterHub File Converter API",
      version: "1",
      authentication: "Bearer API key",
      documentation:
        "/api/file-converter/openapi",
      endpoints: {
        operations:
          "GET /api/file-converter/operations?category={category}&input={format}",
        createJob:
          "POST /api/file-converter/jobs",
        jobStatus:
          "GET /api/file-converter/jobs/{token}",
        download:
          "GET /api/file-converter/download/{token}",
      },
    },
    {
      headers: {
        "Cache-Control":
          "public, max-age=300",
        "X-Content-Type-Options":
          "nosniff",
      },
    },
  );
}
