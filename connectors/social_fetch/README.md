# Social Fetch community connector

## Docs

- [Authentication](https://www.socialfetch.dev/docs/authentication): create a key under [API Keys](https://app.socialfetch.dev/api-keys). The gateway sends it in `x-api-key` to `https://api.socialfetch.dev`.
- [`GET /v1/monitors/sources`](https://www.socialfetch.dev/docs/api/v1/monitors/sources/get) checks the key against the public source catalog for 0 credits, without creating a monitor or reading account data.
- [`GET /v1/bluesky/search/posts`](https://www.socialfetch.dev/docs/api/v1/bluesky/search/posts/get) (1 credit)
- [`GET /v1/reddit/search`](https://www.socialfetch.dev/docs/api/v1/reddit/search/get) (1 credit)
- [`GET /v1/tiktok/search`](https://www.socialfetch.dev/docs/api/v1/tiktok/search/get) (1 credit)
- [`GET /v1/twitter/search`](https://www.socialfetch.dev/docs/api/v1/twitter/search/get) (2 credits)
- [`GET /v1/youtube/search`](https://www.socialfetch.dev/docs/api/v1/youtube/search/get) (1 credit)

Social Fetch [charges](https://www.socialfetch.dev/docs/credits) for each
successful search page, including cache hits. Spending credits can trigger
a purchase when auto-refill or auto top-up is enabled. The gateway forwards
`Retry-After` for [rate and concurrency limits](https://www.socialfetch.dev/docs/rate-limits).
If a 402 or 429 reports `insufficient_credits`, check the workspace balance
and key limit in the Social Fetch dashboard before retrying.

## Verification

On 2026-12-28, `node scripts/check-connectors.mjs social_fetch` and AJV's
Draft 2020 schema validation passed. Tested directly against
`api.socialfetch.dev`: the catalog probe returned HTTP 401 (`invalid_api_key`)
with a made-up key. All five search examples also returned 401 with that key.

**Not run with a real key.** The assertions follow the documented 200 response.
Verify that the catalog works with a signup-only workspace. Social Fetch
requires a purchase to [run monitors](https://www.socialfetch.dev/docs/monitors/billing),
but the catalog reference lists no purchase requirement.

## Icons

Both paths come from [Social Fetch's favicon](https://www.socialfetch.dev/favicon.svg).
`icon.svg` keeps the original green on dark green. `mark.svg` uses `currentColor`
without the background. Social Fetch [retains rights to its branding](https://www.socialfetch.dev/terms#intellectual-property);
no licence for the favicon was found. The mark identifies the service.
