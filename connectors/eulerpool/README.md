# Eulerpool community connector

## Docs

Create a key in the [developer dashboard](https://eulerpool.com/developers/dashboard).
The [authentication FAQ](https://eulerpool.com/developers/authentication) supports
`Authorization: Bearer <key>` at `https://api.eulerpool.com`. This keeps the key
out of URLs, unlike the `token` query parameter in the OpenAPI examples.

- [`GET /api/1/data/health`](https://eulerpool.com/developers/api/data/health) checks the key without fetching securities data.
- [`GET /api/1/equity/search`](https://eulerpool.com/developers/api/equity/search) finds stocks, ETFs, crypto, bonds and mutual funds.
- [`GET /api/1/equity/profile/:identifier`](https://eulerpool.com/developers/api/equity/profile)
- [`GET /api/1/equity/candles/:identifier`](https://eulerpool.com/developers/api/equity/candles)
- [`GET /api/1/equity/incomestatement/:identifier`](https://eulerpool.com/developers/api/equity/incomestatement)
- [`GET /api/1/equity/balancesheet/:identifier`](https://eulerpool.com/developers/api/equity/balancesheet)
- [`GET /api/1/equity/cashflowstatement/:identifier`](https://eulerpool.com/developers/api/equity/cashflowstatement)

The [health check](https://eulerpool.com/financial-data-api/data-health) takes
no parameters and never uses a cached response. The probe expects
`status: "healthy"` and no `error`, as described by the
[OpenAPI schema](https://api.eulerpool.com/api/1/documentation/yaml).
The [pricing FAQ](https://eulerpool.com/financial-data-api/pricing#faq-7)
counts one request per successful uncached call, including the probe. The
free plan stops at its quota; paid plans can incur overages.

The connector forwards the [rate limit](https://eulerpool.com/developers/rate-limits)
headers `X-RateLimit-Limit`, `X-RateLimit-Remaining` and `X-RateLimit-Reset`
when present. No writes, bulk exports or routes for keys, billing, usage,
members, users or account settings are forwarded.

## Verification

Tested directly against `api.eulerpool.com`.

- `GET /api/1/data/health` returned HTTP 401 with no key and with a made-up
  key. `scripts/probe.mjs` classified the latter as `invalid_api_key`.
- The six research routes also returned HTTP 401 with the made-up key.
- `node scripts/check-connectors.mjs eulerpool` and AJV Draft 2020 validation passed.
- **Not run with a real key.** No live success response was recorded.

## Icons

Both SVGs trace [Eulerpool's favicon](https://eulerpool.com/favicon-196x196.png).
`icon.svg` keeps the black disc, pale rim and white E. `mark.svg` cuts the E
out of a `currentColor` disc. The mark is Eulerpool's trademark and identifies
the service. No public licence for the favicon was found; confirm permission
to ship the icons before release.
