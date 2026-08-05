import {
  createHash,
  randomBytes,
} from "node:crypto";

const idPattern = /^[a-zA-Z0-9_-]{3,50}$/;
const id = process.argv[2]?.trim();

if (!id || !idPattern.test(id)) {
  console.error(
    "Usage: npm run api-key:create -- <client-id> [allowed-origin]",
  );
  console.error(
    "Client IDs use 3-50 letters, numbers, underscores, or hyphens.",
  );
  process.exitCode = 1;
} else {
  const originArgument = process.argv[3]?.trim();
  const allowedOrigins = [];

  if (originArgument) {
    try {
      const url = new URL(originArgument);

      if (
        !["http:", "https:"].includes(url.protocol) ||
        url.origin !== originArgument
      ) {
        throw new Error("The origin must not include a path.");
      }

      allowedOrigins.push(url.origin);
    } catch {
      console.error(
        "The optional origin must look like https://client.example.com",
      );
      process.exit(1);
    }
  }

  const apiKey = `ch_live_${randomBytes(32).toString("base64url")}`;
  const keyHash = createHash("sha256")
    .update(apiKey, "utf8")
    .digest("hex");
  const configurationEntry = {
    id,
    keyHash,
    enabled: true,
    allowedOrigins,
    requestsPerMinute: 30,
    maxUploadBytes: 104857600,
  };

  console.log("\nAPI key (shown once):");
  console.log(apiKey);
  console.log("\nFILE_CONVERTER_API_KEYS_JSON entry:");
  console.log(
    JSON.stringify(configurationEntry, null, 2),
  );
  console.log(
    "\nStore only the JSON entry on the server. Give the API key to the client securely.",
  );
}
