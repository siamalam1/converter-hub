# ConverterHub

ConverterHub is a Next.js application containing image, PDF, text,
QR/barcode, SEO, unit, currency, and self-hosted file converters.

## Requirements

- Node.js 20.19+, 22.13+, or 24+
- npm 11.16.0
- An ExchangeRate-API key for fiat currency conversions
- Local conversion engines for the file-converter categories you enable:
  FFmpeg, ImageMagick, 7-Zip, LibreOffice, Calibre, and Inkscape.
  Font conversion uses the bundled JavaScript font engine.

## Local setup

```bash
npm ci
copy .env.example .env.local
npm run dev
```

On macOS or Linux, replace the `copy` command with:

```bash
cp .env.example .env.local
```

Open <http://localhost:3000>.

## Environment variables

Copy `.env.example` to `.env.local`. Never commit `.env.local` or production
credentials.

| Variable | Required | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_APP_URL` | Yes in production | Public HTTPS origin used for canonical URLs, `robots.txt`, and `sitemap.xml` |
| `EXCHANGE_RATE_API_KEY` | Yes, for fiat conversion | ExchangeRate-API server credential |
| `EXCHANGE_RATE_API_BASE_URL` | No | Fiat provider base URL |
| `FIAT_PROVIDER_TIMEOUT_MS` | No | Fiat request timeout, clamped to 1-30 seconds |
| `COINGECKO_API_BASE_URL` | No | CoinGecko API base URL |
| `COINGECKO_API_KEY` | No | CoinGecko Demo API key |
| `CRYPTO_PROVIDER_TIMEOUT_MS` | No | Crypto request timeout, clamped to 1-30 seconds |
| `CURRENCY_CACHE_MAX_ENTRIES` | No | In-process cache limit, clamped to 10-10000 |
| `CURRENCY_TRUSTED_PROXY` | No | Trusted client-IP proxy: `vercel`, `cloudflare`, or `forwarded` |
| `RATE_LIMIT_TRUSTED_PROXY` | No | Shared trusted client-IP proxy setting for server APIs |
| `FILE_CONVERTER_*_PATH` | No | Absolute override for a local conversion-engine executable |
| `FILE_CONVERTER_API_KEYS_JSON` | For external API access | Hashed API-key registry with per-key origins, rate, and upload policy |
| `FILE_CONVERTER_EXTERNAL_MAX_UPLOAD_BYTES` | No | Default external API upload cap; defaults to 100 MiB |
| `FILE_CONVERTER_JOB_TTL_MS` | No | Temporary job retention, from one minute to 24 hours |

`NEXT_PUBLIC_APP_URL` is intentionally exposed to the browser. Provider
credentials are server-only and must never use the `NEXT_PUBLIC_` prefix.

Website file-converter uploads are streamed to a private operating-system
temporary directory without an application-level upload-size limit. External
API keys have a configurable upload cap that defaults to 100 MiB. Conversion
processes use fixed executables and argument arrays without a command shell.
At most two jobs run concurrently, expanded archives are limited to 500 MB,
and temporary inputs and outputs are deleted after one hour. This architecture
requires a persistent Node.js server and is not suitable for a read-only
serverless runtime.

## External file-converter API

Generate a client credential with:

```bash
npm run api-key:create -- partner-name https://partner.example.com
```

Only the generated SHA-256 entry belongs in
`FILE_CONVERTER_API_KEYS_JSON`; send the plaintext key to the client through
a secure channel. Server-to-server keys can omit the origin argument. See
[`docs/file-converter-api.md`](docs/file-converter-api.md) for request examples,
revocation, CORS, ownership, response codes, and deployment notes. A machine-
readable OpenAPI document is available at `/api/file-converter/openapi`.

Vercel and Cloudflare Pages are detected automatically for currency API
client identification. For another reverse proxy, set
`CURRENCY_TRUSTED_PROXY=forwarded` only after configuring the proxy to remove
client-supplied `X-Forwarded-For` and `X-Real-IP` headers. New deployments
can use `RATE_LIMIT_TRUSTED_PROXY` for all APIs; `CURRENCY_TRUSTED_PROXY`
remains supported for compatibility. The included rate limiter is
process-local; multi-instance deployments should also apply a distributed
rate limit or platform WAF rule to `/api/currency` and
`/api/file-converter`.

## Verification

```bash
npm run lint
npm run typecheck
npm run security:audit
npm run build
npm run start
npm run smoke
```

Run `npm run smoke` against a running production server. Override
`SMOKE_BASE_URL` and `SMOKE_CANONICAL_ORIGIN` when testing a deployed host.
Run all compile-time checks with:

```bash
npm run check
```

## Production

Set `NEXT_PUBLIC_APP_URL` to the final HTTPS origin, install the required
native conversion engines on the server, then run:

```bash
npm ci
npm run build
npm run start
```

Production builds intentionally fail when no public application URL is
available. Vercel's production URL and Cloudflare Pages' URL are detected
automatically, but setting `NEXT_PUBLIC_APP_URL` explicitly is recommended.

Deploy only after `npm run check` and `npm run security:audit` succeed. The
included GitHub Actions workflow runs both on pushes to `main` and pull
requests. Dependabot checks npm dependencies weekly.
