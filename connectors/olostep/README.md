# Olostep community connector

Find companies by headcount and location or professionals by role, employer
and experience. Unlike a page search or browser session, Olostep's
[people and company search](https://docs.olostep.com/features/search#people-and-company-search)
turns a description in any language into filters, lets explicit fields override
them and returns the applied filters alongside up to 25 profiles in one call.
For example, describe a role, pin the location to Chicago, then check
`result.parameters` before using the LinkedIn URLs in `result.people`.
No profile scraping or follow-up job is required.

## Docs

- [Authentication](https://docs.olostep.com/get-started/authentication): generate a key in the [dashboard](https://www.olostep.com/dashboard/). Sprites sends `Authorization: Bearer <key>` to `https://api.olostep.com`.
- [`POST /v1/searches`](https://docs.olostep.com/api-reference/searches/create) returns `result.people` or `result.companies` inline. Both examples set `zero_data_retention: true` so Olostep keeps the search ID and time but redacts the query and does not store results.
- [`GET /v1/files`](https://docs.olostep.com/api-reference/files/list) checks the key with `?purpose=batch`. It starts no job and has no documented credit charge.

**Any connected Sprite can omit the filter and list all completed team filenames
and metadata.** The route does not return file contents. Olostep's
[free credit check](https://docs.olostep.com/api-reference/billing/credits-info)
would expose subscription and billing details, so the connector excludes it.

The gateway checks methods and paths, not request bodies. Custom requests can
store results or run web searches with optional page content. [Search pricing](https://docs.olostep.com/features/search)
is 40 credits for a people or company search with matches and 0 without.
Web searches cost 15 credits plus any page scrapes, typically 1 credit each.

The inline response makes saved search reads, direct scrapes, browser actions,
crawls and batches unnecessary. The connector also excludes file transfers,
monitors, schedules, webhooks, deletes and all key, billing, usage, member,
user and account routes.

[API errors](https://docs.olostep.com/api-reference/common/errors) use a top-level
`code` and `detail`; some endpoints still return a nested `error`. HTTP 401
already maps to `invalid_api_key`. [Concurrency limits](https://www.olostep.com/pricing)
vary by plan. On 429, use the forwarded `Retry-After` header when present.

## Verification

On 2027-01-01, `node scripts/check-connectors.mjs olostep` and AJV's Draft 2020
schema validation passed. With a made-up key, `scripts/probe.mjs` reported
HTTP 401 (`invalid_api_key`). Direct curl requests to both search examples
and the unfiltered file list also returned 401 from `api.olostep.com`.

**Not run with a real key.** The assertions follow the [documented 200 response](https://docs.olostep.com/openapi/files.json):
`object` equals `list`, `data` is an array (possibly empty), and `code`, `errors`
and `error` are absent. No fixture was recorded.

## Icons

Both icons use the first “o” from [Olostep's wordmark](https://www.olostep.com/images/olostep-logo-cropped.svg),
as in its [favicon](https://www.olostep.com/images/favicon.png). `icon.svg` retains
`#0a2540`; `mark.svg` uses `currentColor`. Olostep trademark, used to identify
the service; no licence claimed.
