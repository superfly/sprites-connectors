# Ayrshare

## Docs

- [Authentication](https://www.ayrshare.com/docs/apis/overview#authorization): send the [Primary Profile API key](https://www.ayrshare.com/docs/quickstart#get-your-api-key) as `Authorization: Bearer API_KEY` to `https://api.ayrshare.com`.
- [`GET /api/feed`](https://www.ayrshare.com/docs/apis/feeds/get-feeds) checks the key by listing RSS feeds. It needs no post ID or prior posting activity. A blocked feed can have its own `accountError` without invalidating the key.
- [`GET /api/history`](https://www.ayrshare.com/docs/apis/history/get-history) lists posts sent or scheduled through Ayrshare. An empty 30-day history can return HTTP 400 with code 221, so it would reject some valid keys as a probe.
- [`GET /api/media`](https://www.ayrshare.com/docs/apis/media/get-media-in-gallery) lists gallery files and their URLs. Its top-level array cannot serve as the probe response.

[Ayrshare pricing](https://www.ayrshare.com/pricing/) has no per-call charge for
these reads or the probe. [HTTP errors and rate limits](https://www.ayrshare.com/docs/errors/errors-http)
document 300 requests per User Profile per five minutes. The gateway passes back
`X-RateLimit-Max`, `X-RateLimit-Count` and `Retry-After` when present. On 429,
wait at least `Retry-After` seconds before retrying.

[Errors](https://www.ayrshare.com/docs/errors/errors-ayrshare) can include an
`errors` list. A bad key returns `status: "error"` with a top-level `code` and
`message`. Only HTTP 403 with code 102 maps to `invalid_api_key` explicitly:
403 can also mean a suspended profile. HTTP 401 uses the gateway default.

The connector omits `Profile-Key` and X credentials to keep authentication to one
key. It excludes cross-profile post lookup, private messages and account, user,
member, billing and key management. No writes are allowed: publishing, deleting,
changing automatic feeds, uploading media and buying ads all affect live data or spend.

## Verification

On 2026-12-28:

- `node scripts/check-connectors.mjs ayrshare` and AJV 5 validation against `v1/schema.json` passed.
- `scripts/probe.mjs` classified a made-up key as `invalid_api_key`. Direct curl requests to all three routes with that key returned HTTP 403, code 102, without echoing the key.
- The probe assertions passed both documented HTTP 200 examples and a synthetic empty `feeds` list. They require `status: "success"`, a `feeds` array and no top-level `code` or `errors`.
- **Not run with a real key.** No Ayrshare key was available. The assertions follow the documented response. Please check a Primary Profile with no feeds before merging.

## Icons

[Ayrshare's site icon](https://www.ayrshare.com/icon.svg) supplies both SVGs.
`icon.svg` keeps the gradients with namespaced IDs. `mark.svg` uses the same
paths and opacity with `currentColor`. Ayrshare trademark, used to identify
the service; no licence claimed.
