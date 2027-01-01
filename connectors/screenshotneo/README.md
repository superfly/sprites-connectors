# ScreenshotNeo community connector

## Docs

Create a key in the [dashboard](https://screenshotneo.com/app/keys/). Sprites uses
[bearer authentication](https://screenshotneo.com/docs/#auth) at `https://api.screenshotneo.com`.
[Signed links](https://screenshotneo.com/docs/#signed-links) work only for captures, so use a normal API key.

- [`GET /v1/schedules`](https://screenshotneo.com/docs/scheduled-screenshots/) lists scheduled pages. The probe needs no existing ID and takes no picture. The [OpenAPI response](https://screenshotneo.com/openapi.json) is an object with a `schedules` array, which can be empty. The probe also requires `error` to be absent.
- [`GET /v1/schedules/:id`](https://screenshotneo.com/docs/scheduled-screenshots/) reads one schedule and its last 100 pictures.
- [`GET /v1/jobs/:id`](https://screenshotneo.com/docs/#async) reads an async job's status and result.
- [`GET /v1/bulk/:id`](https://screenshotneo.com/docs/#bulk) reads batch progress and results, 100 jobs per page by default.

[Errors](https://screenshotneo.com/docs/#errors) include `error` and `message`.
Invalid and expired keys return 401. A 403 can indicate an IP restriction or
an unverified account, so the probe does not classify it as a bad key.
[Request limits](https://screenshotneo.com/docs/#limits) vary by plan. The connector
forwards `Retry-After` so callers know when to retry after a 429.

These reads spend no screenshot credits. Existing schedules count one screenshot
against the plan per clean capture; failures do not count. The connector excludes
single and bulk captures, schedule writes and deletes. It omits usage, billing,
keys, members, account management and MCP.

Schedule reads can expose workspace page URLs and configured webhook URLs.
[Stored files](https://screenshotneo.com/docs/#endpoints) need no key while
they are kept. Treat result links as private.

## Verification

On 2027-01-01, `scripts/probe.mjs` classified a made-up key as `invalid_api_key`.
Direct curl requests to all four routes with that key returned HTTP 401
`missing_or_invalid_key` without echoing the key. The connector and schema checks passed.

No real key was available. The probe's success assertions follow the documented
response and have not been tested with a real key. No fixture was recorded.

## Icons

`icon.svg` is [ScreenshotNeo's site icon](https://screenshotneo.com/icon.svg).
`mark.svg` uses the same frame and center square in `currentColor` without the
yellow background. The icons identify the ScreenshotNeo service. No licence
for redistribution of the icon was found in the vendor's published materials.
