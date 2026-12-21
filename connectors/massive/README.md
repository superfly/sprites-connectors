# Massive

## Docs

- [REST authentication](https://massive.com/docs/rest/quickstart): send the [dashboard key](https://massive.com/dashboard/keys) as `Authorization: Bearer <key>` to `https://api.massive.com`, keeping it out of URLs.
- [`GET /v3/reference/tickers`](https://massive.com/docs/rest/stocks/tickers/all-tickers) searches across markets. The probe sets `limit=1` for one small, read-only request available on Stocks Basic.
- [`GET /v3/reference/tickers/types`](https://massive.com/docs/rest/stocks/tickers/ticker-types) lists types for the search filter.
- [`GET /v3/reference/tickers/:ticker`](https://massive.com/docs/rest/stocks/tickers/ticker-overview) returns a ticker overview.
- [`GET /v2/aggs/ticker/:ticker/prev`](https://massive.com/docs/rest/stocks/aggregates/previous-day-bar) returns the previous trading day's prices and volume.
- [`GET /v2/aggs/ticker/:ticker/range/:multiplier/:timespan/:from/:to`](https://massive.com/docs/rest/stocks/aggregates/custom-bars) returns historical bars over a date range.

`path_param` admits dots and colons in symbols such as `BRK.B` and `X:BTCUSD`.
JSON pagination uses `next_url`, so no extra headers are needed.
All five routes are included in Stocks Basic. [Rate limits](https://massive.com/knowledge-base/article/what-is-the-request-limit-for-massives-restful-apis)
apply per asset class (5 requests per minute on Basic, unlimited on paid tiers),
with separate accounting for reference data. HTTP 429 carries `status: ERROR`
and an `error` message about the request limit.

The connector excludes writes and key, billing, member, user and account
management. Trades, quotes and premium feeds are outside this lookup and
historical bar workflow. WebSockets and flat files use separate services.

## Verification

On 2026-12-21:

- `node scripts/check-connectors.mjs massive` and AJV draft 2020 validation passed.
- With a made-up key, `scripts/probe.mjs` classified HTTP 401 as `invalid_api_key` without a custom rule. Curl returned 401 on all five routes with `status: ERROR`, a `request_id` and `error: Unknown API Key`. None echoed the key.
- **Not run with a real key.** The assertions passed against Massive's documented sample: `status` is `OK`, `results` is nonempty, each `ticker` is nonempty text and `error` is absent. No live success fixture was recorded.

## Icons

Both icons use the M from [Massive's docs wordmark](https://massive.com/docs/brands/logo_massive_dark.svg).
`icon.svg` retains the original black and `mark.svg` uses `currentColor`.
Massive trademark, used to identify the service; no licence claimed.
