import fs from "node:fs";
import path from "node:path";

const baseUrl =
  process.env.SMOKE_BASE_URL ??
  "http://localhost:3000";

const canonicalOrigin = (
  process.env.SMOKE_CANONICAL_ORIGIN ??
  "https://converterhub.example"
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

const routes = walkPageFiles(appRoot)
  .map((filePath) => {
    const route = filePath
      .slice(appRoot.length)
      .replaceAll("\\", "/")
      .replace(/\/page\.tsx$/u, "");

    return route || "/";
  })
  .sort();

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
        "<title>ConverterHub</title>",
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

await Promise.all(
  routes.map(checkPage),
);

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

const sitemap = await (
  await fetch(
    `${baseUrl}/sitemap.xml`,
  )
).text();

if (sitemap.includes("localhost")) {
  failures.push(
    "sitemap.xml contains localhost.",
  );
}

const sitemapRouteCount =
  sitemap.match(/<url>/gu)?.length ?? 0;

if (
  sitemapRouteCount !==
  routes.length
) {
  failures.push(
    `sitemap.xml contains ${sitemapRouteCount} routes; expected ${routes.length}.`,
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
