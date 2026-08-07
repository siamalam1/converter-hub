# AM Converter Tools

AM Converter Tools is the production web application and backend for the shared
AM Converter Tools conversion catalog. It includes image, PDF, text, QR/barcode, SEO,
unit, currency, and self-hosted file conversion tools.

## Requirements

- Node.js 20.19+, 22.13+, or 24+
- npm 11.16.x
- Google OAuth clients and a strong server-side session secret
- An ExchangeRate-API key for fiat conversion
- For server file conversion: FFmpeg, ImageMagick, 7-Zip, LibreOffice,
  Calibre, and Inkscape. Font conversion uses the bundled JavaScript engine.

## Local setup

```bash
npm ci
copy .env.example .env.local
npm run dev
```

On macOS or Linux, use `cp .env.example .env.local`. Never commit `.env.local`
or production credentials.

## Authentication

The website uses signed, HTTP-only, same-site sessions. Google login uses the
authorization-code flow with PKCE, state, nonce, issuer, audience, expiry, and
signature validation. Admin access is authorized on the server by
`ADMIN_EMAILS` and requires a recent TOTP verification configured through
`ADMIN_TOTP_SECRETS_JSON`.

The mobile app exchanges a Google identity token for an owner-bound signed
session and keeps it in iOS Keychain or encrypted Android storage. The external
developer API is disabled. No API key or OAuth client secret belongs in browser
or mobile code.

Important environment variables are documented in `.env.example`:

- `NEXT_PUBLIC_APP_URL`: final HTTPS canonical origin.
- `AUTH_SESSION_SECRET`: random server-only signing secret, minimum 32 chars.
- `GOOGLE_OIDC_CLIENT_ID` and `GOOGLE_OIDC_CLIENT_SECRET`: web OAuth client.
- `GOOGLE_OIDC_MOBILE_CLIENT_IDS`: accepted Android/iOS OAuth client IDs.
- `ADMIN_EMAILS` and `ADMIN_TOTP_SECRETS_JSON`: web-only admin policy and MFA.
- `GOOGLE_SITE_VERIFICATION`: optional Search Console verification token.
- `FILE_CONVERTER_MAX_UPLOAD_BYTES`: upload cap, 50 MiB by default.
- `FILE_CONVERTER_JOB_TTL_MS`: private temporary job retention.
- `FILE_CONVERTER_SERVICE_URL`: persistent worker origin used by Vercel.

## Conversion security and runtime

Uploads stream into private per-job operating-system temporary directories.
The API validates catalog pairs, filenames, sizes, selected file signatures,
engine capabilities, session ownership, request rates, per-owner concurrency,
and global queue bounds. Processes use fixed executable paths and argument
arrays without a command shell. Jobs use opaque tokens and are accessible only
to the session that created them. Inputs and outputs expire automatically.

The local job map, queue, and temporary files are process-local. Run conversion
on one persistent Node.js container/VM, or replace that adapter with a durable
queue, database, and object storage before horizontal scaling. Vercel hosts the
web/auth layer and rewrites converter traffic to the persistent worker through
`FILE_CONVERTER_SERVICE_URL`. See `docs/production-deployment.md`.

## Verification

```bash
npm run lint
npm run typecheck
npm test
npm run security:audit
npm run build
npm run start
npm run smoke
```

Set `NEXT_PUBLIC_APP_URL` to the tested origin for production builds. Run the
smoke test against a running production server, optionally setting
`SMOKE_BASE_URL` and `SMOKE_CANONICAL_ORIGIN`. Publishing requires the external
Google, Vercel, worker, Search Console, EAS, App Store Connect, and Play Console
steps listed in the production deployment guide.
