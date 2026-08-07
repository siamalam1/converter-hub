import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const read = (path) => readFile(new URL(`../${path}`, import.meta.url), "utf8");

test("browser bundles are not configured with secret keys", async () => {
  const env = await read(".env.example");
  const publicNames = [...env.matchAll(/^(NEXT_PUBLIC_[A-Z0-9_]+)=/gm)].map((match) => match[1]);
  assert.deepEqual(publicNames, ["NEXT_PUBLIC_APP_URL"]);
  assert.doesNotMatch(env, /NEXT_PUBLIC_.*(SECRET|API_KEY|TOTP)/);
});

test("converter access is session-owned and external API is disabled", async () => {
  const [access, rootRoute] = await Promise.all([read("lib/file-converter/api-access.ts"), read("app/api/file-converter/route.ts")]);
  assert.match(access, /principalId: browserSession\.sessionId/);
  assert.match(access, /readSessionToken/);
  assert.doesNotMatch(access, /FILE_CONVERTER_API_KEYS_JSON/);
  assert.match(rootRoute, /status: 410/);
});

test("admin route checks Google identity and MFA on the server", async () => {
  const [layout, page] = await Promise.all([read("app/admin/layout.tsx"), read("app/admin/page.tsx")]);
  assert.match(layout, /session\.isAdmin/);
  assert.match(page, /isRecentMfa/);
});
