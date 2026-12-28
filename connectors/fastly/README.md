# Fastly community connector

## Docs

Create a token in [Account > API tokens](https://manage.fastly.com/account/personal/tokens)
with [read-only access (`global:read`)](https://www.fastly.com/documentation/guides/organizations-and-accounts/account-members-and-permissions/managing-account-level-api-tokens/#token-scopes).
Sprites sends it in the [Fastly-Key header](https://www.fastly.com/documentation/reference/api/#authentication) to `https://api.fastly.com`.

| Route | Docs |
| --- | --- |
| `GET /service` | [List services](https://www.fastly.com/documentation/reference/api/services/service/) |
| `GET /service/:service_id/domain` | [List domains within a service](https://www.fastly.com/documentation/reference/api/services/service/) |
| `GET /service/:service_id/version` | [List versions](https://www.fastly.com/documentation/reference/api/services/version/) |
| `GET /stats/regions` | [Get region codes](https://www.fastly.com/documentation/reference/api/metrics-stats/historical-stats/) (probe) |
| `GET /stats/service/:service_id` | [Get historical stats for one service](https://www.fastly.com/documentation/reference/api/metrics-stats/historical-stats/) |

The connector excludes tokens, keys, billing, members, users and account administration.
It omits all writes, cache purges and version activation so a Sprite cannot change live traffic.
It also leaves out store contents, logging destinations and raw configuration that could expose secrets.

Fastly [limits reads](https://www.fastly.com/documentation/reference/api/#rate-limiting) to 6,000 requests per minute by default and returns 429 above the limit.
The gateway forwards `Fastly-RateLimit-Remaining` and `Fastly-RateLimit-Reset` when present.
[Fastly pricing](https://www.fastly.com/pricing/) lists no separate fee for these API reads.

`GET /stats/regions` returns a short list of region codes without reading customer traffic or requiring a service ID.
Unlike `GET /service`, it returns an object. It avoids relying on [KV Store](https://docs.fastly.com/products/edge-data-storage), a separately metered Compute product.
Fastly's [response model](https://github.com/fastly/fastly-py/blob/main/docs/HistoricalRegionsResponse.md) and [recorded 200 response](https://github.com/fastly/go-fastly/blob/main/fastly/fixtures/stats/regions.yaml) show `status: "success"`, a nonempty `data` list of region strings and `msg: null`.
The probe requires that status, nonempty text for each code and an absent or null `msg` because Fastly uses it for errors.

## Verification

On 2026-12-28:

- `node scripts/check-connectors.mjs fastly` and the AJV draft 2020 schema check passed.
- With a made-up token, `scripts/probe.mjs` reported HTTP 401 (`invalid_api_key`). Curl returned 401 with `{"msg":"Provided credentials are missing or invalid"}` on all five routes. The probe also returned 401 without a token.
- **Not run with a real Fastly token.** The assertions follow the documented response. All four passed against Fastly's Go client recording and rejected a copy with an error in `msg`. No live success fixture was recorded.

## Icons

The [Fastly mark from Simple Icons](https://github.com/simple-icons/simple-icons/blob/develop/icons/fastly.svg) is [CC0 1.0](https://github.com/simple-icons/simple-icons/blob/develop/LICENSE.md).
`icon.svg` uses `#FF282D` and `mark.svg` uses `currentColor`. Fastly's trademark is used to identify the service; no trademark licence is claimed.
