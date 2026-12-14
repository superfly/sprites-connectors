# Honeycomb

Community submission (`owner: community`), not submitted by Honeycomb.

## Docs

Sprites sends the [Configuration Key token](https://docs.honeycomb.io/api/authentication)
in `X-Honeycomb-Team` to `https://api.honeycomb.io` (US only). EU teams use
`api.eu1.honeycomb.io`, a separate origin. A Team Owner can [create the key](https://docs.honeycomb.io/configure/environments/manage-api-keys)
under Environments > Manage Environments > select the environment > API Keys >
Configuration. Copy the Token, not the Key ID.

Each group of routes needs one key permission, per the API reference:
datasets need Create Datasets, queries need Manage Queries and Columns, query
results also need Run Queries, and markers, boards, triggers and SLOs need
Manage Markers, Manage Public Boards, Manage Triggers and Manage SLOs.
`GET /1/auth` needs none.

| Route | Docs |
| --- | --- |
| `GET /1/auth` | [List authorizations](https://docs.honeycomb.io/api/auth) |
| `GET /1/datasets` | [List datasets](https://docs.honeycomb.io/api/datasets/list-all-datasets) |
| `GET /1/datasets/:dataset` | [Get a dataset](https://docs.honeycomb.io/api/datasets/get-a-dataset) |
| `POST /1/queries/:dataset` | [Create a query](https://docs.honeycomb.io/api/queries/create-a-query) |
| `GET /1/queries/:dataset/:query_id` | [Get a query](https://docs.honeycomb.io/api/queries/get-a-query) |
| `POST /1/query_results/:dataset` | [Create a query result](https://docs.honeycomb.io/api/query-data/create-a-query-result) |
| `GET /1/query_results/:dataset/:result_id` | [Get a query result](https://docs.honeycomb.io/api/query-data/get-query-result) |
| `GET /1/markers/:dataset` | [List markers](https://docs.honeycomb.io/api/markers/list-all-markers) |
| `GET /1/boards` | [List boards](https://docs.honeycomb.io/api/boards/list-all-boards) |
| `GET /1/boards/:board_id` | [Get a board](https://docs.honeycomb.io/api/boards/get-a-board) |
| `GET /1/triggers/:dataset` | [List triggers](https://docs.honeycomb.io/api/triggers/list-all-triggers) |
| `GET /1/triggers/:dataset/:trigger_id` | [Get a trigger](https://docs.honeycomb.io/api/triggers/get-a-trigger) |
| `GET /1/slos/:dataset` | [List SLOs](https://docs.honeycomb.io/api/slos/get-all-slos) |
| `GET /1/slos/:dataset/:slo_id` | [Get an SLO](https://docs.honeycomb.io/api/slos/get-an-slo) |

Not forwarded: event ingestion (billable), dataset and dashboard changes,
marker writes, alert configuration, recipients, SLO changes and all deletes.
The two POSTs only define and run queries. No billing, account, member or key
management. All v2 routes, including teams, environments, groups and users,
are out of scope: Management Keys need a key ID and secret.

[Pricing](https://www.honeycomb.io/pricing) lists no per-request fee for the
probe or these routes. The [Query Data API](https://docs.honeycomb.io/api/openapi-public.yaml)
requires Enterprise. The [SLO API](https://docs.honeycomb.io/api/slos/get-all-slos)
requires Pro or Enterprise: other teams cannot grant Manage SLOs, and a key
without it gets 401 on the SLO routes. Manage Queries and Columns plus Run
Queries grants access to **every dataset in the environment**, even those restricted in the UI.
Query creation validates the definition. Creating a result runs it asynchronously
over data from the last seven days, with a 10-second execution limit. Poll by
result ID until `complete` is true. A failed run also returns 200, with
`complete: true` and an `error` field in place of `data`. Honeycomb limits
result creation to 10/minute or 1/minute with relational fields.

Sprites forwards [rate limit headers](https://docs.honeycomb.io/api/rate-limit)
`RateLimit`, `RateLimit-Policy` and `Retry-After` when present. Wait on 429.

The [probe](https://docs.honeycomb.io/api/auth), `GET /1/auth`, reads only key
metadata, including the public ID and team name. It needs no resource permission,
runs no query and changes nothing. A 200 must contain a non-empty `id`,
`type: configuration`, objects for `api_key_access`, `environment` and `team`,
and no `error`. This rejects Ingest Keys even though Honeycomb returns 200 for
them. Classic keys may have empty environment names and slugs.

[V1 errors](https://docs.honeycomb.io/api/errors) include `status`, `type`,
`title`, `error` and sometimes `detail`. A bad key returns 401, which needs no
custom rule. A 403 can indicate insufficient permissions.

## Verification

On 2026-12-14, `node scripts/probe.mjs honeycomb --key-env BOGUS` with a made-up
key returned HTTP 401 (`title` and `error`: `Unknown API key`), classified as
`invalid_api_key`. Curl returned 401 on all 14 method/path pairs with that same
key. **The probe has not been run with a real key.** No key was available, so
the assertions follow the documented response and there is no live fixture.
`node scripts/check-connectors.mjs honeycomb` and the AJV draft 2020 schema
check passed.

## Icons

The four hexagons come from [Honeycomb's documentation logo](https://mintcdn.com/honeycomb/TYbxiKcJ1fL3Sm5n/_assets/logos/light.svg),
cropped to remove the wordmark. `icon.svg` keeps the original colors and
`mark.svg` uses `currentColor`. Honeycomb trademark, used to identify the
service; no licence claimed.
