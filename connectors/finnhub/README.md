# Finnhub connector

## Docs

Finnhub accepts the [dashboard](https://finnhub.io/dashboard) API key in
the [`X-Finnhub-Token` header](https://finnhub.io/docs/api/authentication).
The gateway uses that header to keep the key out of URLs.

| Route | Docs |
| --- | --- |
| `GET /api/v1/search` | [Symbol Lookup](https://finnhub.io/docs/api/symbol-search) (probe) |
| `GET /api/v1/quote` | [Quote](https://finnhub.io/docs/api/quote) |
| `GET /api/v1/stock/market-status` | [Market Status](https://finnhub.io/docs/api/market-status) |
| `GET /api/v1/stock/profile2` | [Company Profile 2](https://finnhub.io/docs/api/company-profile2) |
| `GET /api/v1/stock/metric` | [Basic Financials](https://finnhub.io/docs/api/company-basic-financials) |
| `GET /api/v1/stock/peers` | [Company Peers](https://finnhub.io/docs/api/company-peers) |
| `GET /api/v1/news` | [Market News](https://finnhub.io/docs/api/market-news) |
| `GET /api/v1/company-news` | [Company News](https://finnhub.io/docs/api/company-news) |

The connector covers stock research only. It excludes premium datasets such
as historical candles, bulk downloads and other asset classes. WebSocket
streams require a different protocol. No writes or key, billing, member,
user or account management routes are allowed.

The [free plan](https://finnhub.io/pricing) allows 60 API calls per minute.
Finnhub also [limits](https://finnhub.io/docs/api/rate-limit) all plans to
30 calls per second and returns HTTP 429 when a limit is exceeded.

## Verification

`GET /api/v1/search?q=AAPL` makes one read-only lookup with no premium
subscription or live quote required. Finnhub documents no cheaper key check.
The [Swagger definition](https://finnhub.io/static/swagger.json) and sample
for `SymbolLookup` match the probe: HTTP 200 with an integer `count`, a
`result` array and no `error` field.

On 2026-12-28:

- `curl` returned HTTP 401 with `{"error":"Invalid API key"}` on all eight
  routes with a made-up key. The lookup also returned 401 with a missing or
  empty key (`{"error":"Please use an API key."}`).
- `scripts/probe.mjs` classified the made-up key as `invalid_api_key` without
  a custom error rule. The connector checker and AJV schema validation passed.
- **No real key was available.** The success assertions follow the documented
  response. The probe has not run with a valid key and there is no fixture.

## Icons

Both SVGs trace the [logo on Finnhub's site](https://finnhub.io/static/img/webp/finnhub-logo.webp).
`icon.svg` uses a green gradient sampled from the logo and `mark.svg` uses
`currentColor`. Finnhub trademark, used to identify the service; no licence claimed.
