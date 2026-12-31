# Radar community connector

## Docs

- [Authentication](https://docs.radar.com/api/fundamentals#authentication): use a test or live secret key from [project Settings](https://dashboard.radar.com/settings). Sprites sends it in `Authorization` without a prefix to `https://api.radar.io`.
- [`GET /v1/geofences`](https://docs.radar.com/api/geofences#list-geofences) lists geofences. The probe uses `limit=1`, the smallest page, and works without an existing geofence.
- [`GET /v1/geofences/:id`](https://docs.radar.com/api/geofences#get-a-geofence) reads one geofence by its alphanumeric Radar `_id`.
- [Rate limits](https://docs.radar.com/api/fundamentals#rate-limits) default to 10 requests per second for both routes. Sprites forwards [`X-Radar-Request-ID`](https://docs.radar.com/api/fundamentals#request-ids) for support.
- [Pricing](https://radar.com/pricing): each check or read makes one request and tracks no users. Radar does not publish a separate rate or credit cost for these reads. Check your contract for charges.

Use the list filters `tag` and `externalId` for lookups by external ID. The connector omits the two-segment lookup pattern to keep [users in a geofence](https://docs.radar.com/api/geofences#get-users-in-a-geofence) out of scope. Geofence records can still include metadata, user IDs and IP address restrictions.

## Verification

Tested directly against `api.radar.io`.

- `GET /v1/geofences?limit=1` returned HTTP 401 (`invalid_api_key`) with a made-up key.
- **Not run with a real key.** The probe checks the [documented list response](https://docs.radar.com/api/geofences#list-geofences): `meta.code` 200, boolean `meta.hasMore`, a possibly empty `geofences` array and no `meta.message`.

## Icons

Both files use [Radar's favicon](https://radar.com/icon.svg). `icon.svg` uses its light-mode colors and `mark.svg` uses the arrow alone in `currentColor`. The mark belongs to Radar. No redistribution licence was found, and [Radar's Terms of Use, §2(h)](https://radar.com/terms) do not grant logo permission. Confirm written permission from Radar before shipping these assets.
