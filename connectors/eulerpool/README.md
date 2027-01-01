# Eulerpool community connector

## Docs

Create a key in the [developer dashboard](https://eulerpool.com/developers/dashboard).
The [authentication FAQ](https://eulerpool.com/developers/authentication) supports
`Authorization: Bearer <key>` at `https://api.eulerpool.com`. This keeps the key
out of URLs, unlike the `token` query parameter in the OpenAPI examples.

- [`GET /api/1/equity/search`](https://eulerpool.com/developers/api/equity/search) is the probe with `?q=AAPL`.
- [`GET /api/1/equity/profile/:identifier`](https://eulerpool.com/developers/api/equity/profile)
- [`GET /api/1/equity/candles/:identifier`](https://eulerpool.com/developers/api/equity/candles)
- [`GET /api/1/equity/incomestatement/:identifier`](https://eulerpool.com/developers/api/equity/incomestatement)
- [`GET /api/1/equity/balancesheet/:identifier`](https://eulerpool.com/developers/api/equity/balancesheet)
- [`GET /api/1/equity/cashflowstatement/:identifier`](https://eulerpool.com/developers/api/equity/cashflowstatement)

Stock Search checks access in one read without fetching a price or statement
history. The [API pricing FAQ](https://eulerpool.com/financial-data-api/pricing#faq-7)
counts one request per successful uncached call, including the probe. Failed
calls and cached responses do not count. Paid plans can incur overages.

The [OpenAPI schema](https://api.eulerpool.com/api/1/documentation/yaml) shows
an integer `count` and a `results` array on success. The probe also requires
`error` to be absent. [Errors](https://eulerpool.com/developers/errors) include
400 for a missing search query and 401 for a missing or invalid key. A 401
already maps to `invalid_api_key`. Eulerpool can return 429 at a quota or
spending limit. The connector forwards the [rate limit](https://eulerpool.com/developers/rate-limits)
headers `X-RateLimit-Limit`, `X-RateLimit-Remaining` and `X-RateLimit-Reset` when present.

Only equity research reads are included. Bulk exports and other datasets are
outside this workflow. It needs no writes or access to keys, billing, usage,
members, users or account settings.

## Verification

On 2027-01-01, `node scripts/check-connectors.mjs eulerpool` and AJV's
Draft 2020 schema validation passed with Node 22.
`scripts/probe.mjs` classified a made-up key as `invalid_api_key` (HTTP 401,
JSON `error` indicating a malformed key). Direct curl requests with that key
returned 401 on all six routes using `q=AAPL` or Apple's ISIN `US0378331005`.

**Not run with a real key.** No Eulerpool key was available. The success
assertions follow the documented response, and there is no live fixture.

## Icons

Both SVGs trace [Eulerpool's favicon](https://eulerpool.com/favicon-196x196.png).
`icon.svg` keeps the black disc, pale rim and white E. `mark.svg` cuts the E
out of a `currentColor` disc. Eulerpool trademark, used to identify the service;
no licence claimed.
