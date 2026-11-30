# Geonode

Community submission (`owner: community`), not submitted by Geonode.

This covers Geonode's Scraper API (the "Web Data API" in Geonode's docs) only.
Geonode's proxy product (`user:pass` proxy credentials), its proxy and account
APIs and its hosted MCP server are separate products and are not part of it.

## Docs

- Authentication and base URL:
  https://docs.geonode.com/docs/scraper-api/v1/authentication. Base URL
  `https://scraper.geonode.io`; every request sends the key in `X-Api-Key`.
  The OpenAPI document the service serves at
  https://scraper.geonode.io/openapi.json declares the same single scheme
  (`ApiKeyAuth`, `apiKey` in header `X-Api-Key`). `Authorization: Bearer`
  is rejected with 401. Keys come from the
  [Scraper API dashboard](https://app.geonode.com/scraper-api)
  (Get Code, then Copy API Key).
- Endpoint map: https://docs.geonode.com/docs/scraper-api/v1.
- Probe: `GET /v1/usage/concurrency`,
  https://docs.geonode.com/docs/scraper-api/v1/usage/get-concurrency-usage.
  Returns `{"work_concurrency_in_use": int, "work_concurrency_limit": int}`
  (both required in the OpenAPI schema), and documents 200, 401 and 503. It
  only reads the account's live concurrency, so it is side-effect-free, and
  it is not an extraction, so it spends no requests (the
  [pricing page](https://docs.geonode.com/docs/products/web-data/pricing)
  charges only successful page extractions and searches). It is the only
  authenticated read that needs no job id or date range. The probe asserts
  both fields are integers and that `code`, the field every Geonode error
  body carries, is absent. A wrong or missing key is 401, so there are no
  `errors` rules. Geonode's 403 means a compliance-blocked target or a
  billing refusal (`FORBIDDEN`, a key without the scope or a restricted
  account), not a bad key.
- Routes, with Geonode's doc page for each. Job ids are UUIDs and fit the
  default `:param` rule; the literal `jobs` segment wins over `:job_id`.

  | Route | Docs |
  | --- | --- |
  | `POST /v1/extract` | [Extract webpage content](https://docs.geonode.com/docs/scraper-api/v1/extraction/extract-content) |
  | `GET /v1/extract/jobs` | [List extraction jobs](https://docs.geonode.com/docs/scraper-api/v1/extraction/list-extraction-jobs) |
  | `GET /v1/extract/:job_id` | [Get extraction job](https://docs.geonode.com/docs/scraper-api/v1/extraction/get-extraction-job) |
  | `POST /v1/batch` | [Start batch job](https://docs.geonode.com/docs/scraper-api/v1/batch/start-batch-job) |
  | `GET /v1/batch/jobs` | [List batch jobs](https://docs.geonode.com/docs/scraper-api/v1/batch/list-batch-job) |
  | `GET /v1/batch/:job_id` | [Get batch job status](https://docs.geonode.com/docs/scraper-api/v1/batch/get-batch-job-status) |
  | `DELETE /v1/batch/:job_id` | [Cancel batch job](https://docs.geonode.com/docs/scraper-api/v1/batch/cancel-batch-job) |
  | `GET /v1/batch/:job_id/download` | [Download batch results](https://docs.geonode.com/docs/scraper-api/v1/batch/download-batch-results) |
  | `POST /v1/crawl` | [Start crawl job](https://docs.geonode.com/docs/scraper-api/v1/crawl/start-crawl-job) |
  | `GET /v1/crawl/jobs` | [List crawl jobs](https://docs.geonode.com/docs/scraper-api/v1/crawl/list-crawl-jobs) |
  | `GET /v1/crawl/:job_id` | [Get crawl job status](https://docs.geonode.com/docs/scraper-api/v1/crawl/get-crawl-job-status) |
  | `DELETE /v1/crawl/:job_id` | [Cancel crawl job](https://docs.geonode.com/docs/scraper-api/v1/crawl/cancel-crawl-job) |
  | `POST /v1/map` | [Map URLs](https://docs.geonode.com/docs/scraper-api/v1/map/map-urls) |
  | `GET /v1/map/jobs` | [List map jobs](https://docs.geonode.com/docs/scraper-api/v1/map/list-map-jobs) |
  | `GET /v1/map/:job_id` | [Get map job](https://docs.geonode.com/docs/scraper-api/v1/map/get-map-job) |
  | `POST /v1/search` | [Start search job](https://docs.geonode.com/docs/scraper-api/v1/search/start-search-job) |
  | `GET /v1/search/jobs` | [List search jobs](https://docs.geonode.com/docs/scraper-api/v1/search/list-search-jobs) |
  | `GET /v1/search/:job_id` | [Get search job](https://docs.geonode.com/docs/scraper-api/v1/search/get-search-job) |
  | `POST /v1/google/search/light` | [Google Search Light](https://docs.geonode.com/docs/scraper-api/v1/google-search-light/google-search-light) |
  | `GET /v1/usage/concurrency` | [Get concurrency usage](https://docs.geonode.com/docs/scraper-api/v1/usage/get-concurrency-usage) |

- Writes a reviewer should decide on: `DELETE` on batch and crawl jobs
  cancels the job (it stops scheduling new URLs or pages and lets in-flight
  work finish; results already extracted stay). It is included so a Sprite
  can stop a crawl that is spending requests (`limit` defaults to 50 pages
  and the API accepts up to 10,000, within the plan's pages-per-crawl cap).
  Drop it if reviewers prefer read-only job management.
- Plan limits: each plan caps pages per crawl and URLs per batch (10 pages
  and 5 URLs on the free plan, per
  [Geonode's pricing page](https://geonode.com/products/scraper-api)), so
  the crawl example sets `limit: 10` and the batch example sends two URLs.
- Timeouts: sync `POST /v1/extract` takes `timeout` in milliseconds; Geonode
  stops at its own 140-second ceiling and answers 504 (not charged). Sprites
  waits 120 seconds for response headers, so the extract example sets
  `timeout: 90000`. Async extraction, batch and crawl answer at once with a
  `job_id` ([checking job status](https://docs.geonode.com/docs/scraper-api/guides/extraction/04_checking_job_status)).
  Map, search and Google Search Light are synchronous and have no timeout
  parameter (map answers 408 when discovery times out); a usage note says to
  keep them narrow, and the Google Search Light example asks for one page.
- Batch download: `GET /v1/batch/:job_id/download` returns a temporary
  `download_url` and `expires_at`, not the zip itself, and is not charged.
  The link needs no key and is fetched directly, not through the gateway; a
  usage note says so. While the zip is built it answers 202 with
  `Retry-After`, which is forwarded.
- Billing: [pricing](https://docs.geonode.com/docs/products/web-data/pricing),
  [request-based pricing](https://docs.geonode.com/docs/scraper-api/additional-resources/request_based_pricing).
  One request per successfully extracted page (extract, each batch URL, each
  crawl page); JS rendering, geo-targeting and formats are free; failed and
  rejected extractions are not charged; map, job lookups and lists extract
  nothing. Search shares the billing surface; the OpenAPI document says a
  search that finds nothing is not charged, and Google Search Light bills
  each returned page as one search. Free tier 1,500 requests a month;
  subscriptions from $3.90 for 10,000; Unlimited plans bill by threads.
- Errors: [error handling](https://docs.geonode.com/docs/scraper-api/troubleshooting/error-handling).
  Bodies are `{"code", "message", "correlation_id", "retryable", "details"}`;
  billing refusals are 402 (or 403) with `details.reason`
  (`INSUFFICIENT_FUNDS`, `SUBSCRIPTION_INACTIVE`,
  `API_TOKEN_SPEND_CAP_REACHED`); FastAPI validation errors are
  `{"detail": [...]}`; extraction failures carry `error` and
  `tokens_charged`. Every response carries `X-Correlation-Id`, which is
  forwarded.
- Rate limits: Geonode publishes no numeric rate limit for these routes (the
  error page says so); 429 means throttling or the plan's work-concurrency
  limit. Concurrency and batch and crawl job sizes depend on the plan.
- Left out on purpose:
  - Webhooks (`/v1/webhooks`, create, list, get, update, delete,
    rotate-secret, deliveries): they configure where Geonode pushes job
    results, to any URL, and manage a signing secret. That is persistent
    account configuration a Sprite does not need, since it can poll jobs.
  - `GET /v1/statistics`: account-wide extraction and usage reporting, not
    something a Sprite needs to do its work.
  - `POST /v1/google/shopping/product`: documented on a separate page but not
    in the endpoint map; left for a later change.
  - `GET /health`: unauthenticated.
  - The Data API product endpoints in https://scraper.geonode.io/v1/openapi.json
    (`/v1/ebay/...`, `/v1/zillow/...` and so on): a separate beta product
    not in the Scraper API reference.
  - Geonode's proxy product and proxy API, account and billing management,
    and its hosted MCP server.

## Verification

On 2026-11-30:

- `node scripts/check-connectors.mjs geonode` and the ajv schema check pass.
- `BOGUS=not-a-real-key node scripts/probe.mjs geonode --key-env BOGUS`
  returned HTTP 401 `{"code":"UNAUTHORIZED","message":"Invalid API key",
  "correlation_id":"...","retryable":false}` and was classified
  `invalid_api_key`. With no key at all the message is
  `X-Api-Key header is required`; `Authorization: Bearer` with the same key
  is also 401.
- The same made-up key sent with curl to every allowed method and route
  above answered 401. Controls: `GET /v1/nope` answers 405,
  `GET /v1/extract/<uuid>/nope` and `DELETE /v1/map/<uuid>` answer 404, so a
  401 on the `GET` and `DELETE` routes shows the route exists. An unknown
  `POST /v1/nope` also answers 401 (the Data API's `POST /v1/<product>`
  routes share that prefix), so for the `POST` routes the evidence is the
  vendor's docs and OpenAPI document rather than the 401.
- **The probe has not been run with a real key.** No Geonode key was
  available; the assertions follow the documented response and the OpenAPI
  `ConcurrencyUsageResponse` schema. No fixture is recorded.

## Icons

Geonode's brand link (https://geonode.com/brand) redirects to a Google Drive
folder that needs a browser, so both icons are the mark Geonode serves as its
site favicon, https://geonode.com/favicons/logo-dark.svg (the same mark as
https://docs.geonode.com/images/geonode-icon.svg and the logo on
geonode.com). `icon.svg` is the file unchanged, in Geonode's ink `#0D0C21`;
`mark.svg` is the same path in `currentColor`. The logo is Geonode's
trademark, used here to identify the service; no licence is claimed.
