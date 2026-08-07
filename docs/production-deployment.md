# Production deployment

## Web on Vercel

Import `converter-hub` as the Vercel project root. Configure every production
variable from `.env.example` in Vercel Project Settings > Environment Variables.
Use separate Preview values where appropriate. Never add plaintext secrets to a
`NEXT_PUBLIC_*` variable.

Set `FILE_CONVERTER_SERVICE_URL` to the HTTPS origin of the persistent
conversion deployment. Vercel rewrites `/api/file-converter/*` to that origin,
keeping the worker URL and credentials out of browser code. The web deployment
and worker must share `AUTH_SESSION_SECRET` so signed owner sessions validate on
both runtimes.

## Conversion worker

Deploy the same Next.js project to a persistent Linux container or VM with a
writable temporary directory and the enabled native engines (FFmpeg,
ImageMagick, 7-Zip, LibreOffice, Calibre, and Inkscape). Do not horizontally
scale the current local job store: its queue and ownership map are process-local.
For multiple replicas, replace `local-job-store.ts` with durable database/queue
and object-storage adapters first.

Place the worker behind HTTPS, restrict inbound traffic to the web edge where
your hosting provider supports it, set platform/WAF request-size and rate rules,
and monitor disk use. The app enforces owner-bound opaque tokens, a 50 MiB
default upload cap, bounded queues, content checks, and automatic expiry.

## Google identity and admin MFA

Create Google OAuth clients in Google Cloud Console. Add
`https://YOUR_DOMAIN/api/auth/google/callback` as the web redirect URI. Configure
the web client ID/secret only in server environment settings. Configure Android
and iOS OAuth client IDs in the mobile EAS environment; client IDs are public
identifiers, while client secrets must never ship in the app.

List admin emails in `ADMIN_EMAILS`. Create a separate TOTP secret for each admin
using a trusted password manager/authenticator provisioning workflow and store
the email-to-base32 mapping in `ADMIN_TOTP_SECRETS_JSON`. Do not send those
secrets through chat, source control, or client-side environment variables.

## Publishing gates

Run `npm ci`, `npm run check`, `npm test`, and `npm run security:audit` for web.
Run `npm ci`, `npm run check`, then EAS preview builds on real Android and iOS
devices. Validate login, upload rejection, conversion, ownership isolation,
expiry, logout, admin MFA, canonical tags, robots, sitemap, and worker failure
behavior before promoting production releases.
