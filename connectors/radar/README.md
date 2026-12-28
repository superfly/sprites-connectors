# Radar community connector

## Docs

- [Authentication](https://docs.radar.com/api/fundamentals#authentication): use a test or live secret key from [project Settings](https://dashboard.radar.com/settings). Send it in `Authorization` without a prefix.
- [`GET /v1/geofences`](https://docs.radar.com/api/geofences#list-geofences) lists geofences. The probe uses `limit=1`, the smallest page, and needs no existing geofence. It accepts an empty `geofences` array and requires `meta.code` 200, boolean `meta.hasMore` and no `meta.message`.
- [`GET /v1/geofences/:id`](https://docs.radar.com/api/geofences#get-a-geofence) reads one geofence by Radar `_id`.
- [Errors](https://docs.radar.com/api/fundamentals#errors) include `meta.code` and `meta.message`, plus `meta.param` for validation errors. Missing, invalid and publishable keys return 401. Both routes default to [10 requests per second](https://docs.radar.com/api/fundamentals#rate-limits). Back off on 429. The gateway forwards `X-Radar-Request-ID` for support.
- [Pricing](https://radar.com/pricing): each check or read makes one request and tracks no users. Radar does not publish a separate price for these reads. Check your contract for request charges.

The `:tag/:externalId` lookup pattern would also allow [`:id/users`](https://docs.radar.com/api/geofences#get-users-in-a-geofence), exposing user locations. Use the list filters `tag` and `externalId` instead. Geofence records can contain user ID restrictions. This read-only connector excludes writes, tracking, user data endpoints and all unrelated APIs, including key, billing, member and account management.

## Verification

On 2026-12-28, `node scripts/check-connectors.mjs radar` and ajv-cli 5 validation against `v1/schema.json` passed. With a made-up key, `scripts/probe.mjs` reported HTTP 401 `invalid_api_key`. Direct curl requests to both routes returned HTTP 401 with `{"meta":{"code":401,"message":"Unauthorized."}}`.

**Not run with a real key.** No Radar key was available. The assertions follow the [documented list response](https://docs.radar.com/api/fundamentals#pagination). No fixture was recorded.

## Icons

Both files use [Radar's favicon](https://radar.com/icon.svg). `icon.svg` uses its light-mode colors and `mark.svg` uses the arrow alone in `currentColor`. Radar trademark, used to identify the service; no licence claimed.
