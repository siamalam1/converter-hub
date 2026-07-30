const FALLBACK_SITE_URL = "http://localhost:3000";

function getConfiguredSiteUrl(): string | undefined {
  const explicitUrl =
    process.env.NEXT_PUBLIC_APP_URL?.trim();

  if (explicitUrl) {
    return explicitUrl;
  }

  const vercelProductionHost =
    process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim();

  if (vercelProductionHost) {
    return `https://${vercelProductionHost}`;
  }

  const cloudflarePagesUrl =
    process.env.CF_PAGES_URL?.trim();

  return cloudflarePagesUrl || undefined;
}

function resolveSiteUrl(): string {
  const configuredSiteUrl =
    getConfiguredSiteUrl();

  if (!configuredSiteUrl) {
    if (
      process.env.NODE_ENV ===
      "production"
    ) {
      throw new Error(
        "NEXT_PUBLIC_APP_URL must be set to the final public origin for a production build.",
      );
    }

    return FALLBACK_SITE_URL;
  }

  try {
    const url = new URL(configuredSiteUrl);
    const isLocalhost =
      url.hostname === "localhost" ||
      url.hostname === "127.0.0.1" ||
      url.hostname === "[::1]";

    if (
      (url.protocol !== "http:" &&
        url.protocol !== "https:") ||
      url.username ||
      url.password ||
      (process.env.NODE_ENV === "production" &&
        url.protocol !== "https:" &&
        !isLocalhost)
    ) {
      throw new Error(
        "The application URL must be an HTTP(S) origin without credentials; public production origins must use HTTPS.",
      );
    }

    url.pathname = "/";
    url.search = "";
    url.hash = "";

    return url.toString();
  } catch (error) {
    if (
      process.env.NODE_ENV ===
      "production"
    ) {
      throw new Error(
        "NEXT_PUBLIC_APP_URL is not a valid production origin.",
        {
          cause: error,
        },
      );
    }

    return FALLBACK_SITE_URL;
  }
}

const resolvedSiteUrl = resolveSiteUrl();

export function getSiteUrl(): URL {
  return new URL(resolvedSiteUrl);
}

export function absoluteSiteUrl(
  pathname = "/",
): string {
  return new URL(pathname, resolvedSiteUrl).toString();
}
