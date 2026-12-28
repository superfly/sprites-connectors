# Finnhub connector

## Docs

Finnhub accepts the [dashboard](https://finnhub.io/dashboard) API key in
the [`X-Finnhub-Token` header](https://finnhub.io/docs/api/authentication).
The gateway uses that header to keep the key out of URLs.

- [`GET /api/v1/search`](https://finnhub.io/docs/api/symbol-search) checks the key with one AAPL symbol lookup.
- [`GET /api/v1/quote`](https://finnhub.io/docs/api/quote)
- [`GET /api/v1/stock/market-status`](https://finnhub.io/docs/api/market-status)
- [`GET /api/v1/stock/profile2`](https://finnhub.io/docs/api/company-profile2)
- [`GET /api/v1/stock/metric`](https://finnhub.io/docs/api/company-basic-financials)
- [`GET /api/v1/stock/peers`](https://finnhub.io/docs/api/company-peers)
- [`GET /api/v1/news`](https://finnhub.io/docs/api/market-news) accepts `general`, `forex`, `crypto` and `merger`.
- [`GET /api/v1/company-news`](https://finnhub.io/docs/api/company-news)

The connector forwards these eight reads. It does not forward historical
candles, bulk downloads, WebSocket streams, writes or key, billing, member,
user or account management routes.

Each request, including the probe, uses one API call. The [free plan](https://finnhub.io/pricing)
allows 60 calls per minute. Finnhub also [limits](https://finnhub.io/docs/api/rate-limit)
all plans to 30 calls per second. Finnhub's [terms](https://finnhub.io/terms-of-service)
require written approval to use a personal-use plan for business.

## Verification

`GET /api/v1/search?q=AAPL` makes one read-only lookup with no premium
subscription or live quote required. Finnhub documents no cheaper key check.
The [Swagger definition](https://finnhub.io/static/swagger.json) and sample
for `SymbolLookup` match the probe: HTTP 200 with an integer `count`, a
`result` array and no `error` field.

Tested directly against `finnhub.io`.

- `GET /api/v1/search?q=AAPL` returned HTTP 401 (`invalid_api_key`) with a
  made-up key.
- **Not tested with a valid key.** The success assertions follow the
  documented response. There is no fixture.

## Icons

Both SVGs trace the [logo on Finnhub's site](https://finnhub.io/static/img/webp/finnhub-logo.webp).
`icon.svg` uses a green gradient sampled from the logo and `mark.svg` uses
`currentColor`. No licence for these assets was found. Finnhub's
[terms](https://finnhub.io/terms-of-service) do not grant trademark rights.
Confirm permission to ship the logo before merging.
