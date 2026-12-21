# Statsig community connector

## Docs

- [Console API authentication and rate limits](https://docs.statsig.com/console-api/introduction). Sprites sends the key in `STATSIG-API-KEY` to `https://statsigapi.net`. The version header is optional.
- [Console API keys](https://docs.statsig.com/access-management/api-keys#console-api-keys) come from [Project Settings](https://console.statsig.com/api_keys). Where available, use a Personal Console API key from a [Read-Only project role](https://docs.statsig.com/access-management/projects#roles); personal keys inherit the role's permissions.
- [`GET /console/v1/gates`](https://docs.statsig.com/api-reference/gates/list-gates) doubles as the probe. `?limit=1` requests the smallest positive page without needing an existing gate ID.
- [`GET /console/v1/gates/:id`](https://docs.statsig.com/api-reference/gates/read-gate)
- [`GET /console/v1/dynamic_configs`](https://docs.statsig.com/api-reference/dynamic-configs/list-dynamic-configs)
- [`GET /console/v1/dynamic_configs/:id`](https://docs.statsig.com/api-reference/dynamic-configs/get-dynamic-config)
- [`GET /console/v1/experiments`](https://docs.statsig.com/api-reference/experiments/list-experiments)

The [OpenAPI spec](https://api.statsig.com/openapi/20240601.json) allows letters,
digits, underscores, hyphens and dots in gate and dynamic config IDs.

List Gates returns a `message` on both success and failure. The documented
403 has `status: 403` and `message: "Forbidden resource"`, so the probe checks
that top-level `status` is absent. A 403 need not mean the key is invalid.
Statsig documents a quota for mutations and burst protection. On 429, reduce
concurrency and retry with exponential backoff and jitter.

These reads do not evaluate flags or log [metered events](https://www.statsig.com/pricing).
The connector excludes writes to prevent rollout changes, and omits keys,
billing, users, members and account settings because inspection needs none of them.
Experiments are list-only: in the [OpenAPI spec](https://api.statsig.com/openapi/20240601.json),
`/experiments/:id` would also match `assignment_sources`, `entity_properties`
and `qualifying_events`.

## Verification

On 2026-12-21, the connector and AJV schema checks passed. With a made-up
key, `scripts/probe.mjs` reported HTTP 401 (`invalid_api_key`). Direct curl
requests to all five routes returned 401 with plain text `Unauthorized`.

No real Console API key was available, so the probe has not run with a real
key and there is no fixture. The assertions follow the documented response.
The repository's evaluator accepted the OpenAPI 200 example and a variant
with an empty `data` array, and rejected one with `status: 403`.

## Icons

Both icons use the symbol from [Statsig's logo](https://www.statsig.com/images/statsig_full.svg).
`icon.svg` keeps `#1B2528`; `mark.svg` uses `currentColor`.
Statsig trademark, used to identify the service; no licence claimed.
