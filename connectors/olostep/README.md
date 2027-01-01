# Olostep community connector

## Docs

- [Authentication](https://docs.olostep.com/get-started/authentication): generate a key in the [dashboard](https://www.olostep.com/dashboard/). Sprites sends `Authorization: Bearer <key>` to `https://api.olostep.com`.
- [`GET /v1/files`](https://docs.olostep.com/api-reference/files/list) checks the key with `?purpose=batch`. It lists completed file metadata without downloading content or starting a job. Sprites can omit the filter and see all completed team filenames and metadata.
- [`POST /v1/searches`](https://docs.olostep.com/api-reference/searches/create)
- [`GET /v1/searches/:search_id`](https://docs.olostep.com/api-reference/searches/get)
- [`POST /v1/scrapes`](https://docs.olostep.com/api-reference/scrapes/create)
- [`GET /v1/scrapes/:scrape_id`](https://docs.olostep.com/api-reference/scrapes/get)
- [`POST /v1/crawls`](https://docs.olostep.com/api-reference/crawls/create)
- [`GET /v1/crawls/:crawl_id`](https://docs.olostep.com/api-reference/crawls/info)
- [`GET /v1/crawls/:crawl_id/pages`](https://docs.olostep.com/api-reference/crawls/pages)

Olostep documents credit costs for [searches](https://docs.olostep.com/features/search),
[scrapes](https://docs.olostep.com/features/scrapes) and [crawls](https://docs.olostep.com/features/crawls),
but lists no charge for the probe or result reads. The crawl example limits the
background job to five pages and 90 seconds. Olostep allows about 10 seconds
extra. Scrape has a built-in wait of about 55 seconds. Both fit within the
gateway's 120-second wait for response headers.

[API errors](https://docs.olostep.com/api-reference/common/errors) use a top-level
`code` and `detail`; some endpoints still return a nested `error`. HTTP 401
already maps to `invalid_api_key`. [Concurrency limits](https://www.olostep.com/pricing)
vary by plan. On 429, use the forwarded `Retry-After` header when present.

The [monitor schema](https://docs.olostep.com/openapi/monitors.json) includes
notification targets such as Slack webhook URLs, so the probe avoids that list.
Schedules and monitors can trigger recurring work. Batches, maps, agents and
answers add separate paid workflows. The connector excludes these, file transfers,
metadata edits and deletes, and all key, billing, usage, member, user and account
management. A crawl can still specify a callback URL or return one by ID.

## Verification

On 2027-01-01, `node scripts/check-connectors.mjs olostep` and AJV's Draft 2020
schema validation passed. With a made-up key, `scripts/probe.mjs` reported
HTTP 401 (`invalid_api_key`). Direct curl requests to all eight method/path
pairs also returned 401 from `api.olostep.com`.

**Not run with a real key.** The assertions follow the [documented 200 response](https://docs.olostep.com/openapi/files.json):
`object` equals `list`, `data` is an array (possibly empty), and `error` and
`code` are absent. No fixture was recorded.

## Icons

Both icons use the first “o” from [Olostep's wordmark](https://www.olostep.com/images/olostep-logo-cropped.svg),
as in its [favicon](https://www.olostep.com/images/favicon.png). `icon.svg` retains
`#0a2540`; `mark.svg` uses `currentColor`. Olostep trademark, used to identify
the service; no licence claimed.
