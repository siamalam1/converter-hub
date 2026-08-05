import { NextRequest, NextResponse } from "next/server";

import {
  authorizeFileConverterRequest,
  createFileConverterPreflightResponse,
} from "@/lib/file-converter/api-access";
import { checkFileConverterRateLimit } from "@/lib/file-converter/api-security";
import { getLocalJob } from "@/lib/file-converter/local-job-store";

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
      action: "poll-job",
      windowMs: 60_000,
      clientLimit: 120,
      globalLimit: 2_000,
    }, authorization.access);
  const responseHeaders = {
    ...authorization.headers,
    ...rateLimit.headers,
  };

  if (!rateLimit.allowed) {
    return NextResponse.json(
      {
        error:
          "Too many status requests. Please wait before trying again.",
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

  const job = await getLocalJob(
    token,
    authorization.access.principalId,
  );

  if (!job) {
    return NextResponse.json(
      {
        error:
          "The conversion job was not found or has expired.",
      },
      {
        status: 404,
        headers: responseHeaders,
      },
    );
  }

  return NextResponse.json(
    {
      status: job.status,
      error: job.error,
      downloads: job.filename
        ? [
            {
              filename: job.filename,
              size: job.size,
              url: `/api/file-converter/download/${token}`,
            },
          ]
        : [],
    },
    {
      headers: {
        ...responseHeaders,
        "Cache-Control": "no-store",
      },
    },
  );
}
