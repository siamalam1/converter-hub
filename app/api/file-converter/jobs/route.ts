import { rename } from "node:fs/promises";
import path from "node:path";

import { NextRequest, NextResponse } from "next/server";

import {
  authorizeFileConverterRequest,
  createFileConverterPreflightResponse,
} from "@/lib/file-converter/api-access";
import {
  checkFileConverterRateLimit,
} from "@/lib/file-converter/api-security";
import {
  ConversionValidationError,
  parseConversionRequest,
} from "@/lib/file-converter/file-validation";
import { getLocalCapability } from "@/lib/file-converter/local-capabilities";
import {
  canCreateLocalJob,
  createUploadWorkspace,
  removeWorkspace,
  startLocalJob,
} from "@/lib/file-converter/local-job-store";
import { validateUploadedContent } from "@/lib/file-converter/content-validation";
import {
  parseConversionUpload,
  UploadLimitError,
} from "@/lib/file-converter/multipart-upload";

export const runtime = "nodejs";

export function OPTIONS() {
  return createFileConverterPreflightResponse();
}

export async function POST(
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

  const contentType =
    request.headers.get("content-type") ??
    "";
  if (
    !contentType
      .toLowerCase()
      .startsWith(
        "multipart/form-data",
      )
  ) {
    return NextResponse.json(
      {
        error:
          "A multipart file upload is required.",
      },
      {
        status: 415,
        headers: authorization.headers,
      },
    );
  }

  const rateLimit =
    checkFileConverterRateLimit(request, {
      action: "create-job",
      windowMs: 60_000,
      clientLimit: 10,
      globalLimit: 100,
    }, authorization.access);
  const responseHeaders = {
    ...authorization.headers,
    ...rateLimit.headers,
  };

  if (!rateLimit.allowed) {
    return NextResponse.json(
      {
        error:
          "Too many conversion requests. Please try again shortly.",
      },
      {
        status: 429,
        headers: responseHeaders,
      },
    );
  }

  if (!canCreateLocalJob(authorization.access.principalId)) {
    return NextResponse.json({ error: "Your conversion queue is full. Wait for an active job to finish." }, { status: 429, headers: responseHeaders });
  }

  const workspace =
    await createUploadWorkspace();
  let jobOwnsWorkspace = false;

  try {
    const upload =
      await parseConversionUpload(
        request,
        workspace,
        {
          maxFileBytes:
            authorization.access
              .maxUploadBytes,
        },
      );
    const conversion =
      parseConversionRequest({
        ...upload.fields,
        filename: upload.filename,
        fileSize: upload.fileSize,
      });
    await validateUploadedContent(upload.uploadPath, conversion.inputFormat);
    const capability =
      getLocalCapability(
        conversion.category,
        conversion.inputFormat,
      );

    if (!capability?.installed) {
      return NextResponse.json(
        {
          error:
            "The required local conversion engine is not installed.",
        },
        {
          status: 503,
          headers: responseHeaders,
        },
      );
    }

    if (
      !capability.supported ||
      !capability.outputFormats.includes(
        conversion.outputFormat,
      )
    ) {
      return NextResponse.json(
        {
          error:
            "That conversion is not supported by the local engine.",
        },
        {
          status: 400,
          headers: responseHeaders,
        },
      );
    }

    const inputPath = path.join(
      workspace,
      `input.${conversion.inputFormat}`,
    );

    await rename(
      upload.uploadPath,
      inputPath,
    );

    const token = startLocalJob({
      category: conversion.category,
      inputPath,
      outputFormat:
        conversion.outputFormat,
      workspace,
      ownerId:
        authorization.access
          .principalId,
    });

    jobOwnsWorkspace = true;

    return NextResponse.json(
      { token },
      {
        status: 202,
        headers: {
          ...responseHeaders,
          "Cache-Control": "no-store",
        },
      },
    );
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof
            ConversionValidationError ||
          error instanceof Error
            ? error.message
            : "The upload could not be processed.",
      },
      {
        status:
          error instanceof UploadLimitError
            ? 413
            : 400,
        headers: responseHeaders,
      },
    );
  } finally {
    if (!jobOwnsWorkspace) {
      await removeWorkspace(workspace);
    }
  }
}
