import { NextRequest, NextResponse } from "next/server";

import {
  authorizeFileConverterRequest,
  createFileConverterPreflightResponse,
} from "@/lib/file-converter/api-access";
import {
  getFileConverterCategory,
  getFileConverterFormat,
} from "@/data/file-converter-catalog";
import { checkFileConverterRateLimit } from "@/lib/file-converter/api-security";
import { getLocalCapability } from "@/lib/file-converter/local-capabilities";

export const runtime = "nodejs";

export function OPTIONS(request: NextRequest) {
  return createFileConverterPreflightResponse(
    request,
  );
}

export async function GET(
  request: NextRequest,
) {
  const authorization =
    authorizeFileConverterRequest(request);

  if (!authorization.allowed) {
    return NextResponse.json(
      { error: authorization.error },
      {
        status: authorization.status,
        headers: authorization.headers,
      },
    );
  }

  const rateLimit =
    checkFileConverterRateLimit(request, {
      action: "operations",
      windowMs: 60_000,
      clientLimit: 60,
      globalLimit: 1_000,
    }, authorization.access);
  const responseHeaders = {
    ...authorization.headers,
    ...rateLimit.headers,
  };

  if (!rateLimit.allowed) {
    return NextResponse.json(
      {
        error:
          "Too many requests. Please try again shortly.",
      },
      {
        status: 429,
        headers: responseHeaders,
      },
    );
  }

  const inputFormat =
    request.nextUrl.searchParams
      .get("input")
      ?.trim()
      .toLowerCase();
  const category =
    request.nextUrl.searchParams
      .get("category")
      ?.trim()
      .toLowerCase();

  if (
    !category ||
    !inputFormat ||
    !getFileConverterCategory(category) ||
    !getFileConverterFormat(
      category,
      inputFormat,
    )
  ) {
    return NextResponse.json(
      {
        error:
          "The selected converter is not available.",
      },
      {
        status: 400,
        headers: responseHeaders,
      },
    );
  }

  const capability =
    getLocalCapability(
      category,
      inputFormat,
    );

  return NextResponse.json(
    {
      inputFormat,
      outputFormats:
        capability?.installed
          ? capability.outputFormats
          : [],
      engine:
        capability?.engine ?? null,
      installed:
        capability?.installed ?? false,
      supported:
        capability?.supported ?? false,
    },
    {
      headers: {
        ...responseHeaders,
        "Cache-Control":
          "private, max-age=30",
      },
    },
  );
}
