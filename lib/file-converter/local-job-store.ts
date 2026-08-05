import "server-only";

import {
  mkdir,
  mkdtemp,
  readdir,
  rm,
  stat,
} from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { randomBytes } from "node:crypto";

import { convertLocally } from "@/lib/file-converter/local-converter";
import type { ConversionJobStatus } from "@/lib/file-converter/types";

type LocalJob = {
  token: string;
  status: ConversionJobStatus;
  workspace: string;
  outputPath: string;
  outputName: string;
  ownerId: string;
  createdAt: number;
  error: string | null;
};

type JobRuntime = typeof globalThis & {
  __converterHubLocalJobs?: Map<
    string,
    LocalJob
  >;
  __converterHubActiveJobs?: number;
  __converterHubJobQueue?: Array<
    () => void
  >;
  __converterHubCleanupTimer?: NodeJS.Timeout;
  __converterHubOrphanCleanupDone?: boolean;
};

const runtime =
  globalThis as JobRuntime;
const jobs =
  runtime.__converterHubLocalJobs ??
  new Map<string, LocalJob>();
const queue =
  runtime.__converterHubJobQueue ??
  [];

runtime.__converterHubLocalJobs = jobs;
runtime.__converterHubJobQueue = queue;
runtime.__converterHubActiveJobs ??= 0;

const JOB_ROOT = path.join(
  /* turbopackIgnore: true */
  os.tmpdir(),
  "converterhub-jobs",
);
const DEFAULT_JOB_TTL_MS = 60 * 60_000;
const MAX_CONCURRENT_JOBS = 2;

function getJobTtlMs(): number {
  const configured = Number(
    process.env.FILE_CONVERTER_JOB_TTL_MS,
  );

  return Number.isSafeInteger(configured) &&
    configured >= 60_000 &&
    configured <= 24 * 60 * 60_000
    ? configured
    : DEFAULT_JOB_TTL_MS;
}

async function removeExpiredOrphanWorkspaces() {
  if (runtime.__converterHubOrphanCleanupDone) {
    return;
  }

  runtime.__converterHubOrphanCleanupDone = true;
  const cutoff = Date.now() - getJobTtlMs();
  const entries = await readdir(JOB_ROOT, {
    withFileTypes: true,
  });

  await Promise.all(
    entries
      .filter(
        (entry) =>
          entry.isDirectory() &&
          entry.name.startsWith("upload-"),
      )
      .map(async (entry) => {
        const workspace = path.join(
          JOB_ROOT,
          entry.name,
        );
        const details = await stat(
          workspace,
        ).catch(() => null);

        if (details && details.mtimeMs < cutoff) {
          await removeWorkspace(workspace);
        }
      }),
  );
}

async function ensureJobRoot() {
  await mkdir(
    /* turbopackIgnore: true */
    JOB_ROOT,
    {
    recursive: true,
    },
  );
  await removeExpiredOrphanWorkspaces();
}

export async function createUploadWorkspace():
  Promise<string> {
  await ensureJobRoot();
  return mkdtemp(
    path.join(
      /* turbopackIgnore: true */
      JOB_ROOT,
      "upload-",
    ),
  );
}

function runNextJob() {
  if (
    (runtime.__converterHubActiveJobs ??
      0) >= MAX_CONCURRENT_JOBS
  ) {
    return;
  }

  const next = queue.shift();

  if (next) {
    runtime.__converterHubActiveJobs =
      (runtime.__converterHubActiveJobs ??
        0) + 1;
    next();
  }
}

export function startLocalJob({
  category,
  inputPath,
  outputFormat,
  workspace,
  ownerId,
}: {
  category: string;
  inputPath: string;
  outputFormat: string;
  workspace: string;
  ownerId: string;
}): string {
  const token = randomBytes(
    32,
  ).toString("base64url");
  const outputName = `converted.${outputFormat}`;
  const outputPath = path.join(
    /* turbopackIgnore: true */
    workspace,
    outputName,
  );
  const job: LocalJob = {
    token,
    status: "waiting",
    workspace,
    outputPath,
    outputName,
    ownerId,
    createdAt: Date.now(),
    error: null,
  };

  jobs.set(token, job);
  queue.push(() => {
    job.status = "processing";

    void convertLocally({
      category,
      inputPath,
      outputPath,
      outputFormat,
      workspace,
    })
      .then(() => {
        job.status = "finished";
      })
      .catch(() => {
        job.status = "error";
        job.error =
          "The local conversion engine could not convert this file.";
      })
      .finally(() => {
        runtime.__converterHubActiveJobs =
          Math.max(
            0,
            (runtime.__converterHubActiveJobs ??
              1) - 1,
          );
        runNextJob();
      });
  });
  runNextJob();

  return token;
}

export async function getLocalJob(
  token: string,
  ownerId: string,
): Promise<{
  status: ConversionJobStatus;
  filename: string | null;
  size: number | null;
  error: string | null;
} | null> {
  const job = jobs.get(token);

  if (!job || job.ownerId !== ownerId) {
    return null;
  }

  const output =
    job.status === "finished"
      ? await stat(
          /* turbopackIgnore: true */
          job.outputPath,
        ).catch(() => null)
      : null;

  return {
    status: job.status,
    filename: output
      ? job.outputName
      : null,
    size: output?.size ?? null,
    error: job.error,
  };
}

export function getLocalJobFile(
  token: string,
  ownerId: string,
): LocalJob | null {
  const job = jobs.get(token);

  return job?.status === "finished" &&
    job.ownerId === ownerId
    ? job
    : null;
}

export async function removeWorkspace(
  workspace: string,
): Promise<void> {
  const relative = path.relative(
    JOB_ROOT,
    workspace,
  );

  if (
    relative.startsWith("..") ||
    path.isAbsolute(relative)
  ) {
    return;
  }

  await rm(
    /* turbopackIgnore: true */
    workspace,
    {
    recursive: true,
    force: true,
    },
  );
}

if (!runtime.__converterHubCleanupTimer) {
  runtime.__converterHubCleanupTimer =
    setInterval(() => {
      const cutoff =
        Date.now() - getJobTtlMs();

      for (const [token, job] of jobs) {
        if (job.createdAt < cutoff) {
          jobs.delete(token);
          void removeWorkspace(
            job.workspace,
          );
        }
      }
    }, 10 * 60_000);

  runtime.__converterHubCleanupTimer.unref();
}
