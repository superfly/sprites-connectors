# ScreenshotRender connector

## Docs

- [Authentication and response format](https://docs.screenshotrender.com/api-reference/introduction): send the [dashboard key](https://www.screenshotrender.com/dashboard) as a bearer token to `https://www.screenshotrender.com/api/v1`.
- [`POST /map`](https://docs.screenshotrender.com/api-reference/endpoint/map) checks the key by listing at most one URL on `https://example.com`. At [1 credit per call](https://docs.screenshotrender.com/billing), it ties the cheapest standalone calls without storing an image or starting a job. No free key check is documented. The probe accepts an empty `data.links` list but rejects anonymous `playground` responses.
- [`POST /scrape`](https://docs.screenshotrender.com/api-reference/endpoint/scrape) includes [screenshots](https://docs.screenshotrender.com/features/screenshot) and browser actions. ScreenshotRender hosts the image for 30 days.
- [`POST /search`](https://docs.screenshotrender.com/api-reference/endpoint/search)
- [`POST /parse`](https://docs.screenshotrender.com/api-reference/endpoint/parse)

[Errors](https://docs.screenshotrender.com/api-reference/errors) include `success: false`, `error`, `code` and sometimes `field`. Invalid keys return 401, insufficient credits 402 and busy requests 429. Sprites forwards `Retry-After` in seconds. The [API guide](https://www.screenshotrender.com/llms.txt) documents the millisecond timeouts and optional surcharges. Examples use 30 seconds, below the gateway's 120-second deadline.

`GET /screenshot` requires the key in the URL, so use the screenshot format on `/scrape` instead. Crawl and Find reserve credits for background work; their start, status and cancellation routes are excluded. MCP is outside the REST base URL. No key, billing, user, member or account management routes are allowed.

## Verification

On 2026-12-28, tested directly against `www.screenshotrender.com`:

- `scripts/probe.mjs` classified a made-up key as `invalid_api_key`. curl returned HTTP 401 with `{"success":false,"error":"Invalid API key.","code":"invalid_api_key"}` on all four routes.
- Without a key, the same map request returned HTTP 200 with `success: true`, one link, `creditsUsed: 1` and a `playground` object. The `playground` assertion rules out that response.
- **Not run with a real key.** The assertions follow the documented authenticated response. No fixture was recorded.
- `node scripts/check-connectors.mjs screenshotrender` and AJV draft 2020 schema validation passed.

## Icons

`icon.svg` is [ScreenshotRender's logo](https://www.screenshotrender.com/logo.svg) in its original `#FF6A13`. `mark.svg` uses `currentColor` for the same paths. Trademark, used to identify the service; no licence claimed.
