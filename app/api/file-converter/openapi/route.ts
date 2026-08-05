import { NextResponse } from "next/server";

export const runtime = "nodejs";

export function GET() {
  return NextResponse.json(
    {
      openapi: "3.1.0",
      info: {
        title:
          "ConverterHub File Converter API",
        version: "1.0.0",
        description:
          "Create, poll, and download self-hosted file conversion jobs.",
      },
      components: {
        securitySchemes: {
          bearerAuth: {
            type: "http",
            scheme: "bearer",
            bearerFormat:
              "ConverterHub API key",
          },
        },
      },
      security: [{ bearerAuth: [] }],
      paths: {
        "/api/file-converter/operations": {
          get: {
            summary:
              "Discover output formats",
            parameters: [
              {
                name: "category",
                in: "query",
                required: true,
                schema: { type: "string" },
              },
              {
                name: "input",
                in: "query",
                required: true,
                schema: { type: "string" },
              },
            ],
            responses: {
              "200": {
                description:
                  "Conversion capability",
              },
            },
          },
        },
        "/api/file-converter/jobs": {
          post: {
            summary: "Create a job",
            requestBody: {
              required: true,
              content: {
                "multipart/form-data": {
                  schema: {
                    type: "object",
                    required: [
                      "category",
                      "inputFormat",
                      "outputFormat",
                      "file",
                    ],
                    properties: {
                      category: {
                        type: "string",
                      },
                      inputFormat: {
                        type: "string",
                      },
                      outputFormat: {
                        type: "string",
                      },
                      file: {
                        type: "string",
                        format: "binary",
                      },
                    },
                  },
                },
              },
            },
            responses: {
              "202": {
                description: "Job accepted",
              },
              "413": {
                description:
                  "Upload limit exceeded",
              },
              "429": {
                description:
                  "Rate limit exceeded",
              },
            },
          },
        },
        "/api/file-converter/jobs/{token}": {
          get: {
            summary: "Get job status",
            parameters: [
              {
                name: "token",
                in: "path",
                required: true,
                schema: { type: "string" },
              },
            ],
            responses: {
              "200": {
                description: "Job status",
              },
              "404": {
                description:
                  "Missing, expired, or foreign job",
              },
            },
          },
        },
        "/api/file-converter/download/{token}": {
          get: {
            summary:
              "Download a completed conversion",
            parameters: [
              {
                name: "token",
                in: "path",
                required: true,
                schema: { type: "string" },
              },
            ],
            responses: {
              "200": {
                description: "Converted file",
              },
              "404": {
                description:
                  "File unavailable",
              },
            },
          },
        },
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
