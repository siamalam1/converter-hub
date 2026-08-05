import "server-only";

import {
  createHash,
  timingSafeEqual,
} from "node:crypto";

import {
  NextRequest,
  NextResponse,
} from "next/server";

const DEFAULT_EXTERNAL_UPLOAD_BYTES =
  100 * 1024 * 1024;
const DEFAULT_API_REQUESTS_PER_MINUTE = 30;
const API_KEY_HASH_PATTERN =
  /^[a-f0-9]{64}$/i;
const API_KEY_ID_PATTERN =
  /^[a-zA-Z0-9_-]{3,50}$/;

type ApiKeyConfiguration = {
  id: string;
  keyHash: string;
  enabled?: boolean;
  allowedOrigins?: string[];
  requestsPerMinute?: number;
  maxUploadBytes?: number;
};

type ParsedApiKey = {
  id: string;
  keyHash: Buffer;
  allowedOrigins: Set<string>;
  requestsPerMinute: number;
  maxUploadBytes: number;
};

type ApiKeyRegistry = {
  keys: ParsedApiKey[];
  configurationValid: boolean;
};

export type FileConverterAccess = {
  kind: "website" | "api-key";
  principalId: string;
  apiKeyId: string | null;
  corsOrigin: string | null;
  requestsPerMinute: number | null;
  maxUploadBytes: number | null;
};

export type FileConverterAuthorization =
  | {
      allowed: true;
      access: FileConverterAccess;
      headers: Record<string, string>;
    }
  | {
      allowed: false;
      status: number;
      error: string;
      headers: Record<string, string>;
    };

let cachedRegistrySource: string | null =
  null;
let cachedRegistry: ApiKeyRegistry = {
  keys: [],
  configurationValid: true,
};

function parsePositiveInteger(
  value: unknown,
  fallback: number,
): number {
  return typeof value === "number" &&
    Number.isSafeInteger(value) &&
    value > 0
    ? value
    : fallback;
}

function parseConfiguredOrigin(
  value: unknown,
): string | null {
  if (
    typeof value !== "string" ||
    value.length > 300
  ) {
    return null;
  }

  try {
    const url = new URL(value);

    if (
      !["http:", "https:"].includes(
        url.protocol,
      ) ||
      url.origin !== value
    ) {
      return null;
    }

    return url.origin;
  } catch {
    return null;
  }
}

function getDefaultExternalUploadBytes(): number {
  const configured = Number(
    process.env
      .FILE_CONVERTER_EXTERNAL_MAX_UPLOAD_BYTES,
  );

  return parsePositiveInteger(
    configured,
    DEFAULT_EXTERNAL_UPLOAD_BYTES,
  );
}

function parseApiKeyRegistry(): ApiKeyRegistry {
  const source =
    process.env.FILE_CONVERTER_API_KEYS_JSON?.trim() ??
    "";

  if (source === cachedRegistrySource) {
    return cachedRegistry;
  }

  cachedRegistrySource = source;

  if (!source) {
    cachedRegistry = {
      keys: [],
      configurationValid: true,
    };
    return cachedRegistry;
  }

  try {
    const rawKeys = JSON.parse(source) as unknown;

    if (!Array.isArray(rawKeys)) {
      throw new Error("API keys must be an array.");
    }

    const ids = new Set<string>();
    const keys: ParsedApiKey[] = [];

    for (const rawKey of rawKeys) {
      if (
        !rawKey ||
        typeof rawKey !== "object" ||
        Array.isArray(rawKey)
      ) {
        throw new Error("An API key entry is invalid.");
      }

      const value =
        rawKey as ApiKeyConfiguration;

      if (
        !API_KEY_ID_PATTERN.test(value.id) ||
        ids.has(value.id) ||
        !API_KEY_HASH_PATTERN.test(
          value.keyHash,
        )
      ) {
        throw new Error("An API key identity is invalid.");
      }

      ids.add(value.id);

      if (value.enabled === false) {
        continue;
      }

      const allowedOrigins = new Set<string>();

      for (const origin of
        value.allowedOrigins ?? []) {
        const parsedOrigin =
          parseConfiguredOrigin(origin);

        if (!parsedOrigin) {
          throw new Error("An API origin is invalid.");
        }

        allowedOrigins.add(parsedOrigin);
      }

      keys.push({
        id: value.id,
        keyHash: Buffer.from(
          value.keyHash,
          "hex",
        ),
        allowedOrigins,
        requestsPerMinute:
          parsePositiveInteger(
            value.requestsPerMinute,
            DEFAULT_API_REQUESTS_PER_MINUTE,
          ),
        maxUploadBytes:
          parsePositiveInteger(
            value.maxUploadBytes,
            getDefaultExternalUploadBytes(),
          ),
      });
    }

    cachedRegistry = {
      keys,
      configurationValid: true,
    };
  } catch {
    // Fail closed without exposing configuration details to callers.
    cachedRegistry = {
      keys: [],
      configurationValid: false,
    };
  }

  return cachedRegistry;
}

function getRequestOrigin(
  request: NextRequest,
): string | null {
  const origin = request.headers.get("origin");

  if (!origin) {
    return null;
  }

  try {
    return new URL(origin).origin;
  } catch {
    return null;
  }
}

function isTrustedWebsiteRequest(
  request: NextRequest,
): boolean {
  if (
    request.headers.get("sec-fetch-site") !==
    "same-origin"
  ) {
    return false;
  }

  const requestOrigin = getRequestOrigin(request);

  return (
    !requestOrigin ||
    requestOrigin === request.nextUrl.origin
  );
}

function createCorsHeaders(
  origin: string | null,
): Record<string, string> {
  if (!origin) {
    return {};
  }

  return {
    "Access-Control-Allow-Origin": origin,
    "Access-Control-Expose-Headers":
      "Content-Disposition, Content-Length, RateLimit-Limit, RateLimit-Remaining, RateLimit-Reset, Retry-After",
    Vary: "Origin",
  };
}

function getBearerToken(
  request: NextRequest,
): string | null {
  const authorization =
    request.headers.get("authorization");
  const match = authorization?.match(
    /^Bearer ([a-zA-Z0-9._~-]{32,256})$/,
  );

  return match?.[1] ?? null;
}

function findApiKey(
  token: string,
  keys: ParsedApiKey[],
): ParsedApiKey | null {
  const candidateHash = createHash("sha256")
    .update(token, "utf8")
    .digest();
  let match: ParsedApiKey | null = null;

  // Compare every enabled entry to reduce key-position timing leakage.
  for (const key of keys) {
    if (
      timingSafeEqual(
        candidateHash,
        key.keyHash,
      )
    ) {
      match = key;
    }
  }

  return match;
}

export function authorizeFileConverterRequest(
  request: NextRequest,
): FileConverterAuthorization {
  if (
    !request.headers.has("authorization") &&
    isTrustedWebsiteRequest(request)
  ) {
    return {
      allowed: true,
      access: {
        kind: "website",
        principalId: "website",
        apiKeyId: null,
        corsOrigin: null,
        requestsPerMinute: null,
        maxUploadBytes: null,
      },
      headers: {},
    };
  }

  const registry = parseApiKeyRegistry();

  if (!registry.configurationValid) {
    return {
      allowed: false,
      status: 503,
      error:
        "External API access is temporarily unavailable.",
      headers: {},
    };
  }

  const token = getBearerToken(request);
  const key = token
    ? findApiKey(token, registry.keys)
    : null;

  if (!key) {
    return {
      allowed: false,
      status: 401,
      error: "A valid API key is required.",
      headers: {
        "WWW-Authenticate": "Bearer",
      },
    };
  }

  const origin = getRequestOrigin(request);

  if (
    origin &&
    !key.allowedOrigins.has(origin)
  ) {
    return {
      allowed: false,
      status: 403,
      error:
        "This origin is not allowed to use the API key.",
      headers: {},
    };
  }

  return {
    allowed: true,
    access: {
      kind: "api-key",
      principalId: `api-key:${key.id}`,
      apiKeyId: key.id,
      corsOrigin: origin,
      requestsPerMinute:
        key.requestsPerMinute,
      maxUploadBytes: key.maxUploadBytes,
    },
    headers: createCorsHeaders(origin),
  };
}

export function createFileConverterPreflightResponse(
  request: NextRequest,
): NextResponse {
  const origin = getRequestOrigin(request);
  const registry = parseApiKeyRegistry();
  const originAllowed =
    registry.configurationValid &&
    Boolean(origin) &&
    registry.keys.some((key) =>
      key.allowedOrigins.has(origin as string),
    );

  if (!originAllowed || !origin) {
    return new NextResponse(null, {
      status: 403,
    });
  }

  return new NextResponse(null, {
    status: 204,
    headers: {
      ...createCorsHeaders(origin),
      "Access-Control-Allow-Headers":
        "Authorization, Content-Type",
      "Access-Control-Allow-Methods":
        "GET, POST, OPTIONS",
      "Access-Control-Max-Age": "600",
    },
  });
}
