# Tomorrow.io community connector

## Docs

- [Access Keys](https://docs.tomorrow.io/reference/api-authentication) shows the `apikey` header on `GET /v4/locations`. This keeps the [dashboard key](https://app.tomorrow.io/development/keys) out of URLs.
- [`GET /v4/locations`](https://docs.tomorrow.io/reference/get-locations) checks the key in one read without requesting weather data or requiring a known location ID. The key needs permission to list locations. An empty `data.locations` array passes.
- [`GET /v4/locations/:location_id`](https://docs.tomorrow.io/reference/get-locations-id)
- [`GET /v4/weather/realtime`](https://docs.tomorrow.io/reference/realtime-weather)
- [`GET /v4/weather/forecast`](https://docs.tomorrow.io/reference/weather-forecast)
- [`GET /v4/weather/history/recent`](https://docs.tomorrow.io/reference/weather-recent-history)

[Error Handling](https://docs.tomorrow.io/reference/api-errors) defines hard errors by
`code`, `type` and `message`. The probe rejects a top-level `code` but permits
`warnings`. Access Keys mentions 403, but the error reference and live response
agree on 401 for invalid keys. A 403 can mean a permission or plan restriction.

[Rate limits and tokens](https://docs.tomorrow.io/reference/rate-limiting) depend
on the plan and key. All endpoints are rate limited (429), including the probe.
Tomorrow.io [counts weather calls](https://support.tomorrow.io/hc/en-us/articles/5188003525908-How-an-API-Call-Is-Counted)
against the plan quota per endpoint and location. The docs do not specify a
separate charge for saved-location reads. The token-billed historical archive and
on-demand events endpoints are not forwarded.

The connector only reads weather and saved locations. It excludes location edits,
tags and alert configuration to prevent changes, and leaves out insights, events,
notifications, maps and custom timeline, route and historical queries to keep
the scope to these five reads. No key, billing, member, user or account management.

## Verification

On 2026-12-28, `node scripts/check-connectors.mjs tomorrow_io` and AJV 5
validation against `v1/schema.json` (draft 2020) passed.

- `scripts/probe.mjs` classified a made-up key as `invalid_api_key`. Direct curl
  requests to all five routes returned HTTP 401, code `401001` (`Invalid Auth`),
  without echoing the key. Missing and empty keys gave the same result on the probe.
- **Not run with a real key.** No key was available to record a fixture. The
  assertions follow the documented List Locations 200 response.

## Icons

[Tomorrow.io's logo icon](https://www.tomorrow.io/wp-content/uploads/2023/05/tio-logo-icon.svg)
uses `#17152E` in `icon.svg` and `currentColor` in `mark.svg`.
[Tomorrow.io's website terms](https://www.tomorrow.io/legal/website-terms-of-use)
reserve rights in its website icons and logos. No public licence was found for
this SVG. Confirm permission for catalog use before shipping it.
