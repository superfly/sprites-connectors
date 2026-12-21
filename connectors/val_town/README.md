# Val Town connector

## Docs

- [Authentication](https://docs.val.town/reference/api/authentication): create an
  expiring token at [API Tokens](https://www.val.town/settings/api). Sprites sends
  `Authorization: Bearer <token>` to `https://api.val.town`. Val Town's [scope notes](https://docs.val.town/reference/api/oauth#scope-naming-caveats)
  distinguish current vals from legacy `val` scopes and describe a bundled
  read/write permission for current vals. The gateway forwards only the GET below.
- [`GET /v2/me/vals`](https://docs.val.town/openapi/#tag/me) (beta, `meVals2`)
  lists the caller's vals, including private metadata. The probe requests the
  smallest page (`offset=0&limit=1`) allowed by the [OpenAPI schema](https://api.val.town/openapi.json).
- [Rate limits](https://www.val.town/limits) for authenticated requests vary by
  plan. The connector forwards the three `X-RateLimit-*` headers seen on 401.
- [Shutdown and billing](https://blog.val.town/winding-down): Val Town paused
  billing and will shut down on January 10, 2027. Existing users can list their
  vals before [migrating](https://docs.val.town/migration).

The inventory needs no source files, storage, logs, email or environment
variables. The connector does not forward account, user, membership, billing
or token management routes. The probe reads one val at most and avoids the
account profile (`GET /v1/me`). The general vals list (`GET /v2/vals`) can
succeed with a bad token, so it cannot check the key.

## Verification

Tested directly against `api.val.town` on 2026-12-21.

- `GET /v2/me/vals` returned HTTP 401 for both the probe and the 100-item
  example with a made-up token. The probe classified it as `invalid_api_key`.
- **Not run with a real token.** The expected `data` array and `links.self`
  follow the schema. Confirm the minimum token permissions and HTTP 200 with an
  existing account.

## Icons

`icon.svg` uses the black-on-white mark from [Val Town's brand page](https://www.val.town/brand).
`mark.svg` uses the same mark in `currentColor` without the white background.
Val Town permits use of these brand assets to refer to the service.
