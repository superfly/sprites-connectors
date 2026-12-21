# Val Town

Val Town [has paused billing and closes on January 10, 2027](https://blog.val.town/winding-down).
Existing users can inventory their vals before [migrating](https://docs.val.town/migration).

## Docs

- [Authentication](https://docs.val.town/reference/api/authentication): create a
  read-only token at [API Tokens](https://www.val.town/settings/api). Sprites sends
  `Authorization: Bearer <token>` to `https://api.val.town`.
- [`GET /v2/me/vals`](https://docs.val.town/openapi/#tag/me) (beta, `meVals2`)
  lists the caller's vals. The [OpenAPI schema](https://api.val.town/openapi.json)
  requires `offset` and `limit` (1–100). The probe requests `offset=0&limit=1`,
  the smallest page. A 200 must include a `data` array (possibly empty) and a
  `links` object with a nonempty `self` URL. `error` must be absent.
- Rate limits: the API returned `X-RateLimit-Limit: 5000`, `X-RateLimit-Remaining`
  and `X-RateLimit-Reset` on 401. The connector forwards all three. The spec
  does not promise a particular limit or window for authenticated calls.

The inventory needs no writes, source files, storage, logs, email or environment
variables. Account, user, membership, billing and token management are out of
scope. `GET /v1/me` reads account information. Public val, branch and file
reads can succeed without a valid token, so they cannot verify the key.

## Verification

On 2026-12-21, `node scripts/check-connectors.mjs val_town` and AJV draft 2020
validation passed. With a made-up token, `scripts/probe.mjs` reported HTTP 401
(`invalid_api_key`). Direct curl requests for both the probe and the 100-item
example returned 401 `{"error":"Unauthorized"}`. Missing and empty tokens also
returned 401 on the probe. No custom error rule is needed.

**Not run with a real token.** The success assertions follow the documented
response. A reviewer with an existing account should confirm the minimum read
scopes and the 200 response.

## Icons

`icon.svg` is [Val Town's favicon](https://www.val.town/favicon.svg).
`mark.svg` uses its black path in `currentColor` without the white outline.
Val Town trademark, used to identify the service; no licence claimed.
