import "server-only";

import { spawn } from "node:child_process";

const MAX_LOG_CHARACTERS = 16_000;

export class ConversionProcessError extends Error {}

export async function runProcess({
  executable,
  args,
  cwd,
  timeoutMs,
}: {
  executable: string;
  args: string[];
  cwd: string;
  timeoutMs: number;
}): Promise<void> {
  await new Promise<void>(
    (resolve, reject) => {
      const child = spawn(
        executable,
        args,
        {
          cwd,
          windowsHide: true,
          shell: false,
          stdio: [
            "ignore",
            "pipe",
            "pipe",
          ],
        },
      );
      let output = "";
      let timedOut = false;

      const collectOutput = (
        chunk: Buffer,
      ) => {
        if (
          output.length <
          MAX_LOG_CHARACTERS
        ) {
          output += chunk.toString(
            "utf8",
          );
        }
      };

      child.stdout.on(
        "data",
        collectOutput,
      );
      child.stderr.on(
        "data",
        collectOutput,
      );

      const timer = setTimeout(() => {
        timedOut = true;
        child.kill("SIGKILL");
      }, timeoutMs);

      child.once("error", (error) => {
        clearTimeout(timer);
        reject(
          new ConversionProcessError(
            `Conversion engine could not start: ${error.message}`,
          ),
        );
      });

      child.once(
        "close",
        (exitCode) => {
          clearTimeout(timer);

          if (
            !timedOut &&
            exitCode === 0
          ) {
            resolve();
            return;
          }

          reject(
            new ConversionProcessError(
              timedOut
                ? "Conversion exceeded the allowed processing time."
                : `Conversion engine failed${
                    output.trim()
                      ? `: ${output
                          .trim()
                          .slice(-1_000)}`
                      : "."
                  }`,
            ),
          );
        },
      );
    },
  );
}
