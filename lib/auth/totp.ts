import "server-only";

import { createHmac, timingSafeEqual } from "node:crypto";

const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";

function decodeBase32(value: string): Buffer {
  const normalized = value.toUpperCase().replace(/=+$/g, "").replace(/\s+/g, "");
  let bits = "";
  for (const character of normalized) {
    const index = ALPHABET.indexOf(character);
    if (index < 0) throw new Error("Invalid base32 secret.");
    bits += index.toString(2).padStart(5, "0");
  }
  const bytes: number[] = [];
  for (let offset = 0; offset + 8 <= bits.length; offset += 8) bytes.push(Number.parseInt(bits.slice(offset, offset + 8), 2));
  return Buffer.from(bytes);
}

function codeAt(secret: string, counter: number): string {
  const message = Buffer.alloc(8);
  message.writeBigUInt64BE(BigInt(counter));
  const digest = createHmac("sha1", decodeBase32(secret)).update(message).digest();
  const offset = digest[digest.length - 1] & 15;
  const number = (digest.readUInt32BE(offset) & 0x7fffffff) % 1_000_000;
  return number.toString().padStart(6, "0");
}

function getSecret(email: string): string | null {
  try {
    const values = JSON.parse(process.env.ADMIN_TOTP_SECRETS_JSON ?? "{}") as Record<string, unknown>;
    const value = values[email.toLowerCase()];
    return typeof value === "string" && /^[A-Z2-7=\s]{16,128}$/i.test(value) ? value : null;
  } catch { return null; }
}

export function verifyAdminTotp(email: string, submittedCode: string): boolean {
  const secret = getSecret(email);
  if (!secret || !/^\d{6}$/.test(submittedCode)) return false;
  const counter = Math.floor(Date.now() / 30_000);
  return [-1, 0, 1].some((skew) => {
    const expected = Buffer.from(codeAt(secret, counter + skew));
    const actual = Buffer.from(submittedCode);
    return expected.length === actual.length && timingSafeEqual(expected, actual);
  });
}
