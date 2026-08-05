import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import { Readable } from "node:stream";

import { NextRequest, NextResponse } from "next/server";

import {
  authorizeFileConverterRequest,
  createFileConverterPreflightResponse,
} from "@/lib/file-converter/api-access";
import { checkFileConverterRateLimit } from "@/lib/file-converter/api-security";
import { getLocalJobFile } from "@/lib/file-converter/local-job-store";

export const runtime = "nodejs";

export function OPTIONS(request: NextRequest) {
  return createFileConverterPreflightResponse(
    request,
  );
}

type RouteContext = {
  params: Promise<{
    token: string;
  }>;
};

export async function GET(
  request: NextRequest,
  context: RouteContext,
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
      action: "download",
      windowMs: 60_000,
      clientLimit: 30,
      globalLimit: 500,
    }, authorization.access);
  const responseHeaders = {
    ...authorization.headers,
    ...rateLimit.headers,
  };

  if (!rateLimit.allowed) {
    return NextResponse.json(
      {
        error:
          "Too many download requests.",
      },
      {
        status: 429,
        headers: responseHeaders,
      },
    );
  }

  const { token } = await context.params;

  if (
    !/^[a-zA-Z0-9_-]{40,100}$/.test(
      token,
    )
  ) {
    return NextResponse.json(
      {
        error:
          "The conversion job token is invalid.",
      },
      {
        status: 400,
        headers: responseHeaders,
      },
    );
  }

  const job = getLocalJobFile(
    token,
    authorization.access.principalId,
  );

  if (!job) {
    return NextResponse.json(
      {
        error:
          "The converted file was not found or has expired.",
      },
      {
        status: 404,
        headers: responseHeaders,
      },
    );
  }

  const file = await stat(
    job.outputPath,
  ).catch(() => null);

  if (!file?.isFile()) {
    return NextResponse.json(
      {
        error:
          "The converted file is unavailable.",
      },
      {
        status: 404,
        headers: responseHeaders,
      },
    );
  }

  const stream = createReadStream(
    job.outputPath,
  );

  return new Response(
    Readable.toWeb(stream) as ReadableStream,
    {
      headers: {
        ...responseHeaders,
        "Cache-Control":
          "private, no-store",
        "Content-Disposition": `attachment; filename="${job.outputName}"`,
        "Content-Length": String(
          file.size,
        ),
        "Content-Type":
          "application/octet-stream",
        "X-Content-Type-Options":
          "nosniff",
      },
    },
  );
}
