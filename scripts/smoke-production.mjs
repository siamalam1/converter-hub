import fs from "node:fs";
import path from "node:path";

const baseUrl =
  process.env.SMOKE_BASE_URL ??
  "http://localhost:3000";

const canonicalOrigin = (
  process.env.SMOKE_CANONICAL_ORIGIN ??
  "https://am-converter-tools.example"
).replace(/\/$/u, "");

const appRoot = path.resolve("app");
const failures = [];

function walkPageFiles(directory) {
  return fs
    .readdirSync(directory, {
      withFileTypes: true,
    })
    .flatMap((entry) => {
      const entryPath = path.join(
        directory,
        entry.name,
      );

      if (entry.isDirectory()) {
        return walkPageFiles(entryPath);
      }

      return entry.name === "page.tsx"
        ? [entryPath]
        : [];
    });
}

const fileSystemRoutes = walkPageFiles(appRoot)
  .map((filePath) => {
    const route = filePath
      .slice(appRoot.length)
      .replaceAll("\\", "/")
      .replace(/\/page\.tsx$/u, "");

    return route || "/";
  })
  .sort();

const redirectRoutes = new Set([
  "/converter",
  "/developers",
  "/developers/api",
  "/image-tools",
  "/image-tools/image-converter",
  "/image-tools/image-cropper",
  "/image-tools/image-to-pdf",
  "/pdf-tools",
  "/pdf-tools/pdf-split",
  "/pdf-tools/pdf-to-jpg",
  "/pdf-tools/pdf-to-powerpoint",
  "/pdf-tools/pdf-to-word",
  "/pdf-tools/word-to-pdf",
  "/qr-tools",
  "/qr-tools/barcode-generator",
  "/seo-tools",
  "/seo-tools/open-graph-generator",
  "/seo-tools/sitemap-generator",
  "/seo-tools/slug-generator",
  "/seo-tools/twitter-card-generator",
  "/text-tools/character-counter",
  "/text-tools/remove-duplicate-lines",
  "/text-tools/word-counter",
  "/text-tools/xml-formatter",
]);

const privateRoutes = new Set([
  "/admin",
  "/admin/mfa",
  "/sign-in",
]);

const staticFileSystemRoutes = fileSystemRoutes.filter(
  (route) => !route.includes("[") && !redirectRoutes.has(route) && !privateRoutes.has(route),
);

const assetChecks = [
  ["/robots.txt", "text/plain"],
  ["/sitemap.xml", "application/xml"],
  [
    "/manifest.webmanifest",
    "application/manifest+json",
  ],
  ["/icon.svg", "image/svg+xml"],
  ["/opengraph-image", "image/png"],
  ["/twitter-image", "image/png"],
  [
    "/ocr/worker.min.js",
    "application/javascript",
  ],
  [
    "/ocr/core/tesseract-core-simd.wasm.js",
    "application/javascript",
  ],
  [
    "/ocr/lang/eng.traineddata.gz",
    "application/gzip",
  ],
];

async function checkPage(route) {
  try {
    const response = await fetch(
      `${baseUrl}${route}`,
    );
    const html = await response.text();
    const expectedCanonical = (
      canonicalOrigin +
      (route === "/" ? "" : route)
    ).replace(/\/$/u, "");

    const canonical = html
      .match(
        /<link[^>]+rel="canonical"[^>]+href="([^"]+)"/u,
      )?.[1]
      ?.replace(/\/$/u, "");

    const mainMatches = [
      ...html.matchAll(
        /<main(?:\s|>)/gu,
      ),
    ];

    let hasValidMainLandmark =
      mainMatches.length === 1;

    /*
     * Next.js can stream one visible loading <main> and one final
     * <main> inside a hidden replacement container. Hydration swaps
     * them, so the live document still has one landmark.
     */
    if (mainMatches.length === 2) {
      const hiddenContainerIndex =
        html.lastIndexOf(
          "<div hidden",
          mainMatches[1].index,
        );

      hasValidMainLandmark =
        hiddenContainerIndex >
          mainMatches[0].index &&
        hiddenContainerIndex <
          mainMatches[1].index;
    }

    if (!response.ok) {
      failures.push(
        `${route} returned ${response.status}.`,
      );
    }

    if (canonical !== expectedCanonical) {
      failures.push(
        `${route} emitted canonical URL "${canonical}".`,
      );
    }

    if (!hasValidMainLandmark) {
      failures.push(
        `${route} emitted ${mainMatches.length} unexpected main landmarks.`,
      );
    }

    if (
      html.includes(
        "<title>AM Converter Tools</title>",
      )
    ) {
      failures.push(
        `${route} inherited the generic root title.`,
      );
    }
  } catch (error) {
    failures.push(
      `${route} request failed: ${
        error instanceof Error
          ? error.message
          : String(error)
      }`,
    );
  }
}

async function checkAsset([
  route,
  expectedContentType,
]) {
  try {
    const response = await fetch(
      `${baseUrl}${route}`,
    );
    const body =
      await response.arrayBuffer();
    const actualContentType =
      response.headers.get(
        "content-type",
      ) ?? "";

    if (!response.ok) {
      failures.push(
        `${route} returned ${response.status}.`,
      );
    }

    if (
      !actualContentType
        .toLowerCase()
        .startsWith(
          expectedContentType,
        )
    ) {
      failures.push(
        `${route} returned content type "${actualContentType}".`,
      );
    }

    if (body.byteLength === 0) {
      failures.push(
        `${route} returned an empty body.`,
      );
    }
  } catch (error) {
    failures.push(
      `${route} request failed: ${
        error instanceof Error
          ? error.message
          : String(error)
      }`,
    );
  }
}

const sitemapResponse = await fetch(
  `${baseUrl}/sitemap.xml`,
);
const sitemap = await sitemapResponse.text();
const sitemapLocations = [
  ...sitemap.matchAll(
    /<loc>([^<]+)<\/loc>/gu,
  ),
].map((match) => match[1]);

const sitemapRoutes = sitemapLocations.flatMap(
  (location) => {
    try {
      const url = new URL(location);

      if (url.origin !== canonicalOrigin) {
        failures.push(
          `sitemap.xml contains unexpected origin "${url.origin}".`,
        );
      }

      return [url.pathname || "/"];
    } catch {
      failures.push(
        `sitemap.xml contains invalid URL "${location}".`,
      );
      return [];
    }
  },
);

const routes = Array.from(
  new Set([
    ...staticFileSystemRoutes,
    ...sitemapRoutes,
  ]),
).sort();

/*
 * Dynamic routes cannot be requested literally (for example, "[format]").
 * Their generated URLs come from sitemap.xml, while ordinary page files
 * remain a second source so a missing sitemap entry is still detected.
 */
for (const route of staticFileSystemRoutes) {
  if (!sitemapRoutes.includes(route)) {
    failures.push(
      `sitemap.xml is missing ${route}.`,
    );
  }
}

if (
  new Set(sitemapRoutes).size !==
  sitemapRoutes.length
) {
  failures.push(
    "sitemap.xml contains duplicate routes.",
  );
}

for (
  let index = 0;
  index < routes.length;
  index += 20
) {
  await Promise.all(
    routes
      .slice(index, index + 20)
      .map(checkPage),
  );
}

await Promise.all(
  assetChecks.map(checkAsset),
);

const homeResponse = await fetch(baseUrl);

for (const headerName of [
  "content-security-policy",
  "strict-transport-security",
  "x-content-type-options",
  "x-frame-options",
  "referrer-policy",
  "permissions-policy",
]) {
  if (
    !homeResponse.headers.get(
      headerName,
    )
  ) {
    failures.push(
      `/ is missing ${headerName}.`,
    );
  }
}

if (
  !canonicalOrigin.includes(
    "localhost",
  ) &&
  sitemap.includes("localhost")
) {
  failures.push(
    "sitemap.xml contains localhost.",
  );
}

const sitemapRouteCount =
  sitemap.match(/<url>/gu)?.length ?? 0;

if (
  sitemapRouteCount !==
  sitemapRoutes.length
) {
  failures.push(
    `sitemap.xml contains ${sitemapRouteCount} URL nodes but ${sitemapRoutes.length} locations.`,
  );
}

if (failures.length > 0) {
  console.error(
    `Smoke test failed with ${failures.length} issue(s):`,
  );

  for (const failure of failures) {
    console.error(`- ${failure}`);
  }

  process.exitCode = 1;
} else {
  console.log(
    `Smoke test passed: ${routes.length} pages, ${assetChecks.length} metadata/OCR assets, canonical URLs, main landmarks, route-specific titles, sitemap, and security headers.`,
  );
}
