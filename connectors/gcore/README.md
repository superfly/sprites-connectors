# Gcore

## Docs

- [API tokens](https://docs.gcore.com/account-settings/api-tokens): in the
  [Customer Portal](https://portal.gcore.com), open Profile > API tokens >
  Create token and grant Managed DNS read access. Sprites sends
  `Authorization: APIKey <token>` to `https://api.gcore.com`.
- [`GET /dns/v2/zones`](https://docs.gcore.com/api-reference/dns/zones/list-of-zones)
  doubles as the probe. `?limit=1` requests the smallest positive page
  without requiring an existing zone or access to account details.
- [`GET /dns/v2/zones/:zone`](https://docs.gcore.com/api-reference/dns/zones/get-zone)
  reads settings by zone name, such as `example.com`.
- [`GET /dns/v2/zones/:zone/rrsets`](https://docs.gcore.com/api-reference/dns/rrsets/list-of-rrset)
  lists the zone's resource record sets.

The [DNS OpenAPI spec](https://docs.gcore.com/api-reference/services_docs_mintlify_enriched/dns_api.yaml)
documents a 200 JSON object with integer `total_amount` and a `zones` array.
The probe accepts an empty array and requires `error` to be absent. The spec
lists an `error` header for 400. Invalid tokens returned 401 with a plain-text
body, so the default status rule suffices.

Gcore [limits API traffic](https://docs.gcore.com/api-reference/overview#rate-limits)
to 100 requests per second per IP address. [DNS plans](https://docs.gcore.com/dns/dns-packages)
price DNS traffic and health checks but list no separate fee for these API reads.

The connector only inspects DNS configuration. It excludes writes, imports,
deletes and DNSSEC changes to avoid disrupting service. It needs no zone
exports, lookups, account or billing data, user or token management, or other
Gcore products.

## Verification

On 2026-12-28, `node scripts/check-connectors.mjs gcore` and ajv-cli 5
validation against `v1/schema.json` passed. With a made-up token,
`scripts/probe.mjs` reported HTTP 401 `invalid_api_key`. Direct curl requests
to all three routes returned 401 with `Content-Type: text/plain` and
`{"error":"invalid or expired permanent token"}`. None echoed the token.

**Not run with a real token.** The success assertions follow the documented
response. No live 200 fixture was recorded.

## Icons

Both files use the first path of [Gcore's logo](https://gcore.com/assets/logos/gcore.svg),
without the wordmark. `icon.svg` keeps `#FF4C00`; `mark.svg` uses `currentColor`.
Gcore trademark, used to identify the service; no licence claimed.
