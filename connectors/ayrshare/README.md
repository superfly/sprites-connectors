# Ayrshare

## Docs

- [Authentication](https://www.ayrshare.com/docs/apis/overview#authorization): send the [Primary Profile API key](https://www.ayrshare.com/docs/quickstart#get-your-api-key) as `Authorization: Bearer API_KEY` to `https://api.ayrshare.com`.
- [`GET /api/feed`](https://www.ayrshare.com/docs/apis/feeds/get-feeds) checks the key by listing RSS feeds. It needs no post ID or prior posting activity. A blocked feed can have its own `accountError` without invalidating the key.
- [`GET /api/history`](https://www.ayrshare.com/docs/apis/history/get-history) lists posts sent or scheduled through Ayrshare. By default it looks back 30 days; an empty history can return HTTP 400 with code 221.
- [`GET /api/media`](https://www.ayrshare.com/docs/apis/media/get-media-in-gallery) lists gallery files and their URLs. Its top-level array cannot serve as the probe response.

[Ayrshare's plans](https://www.ayrshare.com/pricing/) are priced by active
social profiles, with no per-call fees. The gateway forwards `X-RateLimit-Max`,
`X-RateLimit-Count` and `Retry-After` when present. On a [rate limit](https://www.ayrshare.com/docs/errors/errors-http#429-rate-limit),
wait at least `Retry-After` seconds, or back off if the header is absent.

All three routes are read-only and scoped to the Primary Profile. The
connector does not forward `Profile-Key` or credentials for X-specific calls.
Raw gateway errors are disabled because Ayrshare's HTTP 403, code 102
response can include the first and last characters of the submitted key.

## Verification

Tested directly against `api.ayrshare.com` on 2026-12-28.

- All three routes returned HTTP 403 with code 102 and a masked key in the response. `scripts/probe.mjs` classified the made-up key as `invalid_api_key`.
- The probe assertions passed both documented HTTP 200 examples and a synthetic empty `feeds` list. They require `status: "success"`, a `feeds` array and no top-level `code` or `errors`.
- **Not run with a real key.** No Ayrshare key was available. The assertions follow the documented response. Please check a Primary Profile with no feeds before merging.

## Icons

[Ayrshare's site icon](https://www.ayrshare.com/icon.svg) supplies both SVGs.
`icon.svg` keeps the gradients with namespaced IDs. `mark.svg` uses the same
paths and opacity with `currentColor`. No public reuse licence was found.
[Ayrshare's terms](https://www.ayrshare.com/terms/) require written consent
to use its logo. Obtain that consent before merging.
