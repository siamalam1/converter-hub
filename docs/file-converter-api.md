# ConverterHub File Converter API

The external API uses Bearer API keys. Plaintext keys are shown only when
they are generated; the server configuration stores SHA-256 hashes.

## Create and configure a key

Generate a server-side key entry:

```powershell
npm run api-key:create -- partner-name https://partner.example.com
```

The command prints the plaintext key once and a JSON configuration entry.
Give the plaintext key to the client over a secure channel. Add the JSON
entry to the array in `FILE_CONVERTER_API_KEYS_JSON`, then restart the
application. Omit the origin argument for server-to-server access only.

To disable a key, set its `enabled` property to `false` and restart. To
revoke it permanently, remove its entry and restart. Create a new key to
rotate a credential; never reuse a disclosed key.

Each entry supports these controls:

- `allowedOrigins`: exact browser origins allowed by CORS.
- `requestsPerMinute`: maximum request rate for this key.
- `maxUploadBytes`: maximum uploaded file size for this key.
- `enabled`: emergency disable switch.

## Authentication

Send the key on every API request:

```http
Authorization: Bearer ch_live_your_secret_key
```

Never put a key in a URL, browser bundle, public repository, or log file.
Browser API keys are visible to that website's users, so server-to-server
integration is preferred.

## Discover an operation

```bash
curl "https://api.example.com/api/file-converter/operations?category=image&input=png" \
  -H "Authorization: Bearer YOUR_API_KEY"
```

## Create a conversion job

The file must be the final multipart field.

```bash
curl -X POST "https://api.example.com/api/file-converter/jobs" \
  -H "Authorization: Bearer YOUR_API_KEY" \
  -F "category=image" \
  -F "inputFormat=png" \
  -F "outputFormat=jpg" \
  -F "file=@example.png"
```

The API returns HTTP `202` and a random job token:

```json
{"token":"job-token"}
```

## Poll and download

```bash
curl "https://api.example.com/api/file-converter/jobs/JOB_TOKEN" \
  -H "Authorization: Bearer YOUR_API_KEY"

curl "https://api.example.com/api/file-converter/download/JOB_TOKEN" \
  -H "Authorization: Bearer YOUR_API_KEY" \
  --output converted-file
```

A job belongs to the API key that created it. Another key receives `404`
for the token. Jobs and temporary files expire automatically; the default
retention period is one hour.

## Responses and limits

- `400`: invalid conversion or multipart data.
- `401`: missing or invalid API key.
- `403`: origin is not allowed for that key.
- `404`: job is missing, expired, or belongs to another key.
- `413`: upload exceeds the key's configured limit.
- `429`: rate limit exceeded; follow `Retry-After`.
- `503`: API configuration or a conversion engine is unavailable.

Rate-limit metadata is returned in the `RateLimit-*` response headers.
Production deployment should additionally use HTTPS, a trusted reverse
proxy, persistent distributed rate limiting, monitoring, and backups.
