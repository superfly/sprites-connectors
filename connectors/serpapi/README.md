# SerpApi

Community submission (`owner: community`), not submitted by SerpApi.

## Docs

- Authentication and base URL: https://serpapi.com/search-api and
  https://serpapi.com/blog/fix-serpapi-errors-guide. Base URL
  `https://serpapi.com`, sent as the `api_key` query parameter
  (`"auth": {"query": "api_key"}`). SerpApi documents that search and archive
  requests pass the key only in the URL query string, not in HTTP headers.
  Users copy their key from https://serpapi.com/manage-api-key (or create a
  per-member key under https://serpapi.com/team-members). Because the key
  travels in the URL, the notices include a "Key in the URL" warning. Error
  bodies do not echo the request URL, so `gateway_error_messages` is left at
  its default.
- Probe: `GET /search.json?engine=google&q=coffee`,
  https://serpapi.com/search-api.
  **Why `/account.json` is not used:** SerpApi's free Account API
  (`GET /account.json`, https://serpapi.com/account-api) echoes the user's
  raw secret `"api_key"` in its 200 JSON body (confirmed by both the docs
  example and SerpApi's own CLI masking it at
  https://serpapi.com/integrations/cli). Because `scripts/check-connectors.mjs`
  and the gateway require the probe route to be in `allowed_paths`,
  forwarding `/account.json` would let any Sprite call it and read the
  user's API key directly. `/account` and `/account.json` are therefore left
  out completely.
  `GET /search.json?engine=google&q=coffee` is SerpApi's canonical demo
  query. Without an `api_key` parameter at all, SerpApi serves the demo
  query, but whenever `api_key` is present (and the gateway always appends
  `api_key`), SerpApi validates it and answers HTTP 401 for an empty or
  wrong key. Identical searches within 1 hour are served from cache free of
  charge (`https://serpapi.com/search-api`, `https://serpapi.com/pricing`);
  an uncached check costs 1 search credit. Asserts `search_metadata` is an
  object, `search_metadata.id` is non-empty text, `search_metadata.status`
  is `Success` or `Cached`, `search_parameters.engine` is `google`, and
  `error` is absent. A wrong key is 401, so no `errors` rule is needed.
- Routes, all `GET`:
  - `GET /search`, `GET /search.json`:
    https://serpapi.com/search-api, https://serpapi.com/search-engine-apis,
    https://serpapi.com/extract-api (select engine with `engine=`, output
    format with `output=json|md|html|json_with_pixel_position` or `Accept`).
  - `GET /search.md`: https://serpapi.com/markdown-output,
    https://serpapi.com/extract-api.
  - `GET /search.html`: https://serpapi.com/extract-api.
  - `GET /search.json_with_pixel_position`:
    https://serpapi.com/pixel-position-api.
  - `GET /searches/:search_id`: https://serpapi.com/search-archive-api,
    https://serpapi.com/pixel-position-api, https://serpapi.com/extract-api,
    and for `.md` archive output https://serpapi.com/integrations/cli,
    https://serpapi.com/integrations/javascript and
    https://github.com/serpapi/serpapi-golang (`SearchArchiveMd`).
    Search IDs are 24-character hex ids (e.g. `5b50d58a304bda2fca30bac9`),
    optionally followed by `.json`, `.html`, `.md` or
    `.json_with_pixel_position`, matched by `path_param`
    `\A[A-Za-z0-9_-]+(?:\.(?:json|html|md|json_with_pixel_position))?\z`.
    Bare `/searches` (the HTML history page) and multi-segment paths do not
    match.
  - `GET /locations.json`: https://serpapi.com/locations-api. Free and does
    not require an API key, forwarded so Sprites with gateway-only egress
    can resolve canonical location names on the same origin. Accepts the
    gateway's `api_key` query parameter without error.
- Headers:
  - `forward_request_headers`: `["accept"]`, documented as one of three ways
    to request Markdown output (`Accept: text/markdown`,
    https://serpapi.com/markdown-output).
  - `forward_response_headers`: `["serpapi-search-id", "x-request-id"]`,
    observed on live responses and documented in SerpApi's CLI debug trace
    (https://github.com/serpapi/serpapi-cli). No `Retry-After` or rate-limit
    headers are documented.
- Timeouts: Sprites waits 120 seconds for response headers. For the Extract
  API (`engine=extract`), the example sets `timeout=30000` (30 seconds,
  within the documented 1,000–120,000 ms range). Other search engines have
  no request timeout parameter. For slow searches and Extract crawls, use
  `async=true` only when `no_cache` and Ludicrous Speed are both off. Submit
  through `/search.json` to read the job ID, then poll
  `GET /searches/:search_id.json`.
- Billing and rate limits: https://serpapi.com/pricing. Free plan includes
  250 searches/month (50/hour); Starter $25/mo for 1,000 (200/hr); Developer
  $75/mo for 5,000 (1,000/hr); Production $150/mo for 15,000 (3,000/hr).
  Hourly throughput is 20% of monthly volume on plans under 1M searches
  (100,000 plus 1% of monthly volume on plans of 1M or more). Only successful
  uncached searches count toward monthly quota; Extract
  `crawl` counts 1 credit per successfully extracted page (`max_pages`
  default 10, max 100). Cached searches (1h TTL), Search Archive reads and
  Locations lookups are free. Errored searches count toward hourly throughput.
- Errors: https://serpapi.com/api-status-and-error-codes. Bodies are
  `{"error": "..."}`. 400 invalid/missing parameters, 401 invalid API key,
  403 account lacks permission (usually deleted account), 404 not found,
  410 archived search expired (>31 days), 429 hourly throughput exceeded or
  monthly searches exhausted, 500/503 server error. A search that succeeds
  with empty engine results returns HTTP 200 with `search_metadata.status:
  "Success"` and a top-level `error` string.
- Left out on purpose:
  - `GET /account` and `GET /account.json` (https://serpapi.com/account-api):
    echoes the user's raw `api_key` in the response body, which would let a
    Sprite exfiltrate the key through the gateway.
  - `POST /image` (https://serpapi.com/image-api): SerpApi's docs, Python
    SDK and JavaScript SDK all send `api_key` as a `multipart/form-data`
    body field rather than a query parameter; without a real key we could
    not confirm whether query-string auth works on `POST /image`. Google
    Lens still works with a public image `url` on `GET /search`.
  - `GET /searches/:hash/:id.*`: unauthenticated token-bearing URLs returned
    in `search_metadata`; `GET /searches/:search_id` covers archived reads
    with key auth.
  - Dashboard, billing, key management and team routes (`/dashboard`,
    `/manage-api-key`, `/plan`, `/change-plan`, `/extra-credits`,
    `/team-members`, `/users/*`, `/searches`).

## Verification

On 2026-12-10:

- `BOGUS=not-a-real-key node scripts/probe.mjs serpapi --key-env BOGUS`
  returned HTTP 401 `{"error": "Invalid API key. Your API key should be
  here: https://serpapi.com/manage-api-key"}` and was classified
  `invalid_api_key`. A 64-hex-character bogus key and an empty `api_key=`
  also returned HTTP 401 with the same body (no request URL echoed).
- With the same made-up key, `curl` returned HTTP 401 on `GET /search`,
  `GET /search.json`, `GET /search.md`, `GET /search.html`,
  `GET /search.json_with_pixel_position`, and `GET /searches/:search_id`
  (tested bare, `.json`, `.html`, `.md`, and `.json_with_pixel_position`),
  confirming each path exists (an unknown path answers 404 HTML).
  `GET /locations.json?q=Austin&limit=1` is public and returned HTTP 200
  with the made-up `api_key` query parameter attached.
- **The probe has not been run with a real key**, and no fixture is
  recorded. The probe assertions follow the documented Search API response
  and the live unauthenticated demo response for
  `GET /search.json?engine=google&q=coffee`.
- `node scripts/check-connectors.mjs serpapi` and the ajv schema check pass.

Open for a reviewer with a real key:

- Run `SERPAPI_KEY=... node scripts/probe.mjs serpapi --key-env SERPAPI_KEY`
  to confirm `GET /search.json?engine=google&q=coffee` passes all five
  assertions, finishes well within 10 seconds, and does not charge a credit
  when cached (and confirm whether a valid key with 0 searches left still
  receives a cached 200 or gets 429).
- Confirm whether `POST /image?api_key=...` accepts the key in the query
  string if reviewers want local image uploads for Google Lens added.

## Icons

Both icons come from SerpApi's official Media Kit at
https://serpapi.com/media: `icon.svg` from
https://serpapi.com/assets/media_kit/logo.svg (keeping the single path and
the `#377FEA` to `#8C45EF` linear gradient, with the XML prolog, `xmlns:svg`,
`width`, `height` and inline `style` removed and the gradient id prefixed
`serpapi-grad`) and `mark.svg` from
https://serpapi.com/assets/media_kit/logo-black.svg (the same path filled
with `currentColor`). The logo is SerpApi's trademark, used here to identify
the service; no licence is claimed.
