# incident.io

Community submission (`owner: community`), not submitted by incident.io.

## Docs

- [Authentication](https://docs.incident.io/api-reference/introduction#authentication):
  Sprites sends `Authorization: Bearer <key>` to `https://api.incident.io`.
  Create a key under [Settings → API keys](https://app.incident.io/~/settings/api-keys).
  Choose only the [read permissions](https://docs.incident.io/admin/api-keys)
  the Sprite needs. View all incident data includes private incidents.
- Probe: [Show Identity](https://docs.incident.io/api-reference/utilities-v1/show-identity)
  (`GET /v1/identity`). Any key can read its own identity without loading
  incident data or changing anything. On HTTP 200 the probe requires an
  `identity` object with a non-empty `name`, a `roles` array (which can be
  empty) and no top-level `errors`. Success does not prove access to other routes.
- [Errors](https://docs.incident.io/api-reference/introduction#errors) include
  `type`, `status`, `request_id` and an `errors` array of codes and messages.
  The default 401 classification handles bad keys. A 403 means the key lacks
  access to a resource, so the probe needs no custom error rules.
- [Rate limits](https://docs.incident.io/api-reference/introduction#rate-limits):
  1,200 requests per minute per key by default, 60 per minute for listing
  incidents. The gateway forwards `X-RateLimit-Limit`, `X-RateLimit-Remaining`,
  `X-RateLimit-Used`, `X-RateLimit-Reset` and `Retry-After` (seconds on 429).
  The [pricing page](https://incident.io/pricing) lists no per-call fee for
  the check or these reads, and includes API & Webhooks on the Team, Pro and
  Enterprise plans but not Basic.

| Route | Docs |
| --- | --- |
| `GET /v1/identity` | [Show identity](https://docs.incident.io/api-reference/utilities-v1/show-identity) |
| `GET /v2/incidents` | [List incidents](https://docs.incident.io/api-reference/incidents-v2/list) |
| `GET /v2/incidents/:id` | [Show incident](https://docs.incident.io/api-reference/incidents-v2/show) |
| `GET /v2/incident_updates` | [List incident updates](https://docs.incident.io/api-reference/incident-updates-v2/list) |
| `GET /v1/severities` | [List severities](https://docs.incident.io/api-reference/severities-v1/list) |
| `GET /v1/severities/:id` | [Show severity](https://docs.incident.io/api-reference/severities-v1/show) |
| `GET /v2/alerts` | [List alerts](https://docs.incident.io/api-reference/alerts-v2/list) |
| `GET /v2/alerts/:id` | [Show alert](https://docs.incident.io/api-reference/alerts-v2/show) |
| `GET /v2/schedules` | [List schedules](https://docs.incident.io/api-reference/schedules-v2/list) |
| `GET /v2/schedules/:id` | [Show schedule](https://docs.incident.io/api-reference/schedules-v2/show) |
| `GET /v2/schedule_entries` | [List schedule entries](https://docs.incident.io/api-reference/schedule-entries-v2/list) |
| `GET /v3/catalog_types` | [List catalog types](https://docs.incident.io/api-reference/catalog-types-v3/list-types) |
| `GET /v3/catalog_entries` | [List catalog entries](https://docs.incident.io/api-reference/catalog-entries-v3/list-entries) |
| `GET /v3/catalog_entries/:id` | [Show catalog entry](https://docs.incident.io/api-reference/catalog-entries-v3/show-entry) |

List schedules to get `schedule_id` for schedule entries. List catalog types
to get `catalog_type_id` for catalog entries. Use v3 for the catalog because
[v2 is deprecated](https://docs.incident.io/api-reference/catalog-v2/list).

Not forwarded: key management (including rotation), billing, accounts,
memberships, users and roles. All writes are excluded so a Sprite cannot
change live incidents, schedules or catalog data, or [send alert events](https://docs.incident.io/api-reference/alert-events-v2/create)
that could page responders.

## Verification

On 2026-12-14 `node scripts/check-connectors.mjs incident_io` and the ajv
Draft 2020 schema check passed. With a made-up key,
`node scripts/probe.mjs incident_io --key-env BOGUS` classified HTTP 401
`authentication_error` (`access_token_invalid`) as `invalid_api_key`.
All 14 GET routes returned 401 to curl with that key and valid query parameters.
The alert and catalog entry lists returned 422 `missing_field` without
`page_size`, so both examples supply it explicitly.

The probe has not been run with a real key. The assertions follow the
documented 200 response. No fixture was recorded.

## Icons

Both files use the [Alarmalade icon](https://incident.io/brand/resources/icon-alarmalade.svg)
from the [incident.io brand page](https://incident.io/brand), without the
redundant rectangular clip. `icon.svg` retains `#F25533`; `mark.svg` uses
`currentColor`. The logo is incident.io's trademark, used to identify the
service; no licence claimed.
