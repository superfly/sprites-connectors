# Chroma Cloud

Community submission (`owner: community`), not submitted by Chroma.

## Docs

- Authentication and base URL:
  https://docs.trychroma.com/reference/chroma-api/authentication/get-user-identity,
  https://api.trychroma.com/openapi.json,
  https://docs.trychroma.com/cloud/getting-started,
  https://docs.trychroma.com/docs/run-chroma/clients and
  https://docs.trychroma.com/docs/cli/login.
  Base URL `https://api.trychroma.com` (Chroma Cloud's default AWS US East
  `aws-us-east-1` endpoint). The OpenAPI `ApiKeyAuth` security scheme sends
  the API key in the `x-chroma-token` header (`auth: {"header": "x-chroma-token"}`).
  Users sign in at https://trychroma.com/login and create API keys (prefixed
  `ck-`) in the Chroma Cloud dashboard; keys can be scoped to a single
  database or to all databases on the team.
- Regions and other Chroma Cloud hosts:
  https://docs.trychroma.com/cloud/getting-started#regions lists a second
  region host, `https://europe-west1.gcp.trychroma.com` (`gcp-europe-west1`).
  Chroma Cloud also exposes the Embeddings API on `https://embed.trychroma.com`
  and the Sync API on `https://sync.trychroma.com`. A connector has one
  `base_url`, so this connector ships `https://api.trychroma.com` only and
  carries a "US region only" notice.
- Probe: `GET /api/v2/auth/identity`,
  https://docs.trychroma.com/reference/chroma-api/authentication/get-user-identity.
  Returns `GetUserIdentityResponse`: `{"user_id": "...", "tenant": "...", "databases": [...]}`.
  It is the cheapest authenticated call, requires no tenant or database ID,
  has no side effects and incurs no usage charge. (`GET /api/v2/tenants/:tenant/databases`
  needs a tenant ID and returns a top-level JSON array, so it cannot be the
  probe.) The probe asserts `tenant` is non-empty text, `databases` is a list,
  `user_id` is a string (`string` rather than `text` in case a team-scoped
  key returns an empty user ID) and `error` (from `ErrorResponse`) is absent.
  Missing, empty and invalid keys all return HTTP 401, so no `errors` rule is
  needed.
- Routes, each documented in https://api.trychroma.com/openapi.json and on
  https://docs.trychroma.com:

  | Route | Docs |
  | --- | --- |
  | `GET /api/v2/auth/identity` | [Get user identity](https://docs.trychroma.com/reference/chroma-api/authentication/get-user-identity) |
  | `GET /api/v2/healthcheck` | [Healthcheck](https://docs.trychroma.com/reference/chroma-api/system/healthcheck) |
  | `GET /api/v2/heartbeat` | [Heartbeat](https://docs.trychroma.com/reference/chroma-api/system/heartbeat) |
  | `GET /api/v2/pre-flight-checks` | [Pre-flight checks](https://docs.trychroma.com/reference/chroma-api/system/pre-flight-checks) |
  | `GET /api/v2/version` | [Get version](https://docs.trychroma.com/reference/chroma-api/system/get-version) |
  | `GET /api/v2/tenants/:tenant` | [Get tenant](https://docs.trychroma.com/reference/chroma-api/tenant/get-tenant) |
  | `GET /api/v2/tenants/:tenant/databases` | [List databases](https://docs.trychroma.com/reference/chroma-api/database/list-databases) |
  | `GET /api/v2/tenants/:tenant/databases/:database` | [Get database](https://docs.trychroma.com/reference/chroma-api/database/get-database) |
  | `GET /api/v2/tenants/:tenant/databases/:database/collections` | [List collections](https://docs.trychroma.com/reference/chroma-api/collection/list-collections) |
  | `POST /api/v2/tenants/:tenant/databases/:database/collections` | [Create collection](https://docs.trychroma.com/reference/chroma-api/collection/create-collection) |
  | `GET /api/v2/tenants/:tenant/databases/:database/collections_count` | [Get number of collections](https://docs.trychroma.com/reference/chroma-api/collection/get-number-of-collections) |
  | `GET /api/v2/tenants/:tenant/databases/:database/collections/:collection_id` | [Get collection](https://docs.trychroma.com/reference/chroma-api/collection/get-collection) |
  | `PUT /api/v2/tenants/:tenant/databases/:database/collections/:collection_id` | [Update collection](https://docs.trychroma.com/reference/chroma-api/collection/update-collection) |
  | `POST /api/v2/tenants/:tenant/databases/:database/collections/:collection_id/fork` | [Fork collection](https://docs.trychroma.com/api-reference/collection/fork-collection) |
  | `GET /api/v2/tenants/:tenant/databases/:database/collections/:collection_id/count` | [Get number of records](https://docs.trychroma.com/reference/chroma-api/record/get-number-of-records) |
  | `GET /api/v2/tenants/:tenant/databases/:database/collections/:collection_id/indexing_status` | [Get indexing status](https://docs.trychroma.com/reference/chroma-api/record/get-indexing-status) |
  | `POST /api/v2/tenants/:tenant/databases/:database/collections/:collection_id/get` | [Get records](https://docs.trychroma.com/reference/chroma-api/record/get-records) |
  | `POST /api/v2/tenants/:tenant/databases/:database/collections/:collection_id/query` | [Query collection](https://docs.trychroma.com/reference/chroma-api/record/query-collection) |
  | `POST /api/v2/tenants/:tenant/databases/:database/collections/:collection_id/search` | [Search records](https://docs.trychroma.com/reference/chroma-api/record/search-records) |
  | `POST /api/v2/tenants/:tenant/databases/:database/collections/:collection_id/add` | [Add records](https://docs.trychroma.com/reference/chroma-api/record/add-records) |
  | `POST /api/v2/tenants/:tenant/databases/:database/collections/:collection_id/update` | [Update records](https://docs.trychroma.com/reference/chroma-api/record/update-records) |
  | `POST /api/v2/tenants/:tenant/databases/:database/collections/:collection_id/upsert` | [Upsert records](https://docs.trychroma.com/reference/chroma-api/record/upsert-records) |

  Collection names may contain dots as well as letters, digits, dashes and
  underscores (https://docs.trychroma.com/docs/collections/manage-collections),
  and `GET .../collections/:collection_id` looks up a collection by its name
  (Chroma's OpenAPI summary says "by ID or name", but the server handler
  queries by collection `name` only; UUID lookup is the unforwarded
  `collections/by-id/:collection_id` route). `path_param` therefore adds `.`
  (`\A[A-Za-z0-9._-]+\z`); the gateway's path safety check still blocks `.`,
  `..` and encoded dots or slashes. Record routes,
  `PUT .../collections/:collection_id` and `POST .../fork` require a
  collection UUIDv4.
- Pricing and quotas:
  https://docs.trychroma.com/cloud/pricing and
  https://docs.trychroma.com/cloud/quotas-limits.
  New accounts receive $5 in free credits. Writes (`add`, `update`, `upsert`)
  cost $2.50 per logical GiB; reads (`count`, `get`, `query`, `search`;
  Chroma's frontend meters `count` as a read alongside `get`, `query` and
  `search`) cost $0.0075 per TiB queried plus $0.09 per GiB returned (each
  metadata predicate adds an additional query unit, and full-text and regex
  filters count as `N - 2` additional query units for an `N`-character
  pattern); storage costs $0.33 per GiB-month prorated hourly; collection
  forks cost $0.03 per fork request (copy-on-write, 256 fork edges per root
  tree; deleted forks still count).
  Quotas include 300 records per write, 300 results per query, 4,096 max
  embedding dimensions, 16,384 bytes max document size, 10 concurrent reads
  and 10 concurrent writes per collection. No forwarded endpoint takes a
  server-side timeout parameter, and vector/metadata queries are interactive
  calls well below the gateway's 120-second header timeout.
- Errors and headers: `ErrorResponse` is `{"error": "...", "message": "..."}`.
  Live responses include `chroma-trace-id`, which is forwarded alongside
  `retry-after`. Bad or missing credentials return 401 `ChromaError`
  (`Permission denied.`). Missing collections return 404 `NotFoundError`,
  non-UUID collection IDs on record routes return 400 `InvalidArgumentError`,
  and malformed JSON bodies return 422 `ChromaError`.
- Left out on purpose:
  - Destructive routes: `POST /api/v2/reset` (resets the database; returns
    403 on Cloud), `DELETE /api/v2/tenants/:tenant/databases/:database`
    (deletes an entire database),
    `DELETE /api/v2/tenants/:tenant/databases/:database/collections/:collection_id`
    (deletes a collection and all its records, while keeping its fork edge
    against the 256-edge quota), and
    `POST /api/v2/tenants/:tenant/databases/:database/collections/:collection_id/delete`
    (deletes records by ID or metadata `where` filter, where a broad filter
    can wipe a collection).
  - Tenant and database administration: `POST /api/v2/tenants`,
    `PATCH /api/v2/tenants/:tenant_name` and
    `POST /api/v2/tenants/:tenant/databases`. Users create databases in the
    Chroma Cloud dashboard and scope API keys to them.
  - Attached functions (`POST .../functions/attach`,
    `GET .../functions/:function_name`,
    `POST .../attached_functions/:name/detach`,
    `POST .../attached_functions/:name/add_input`): async server-side
    triggers that write into output collections.
  - OpenAPI-only routes without API reference pages on `docs.trychroma.com`:
    `GET .../databases_count`, `GET .../databases/by-id/:database_id`,
    `POST .../databases/batch/get`, `GET .../collections/by-id/:collection_id`,
    `GET .../collections/:collection_id/fork_count`,
    `POST .../conditional/get` and `POST .../conditional/commit`.
  - Other Chroma Cloud hosts: EU region (`europe-west1.gcp.trychroma.com`),
    Sync API (`sync.trychroma.com`) and Embeddings API (`embed.trychroma.com`).

## Verification

On 2026-12-10:

- `BOGUS=not-a-real-key node scripts/probe.mjs chroma_cloud --key-env BOGUS`
  and `BOGUS=ck-not-a-real-key node scripts/probe.mjs chroma_cloud --key-env BOGUS`
  both returned HTTP 401 `{"error":"ChromaError","message":"Permission denied."}`
  and were classified `invalid_api_key`. `GET /api/v2/auth/identity` with no
  `x-chroma-token` header and with an empty `x-chroma-token: ` header returned
  the same 401.
- Every allowed route was checked against `https://api.trychroma.com` with
  `x-chroma-token: not-a-real-key` and valid JSON request bodies where
  applicable:
  - System routes (`healthcheck`, `heartbeat`, `pre-flight-checks`,
    `version`) are unauthenticated and answered 200.
  - `GET /api/v2/auth/identity`, `GET /api/v2/tenants/:tenant`,
    `GET /api/v2/tenants/:tenant/databases`,
    `GET /api/v2/tenants/:tenant/databases/:database`,
    `GET`/`POST .../collections`, `GET .../collections_count`,
    `GET .../collections/:collection_id` and `POST .../fork` answered 401
    `{"error":"ChromaError","message":"Permission denied."}`.
  - `PUT .../collections/:collection_id` and the collection-scoped record
    routes (`count`, `indexing_status`, `get`, `query`, `search`, `add`,
    `update`, `upsert`) deserialize the JSON body and look up the collection
    UUID before auth: with a placeholder UUIDv4 and valid example JSON they
    answered 404 `{"error":"NotFoundError","message":"Grpc error: ... collection not found"}`
    (zero 422 deserialization errors), with a non-UUID collection ID they
    answered 400 `InvalidArgumentError`, and with the wrong HTTP method each
    answered 405. As a control, unknown paths (`/api/v2/nonexistent` and
    `.../collections/<uuid>/nonexistent`) answered 404 with an empty body.
- **The probe has not been run with a real Chroma Cloud API key.** No key was
  available in the environment, so no fixture is recorded and the `expect`
  assertions follow the documented `GetUserIdentityResponse` schema.
- `node scripts/check-connectors.mjs chroma_cloud`,
  `node scripts/check-connectors.mjs` (full repository) and the `ajv-cli`
  schema check pass.

Open for a reviewer:

- Run `scripts/probe.mjs chroma_cloud` once with a real Chroma Cloud API key
  (ideally both a single-database key and a team-wide key) to confirm
  `GetUserIdentityResponse` satisfies all four `expect` assertions.
- Decide whether `POST .../collections/:collection_id/delete` (record
  deletion) should stay excluded or be added.

## Icons

Chroma publishes no standalone brand kit page. Both icons are the overlapping-circles
mark from the official logos in the `chroma-core/chroma` repository
(Apache-2.0 for the repository):

- `icon.svg`: the three coloured mark paths (`#327EFF`, `#FFDE2D`, `#FF6446`)
  from https://github.com/chroma-core/chroma/blob/main/docs/mintlify/images/light-logo.svg,
  dropping the wordmark path and luminance mask and framing the mark in a
  centred square `viewBox="0 -0.646 3.877 3.877"`.
- `mark.svg`: the three monochrome outline mark paths from
  https://github.com/chroma-core/chroma/blob/main/docs/mintlify/images/dark-logo.svg,
  dropping the wordmark path and luminance mask, replacing `white` with
  `currentColor`, and framing the mark in a centred square
  `viewBox="0 -0.67 3.887 3.887"`.

The logo is Chroma's trademark, used here to identify the service; no licence
is claimed.
