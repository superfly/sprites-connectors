# Fastly community connector

## Docs

- [API host and authentication](https://www.fastly.com/documentation/reference/api/#authentication): `Fastly-Key` at `https://api.fastly.com`.
  Create a [user token](https://www.fastly.com/documentation/guides/organizations-and-accounts/personal-user-profiles/managing-your-personal-api-tokens/#creating-a-user-token)
  with `global:read` and limit it to the services the Sprite needs.
- [`GET /stats/regions`](https://www.fastly.com/documentation/reference/api/metrics-stats/historical-stats/#get-regions) checks the token without reading customer traffic or requiring a service ID.
- [`GET /service`](https://www.fastly.com/documentation/reference/api/services/service/#list-services)
- [`GET /service/:service_id/domain`](https://www.fastly.com/documentation/reference/api/services/service/#list-service-domains)
- [`GET /service/:service_id/version`](https://www.fastly.com/documentation/reference/api/services/version/)
- [`GET /stats/service/:service_id`](https://www.fastly.com/documentation/reference/api/metrics-stats/historical-stats/#get-hist-stats-service)

Fastly's [API collection](https://www.fastly.com/documentation/downloads/fastly.collection.json)
documents Engineer permissions or higher for listing services and domains.
The stats route also accepts Next-Gen WAF workspace IDs if the token has access.

[Fastly pricing](https://www.fastly.com/pricing/) lists no separate charge for the probe or these API reads.
Fastly [limits reads](https://www.fastly.com/documentation/reference/api/#rate-limiting)
to 6,000 requests per minute by default. The gateway forwards both rate-limit headers when present.

## Verification

Tested directly against `api.fastly.com`.

- `GET /stats/regions` returned HTTP 401 (`invalid_api_key`) with a made-up token.
- All four assertions passed on the 200 response in Fastly's API collection.
  They rejected the same response with an error in `msg`.
- **Not run with a real Fastly token.** A live check still needs a `global:read` token restricted to a test service.

## Icons

Both icons use the [Fastly mark from Simple Icons](https://github.com/simple-icons/simple-icons/blob/develop/icons/fastly.svg)
([CC0 1.0](https://github.com/simple-icons/simple-icons/blob/develop/LICENSE.md) for the SVG).
`icon.svg` uses `#FF282D` and `mark.svg` uses `currentColor`.
The mark is Fastly's trademark; see [Fastly's brand guidelines](https://brand.fastly.com/#Logo).
