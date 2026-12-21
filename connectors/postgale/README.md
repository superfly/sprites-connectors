# Postgale

## Docs

- [Authentication](https://postgale.com/docs/api/authentication): a workspace owner or admin creates a bearer key in Dashboard → API keys; only they can set or change its scope. Read access suffices for the probe and all routes. Restrict the key to the accounts or profiles the Sprite needs.
- [`GET /accounts`](https://postgale.com/docs/api-reference/accounts/get-accounts) lists connected social destinations. Postgale uses this call in its authentication example. It needs no post ID and checks the key without reading post content.
- [`GET /posts`](https://postgale.com/docs/api-reference/posts/get-posts) lists posts newest first. Pass `nextBefore` as `before` for the next page.
- [`GET /posts/:id`](https://postgale.com/docs/api-reference/posts/get-posts-id) reads a post with its targets and media.

[Pricing](https://postgale.com/pricing) is per connected account after the trial.
Neither the probe nor post reads incur a separate fee or use trial publishing actions.
[Errors and rate limits](https://postgale.com/docs/api/errors): errors contain
`error.code` and `error.message`. Invalid and expired keys return 401. A 403
can mean insufficient permissions. The default limit is 60 requests per minute
per key. On 429 the gateway passes through `Retry-After`, `X-RateLimit-Limit`,
`X-RateLimit-Remaining` and `X-RateLimit-Reset` when present.

Only publishing reads are in scope. Publishing, scheduling, edits, deletes,
moderation, messages and ads can affect real audiences or spend money, even
though some writes require dashboard approval. The connector excludes private
inboxes, analytics, webhooks and MCP. It also excludes key, organization, user,
member and account management, billing and quota reads. Even `GET /connect/{platform}`
starts a connection and changes state.

## Verification

On 2026-12-21, `node scripts/check-connectors.mjs postgale` and AJV 5
validation against `v1/schema.json` passed. With a made-up bearer key, curl
returned HTTP 401 `{"error":{"message":"Unauthorized","code":"unauthorized"}}`
for all three routes, including the scheduled-post example. `scripts/probe.mjs`
classified the 401 as `invalid_api_key`.

No real key was available, so the probe has not run with a real key and there
is no fixture. The [OpenAPI response](https://postgale.com/api/v1/openapi.json)
defines `accounts` as an array. The probe accepts an empty list and requires
`error` to be absent.

## Icons

`icon.svg` is [Postgale's site icon](https://postgale.com/icon.svg).
`mark.svg` uses its foreground path in `currentColor` without the background.
Postgale trademark, used to identify the service; no licence claimed.
