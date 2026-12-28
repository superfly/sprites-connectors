# Gcore Managed DNS connector

## Docs

- [API tokens](https://docs.gcore.com/account-settings/api-tokens): in the
  [Customer Portal](https://portal.gcore.com), open Profile > API tokens >
  Create token and grant Managed DNS access. Leave unrelated products off
  where possible. Sprites sends
  `Authorization: APIKey <token>` to `https://api.gcore.com`.
- [`GET /dns/v2/zones`](https://docs.gcore.com/api-reference/dns/zones/list-of-zones)
  doubles as the probe. `?limit=1` requests the smallest positive page
  without requiring an existing zone or access to account details.
- [`GET /dns/v2/zones/:zone`](https://docs.gcore.com/api-reference/dns/zones/get-zone)
  reads settings by zone name, such as `example.com`.
- [`GET /dns/v2/zones/:zone/rrsets`](https://docs.gcore.com/api-reference/dns/rrsets/list-of-rrset)
  lists the zone's resource record sets.

Gcore's [roles guide](https://docs.gcore.com/account-settings/users/about-users)
says user roles do not restrict Managed DNS. The Sprites allowlist enforces
read-only access through the connector, even if the token can make changes
when used directly.

The [DNS OpenAPI spec](https://docs.gcore.com/api-reference/services_docs_mintlify_enriched/dns_api.yaml)
documents a 200 JSON object with integer `total_amount` and a `zones` array.
The probe accepts an empty array and requires `error` to be absent.

Gcore [limits API traffic](https://docs.gcore.com/api-reference/overview#rate-limits)
to 100 requests per second per IP address. [DNS plans](https://docs.gcore.com/dns/dns-packages)
price DNS traffic and health checks but list no separate fee for these API reads.

## Verification

Tested directly against `api.gcore.com`.

- `GET /dns/v2/zones?limit=1` returned HTTP 401 with a made-up token.
  `scripts/probe.mjs` classified it as `invalid_api_key`.
- **Not run with a real token.** The success assertions follow the documented
  response. No live 200 fixture was recorded.

## Icons

Both files use the first path of [Gcore's logo](https://gcore.com/assets/logos/gcore.svg),
without the wordmark. `icon.svg` keeps `#FF4C00`; `mark.svg` uses `currentColor`.
Gcore's [media kit](https://gcore.com/media-kit) offers the logo for media and
partnership materials and does not state a general redistribution licence.
The mark is a Gcore trademark used here to identify the service.
