# Nango

Community submission (`owner: community`), not submitted by Nango.

## Docs

- [Authentication](https://nango.dev/docs/reference/backend/http-api/authentication):
  `Authorization: Bearer <key>` at `https://api.nango.dev` (Nango Cloud only).
  In the [dashboard](https://app.nango.dev/), select an environment, then
  Environment Settings > API Keys > Create API Key > Custom.
- [Scopes](https://nango.dev/docs/reference/backend/http-api/api-keys#scopes):
  grant only `environment:integrations:list` and `environment:connections:list`.
  Omit the latter if connection inventory is unnecessary. `connections:read`
  is for individual lookups. **Avoid Full access and all `_credentials` scopes.**
  Nango says `list_credentials` can expose client secrets or OAuth tokens.
  The gateway matches paths, not query parameters, and cannot enforce scopes
  or redact responses. The probe does not detect an overprivileged key.
- Probe and route: [GET /integrations](https://nango.dev/docs/reference/backend/http-api/integration/list).
  A single metadata read needs no resource ID, runs no functions and avoids
  enumerating end users. A 200 must have a `data` array (possibly empty), a
  nonempty `unique_key` on each integration and no `error`.
- [GET /connections](https://nango.dev/docs/reference/backend/http-api/connections/list)
  lists connection IDs, providers, metadata, tags and errors. Tags can contain
  email addresses. The probe does not test this separate permission.
- Errors use `{"error":{"code":"...","message":"..."}}`. A bad key gives
  401, classified by default. A missing scope or an Account API key gives
  403, so the probe does not map 403 to an invalid key.
- [Rate limits](https://nango.dev/docs/reference/backend/http-api/rate-limits)
  apply per account. Sprites forwards `X-RateLimit-Limit`, `X-RateLimit-Remaining`,
  `X-RateLimit-Reset` (Unix time) and `Retry-After` (seconds on 429).
  [Pricing](https://nango.dev/pricing) lists no per-call fee for the probe or
  list requests. Its FAQ counts data sent from Nango to your backend as data
  transfer (10 GB a month free, then $0.50 per GB), so every response counts.
- Left out: individual integration and connection reads can return credentials.
  The proxy, tools, actions and syncs can call external services or change data;
  records expose synced content. Connect sessions, all writes, key, environment,
  account, billing and user management fall outside read-only inventory.

## Verification

On 2026-12-14 `node scripts/probe.mjs nango --key-env BOGUS` classified a
made-up key as `invalid_api_key` (HTTP 401). With the same key, curl returned
401 `invalid_secret_key_format` on both `GET /integrations` and `GET /connections`.
A made-up key in UUID form got 401 `unknown_account` on both routes and the
probe also classified it `invalid_api_key`. No real key was available. The
probe has not been run with a real key; the assertions follow the documented
response. `node scripts/check-connectors.mjs nango`
and the ajv draft 2020 schema check passed.

## Icons

From Nango's [brand page](https://nango.dev/brand) and
[asset archive](https://nango.dev/brand/nango-brand-assets.zip): `icon.svg` is
`nango-app-icon.svg` with namespaced IDs. `mark.svg` uses the matching compact
`nango-logo-dark.svg` with `currentColor` in place of black. Nango trademark,
used to identify the service; no licence claimed.
