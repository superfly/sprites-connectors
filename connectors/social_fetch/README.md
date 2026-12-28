# Social Fetch community connector

## Docs

Create a key under [API Keys](https://app.socialfetch.dev/api-keys). The gateway
sends it in `x-api-key` to `https://api.socialfetch.dev` per the
[authentication guide](https://www.socialfetch.dev/docs/authentication).

| Route | Docs | Credits per successful request |
| --- | --- | ---: |
| `GET /v1/monitors/sources` | [List watchable sources](https://www.socialfetch.dev/docs/api/v1/monitors/sources/get) | 0 |
| `GET /v1/bluesky/search/posts` | [Search Bluesky posts](https://www.socialfetch.dev/docs/api/v1/bluesky/search/posts/get) | 1 |
| `GET /v1/reddit/search` | [Search Reddit](https://www.socialfetch.dev/docs/api/v1/reddit/search/get) | 1 |
| `GET /v1/tiktok/search` | [Search TikTok videos](https://www.socialfetch.dev/docs/api/v1/tiktok/search/get) | 1 |
| `GET /v1/twitter/search` | [Search X](https://www.socialfetch.dev/docs/api/v1/twitter/search/get) | 2 |
| `GET /v1/youtube/search` | [Search YouTube](https://www.socialfetch.dev/docs/api/v1/youtube/search/get) | 1 |

The probe reads the public source catalog with authentication. It costs no
credits, creates no monitor and reads no workspace identity or balance.
The [OpenAPI response](https://api.socialfetch.dev/openapi.json) requires
`data.sources` (array) and `meta.creditsCharged` (0 for this route). The probe
also checks that `error` is absent.

[Errors](https://www.socialfetch.dev/docs/errors) include `error.code`,
`error.message` and `error.requestId`. Invalid keys return 401 `unauthorized`.
A 402 `insufficient_credits` can mean the workspace or key hit its spending
limit. Each search page is a separate [charge](https://www.socialfetch.dev/docs/credits).
[Rate limits](https://www.socialfetch.dev/docs/rate-limits) cap paid lookups
at 200 in flight per workspace with no per-minute quota. The gateway forwards
`Retry-After` for throttling (429) and concurrency limits (503).

Only the catalog and five searches are allowed. Account, member, user, key,
usage and billing routes (including `whoami` and `balance`) are private to the
workspace. Monitor management and webhooks could schedule charges or send
data elsewhere. MCP, batch jobs and other lookups exceed this search scope.

## Verification

On 2026-12-28, `node scripts/check-connectors.mjs social_fetch` and AJV's
Draft 2020 schema validation passed. Against `api.socialfetch.dev`, curl
returned 401 `unauthorized` for all six examples with a made-up key, without
echoing it. The catalog also returned 401 without a key. `scripts/probe.mjs`
classified the made-up key as `invalid_api_key`.

**Not run with a real key.** The assertions follow the documented 200 response.
Please check the catalog with a signup-only workspace: [running monitors](https://www.socialfetch.dev/docs/monitors/billing)
requires a purchase, but the catalog reference lists no such restriction.

## Icons

Both paths come from [Social Fetch's favicon](https://www.socialfetch.dev/favicon.svg).
`icon.svg` keeps the original green on dark green. `mark.svg` uses `currentColor`
without the background. Social Fetch trademark, used to identify the service;
no licence claimed.
