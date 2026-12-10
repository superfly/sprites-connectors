# Hyperbrowser

Community submission (`owner: community`), not submitted by Hyperbrowser.

## Docs

- Authentication: https://www.hyperbrowser.ai/docs/platform/authentication and
  https://www.hyperbrowser.ai/docs/api-reference/overview. Base URL
  `https://api.hyperbrowser.ai`, API key in the `x-api-key` header (created in
  the Hyperbrowser dashboard at https://app.hyperbrowser.ai). Hyperbrowser also
  accepts API keys as `Authorization: Bearer <key>`, OAuth 2.0 on its hosted
  MCP servers (`mcp.hyperbrowser.ai`), and X402 payment tokens on `/x402/*`;
  only `x-api-key` on `/api/*` is used here. API keys can be unrestricted or
  scoped (`<resource>.<action>`); a scoped key calling an endpoint outside its
  granted scopes receives `403 {"error": "API_KEY_SCOPE_DENIED"}`.
- Probe: `GET /api/team/credit-info`,
  https://www.hyperbrowser.ai/docs/api-reference/get-team-credit-info (also the
  authentication guide's example request and documented at
  https://www.hyperbrowser.ai/docs/platform/usage-and-credits). Returns
  `{"usage": number, "limit": number, "remaining": number}` and spends no
  credits. Requires `usage.read` on scoped API keys (unrestricted keys work
  without extra configuration). Asserts `usage`, `limit` and `remaining` are
  numbers and that `message` and `error` are absent. Unlike
  `GET /api/sessions` (which requires `browser.sessions.read`), this check does
  not depend on browser session scopes that this connector does not forward.
- Routes, each documented in Hyperbrowser's OpenAPI 3.0.1 specification
  (https://www.hyperbrowser.ai/docs/openapi.json) and API reference:
  - `POST /api/web/fetch`,
    https://www.hyperbrowser.ai/docs/api-reference/fetch-a-web-page (guide:
    https://www.hyperbrowser.ai/docs/web/fetch; scope `web.fetch.run`).
    Synchronous fetch returning markdown, HTML, links, screenshots, structured
    JSON or a branding profile, with optional pre-capture `actions`. Sprites
    waits 120 seconds for response headers; `navigation.timeoutMs` (max 60,000
    ms), `navigation.waitFor` (max 30,000 ms) and `actions.timeoutMs` (default
    60,000 ms, max 600,000 ms) can together exceed that, so the example sets
    `navigation.timeoutMs: 30000` and the notes point long-running fetches to
    the async job route.
  - `POST /api/web/fetch/job`,
    https://www.hyperbrowser.ai/docs/api-reference/start-a-web-fetch-job
    (scope `web.fetch.run`).
  - `GET /api/web/fetch/:id`,
    https://www.hyperbrowser.ai/docs/api-reference/get-web-fetch-job-result
    (scope `web.fetch.read`).
  - `GET /api/web/fetch/:id/status`,
    https://www.hyperbrowser.ai/docs/api-reference/get-web-fetch-job-status
    (scope `web.fetch.read`).
  - `POST /api/web/batch-fetch`,
    https://www.hyperbrowser.ai/docs/api-reference/start-a-web-batch-fetch-job
    (guide: https://www.hyperbrowser.ai/docs/web/batch-fetch; Scale, Ultra and
    Custom plans only, lower plans answer 402; scope `web.batch-fetch.run`).
  - `GET /api/web/batch-fetch/:id`,
    https://www.hyperbrowser.ai/docs/api-reference/get-web-batch-fetch-job-results
    (scope `web.batch-fetch.read`; paginated with `page` and `batchSize`).
  - `GET /api/web/batch-fetch/:id/status`,
    https://www.hyperbrowser.ai/docs/api-reference/get-web-batch-fetch-job-status
    (scope `web.batch-fetch.read`).
  - `POST /api/web/crawl`,
    https://www.hyperbrowser.ai/docs/api-reference/start-a-web-crawl-job
    (guide: https://www.hyperbrowser.ai/docs/web/crawl; scope `web.crawl.run`).
  - `GET /api/web/crawl/:id`,
    https://www.hyperbrowser.ai/docs/api-reference/get-web-crawl-job-results
    (scope `web.crawl.read`; paginated with `page` and `batchSize`).
  - `GET /api/web/crawl/:id/status`,
    https://www.hyperbrowser.ai/docs/api-reference/get-web-crawl-job-status
    (scope `web.crawl.read`).
  - `POST /api/web/search`,
    https://www.hyperbrowser.ai/docs/api-reference/search-the-web (guide:
    https://www.hyperbrowser.ai/docs/web/search; scope `web.search.run`).
  - `GET /api/web/search/:id`,
    https://www.hyperbrowser.ai/docs/api-reference/get-web-search-job-result
    (scope `web.search.read`).
  - `GET /api/web/search/:id/status`,
    https://www.hyperbrowser.ai/docs/api-reference/get-web-search-job-status
    (scope `web.search.read`).
  - `GET /api/team/credit-info`,
    https://www.hyperbrowser.ai/docs/api-reference/get-team-credit-info
    (scope `usage.read`; probe route).
  - `GET /api/usage/job/:id`,
    https://www.hyperbrowser.ai/docs/api-reference/get-job-usage (scope
    `usage.read`; read credit, page, step and token usage for a completed job).
  - Job IDs are UUID v4 strings and fit the default `:param` rule.
- Pricing and credits: https://www.hyperbrowser.ai/docs/pricing,
  https://www.hyperbrowser.ai/pricing and
  https://www.hyperbrowser.ai/docs/platform/usage-and-credits. 1 credit =
  $0.001 (1,000 credits = $1.00); free accounts start with 5,000 credits. Fetch
  costs 1 credit/page, +9 credits/page with `stealth: "ultra"` (Enterprise
  plans, https://www.hyperbrowser.ai/docs/sessions/stealth) or a proxy
  (`browser.location`), and +5 credits/page with structured JSON output. Batch
  Fetch and Crawl bill per page at Fetch rates. Search costs 5 credits/query,
  or 10 credits/query with `location`. Reading credit info, job status, job
  results and per-job usage spends no credits.
- Rate limits and errors:
  https://www.hyperbrowser.ai/docs/platform/rate-limits-and-errors. Plans cap
  concurrent sessions and batch-fetch jobs (429 with `Retry-After`, which is
  forwarded) and URLs per batch-fetch or `maxPages` per crawl (400). Error
  bodies use `{"error": "..."}` for auth and scope rejections
  (`401 NOT AUTHENTICATED`, `403 API_KEY_SCOPE_DENIED`) and
  `{"message": "..."}` for general errors (400, 402, 404, 409, 413, 429, 5xx).
  A wrong or missing key answers 401, so no `probe.errors` rule is needed; 403
  on a scoped key means missing scope rather than an invalid key.
- Left out on purpose:
  - Browser sessions (`/api/session*`, `/api/sessions*`) and WebMCP
    (`/api/session/:id/webmcp/*`): creating a session returns WebSocket CDP and
    Live View URLs on separate hosts that connect outside the gateway, active
    sessions incur ongoing per-millisecond idle billing if not stopped, and
    session endpoints allow attaching/filling team secrets and vaults.
  - Cloud Agents (`/api/task/*`): accept `sessionOptions` (which can attach
    team secrets/vaults and mutate persistent profiles) and `keepBrowserOpen:
    true` (which leaves an unmanaged browser session open and billing without
    a session-stop route).
  - Legacy scraping (`/api/scrape*`, `/api/crawl*`, `/api/extract*`): in
    maintenance; Hyperbrowser recommends Web API (`/api/web/*`) for stateless
    fetching, batch fetching, crawling and structured JSON extraction, and
    legacy endpoints accept `CreateSessionParams`.
  - Web API job list endpoints (`GET /api/web/fetch`, `GET /api/web/batch-fetch`,
    `GET /api/web/crawl`): mentioned in prose tables on guide pages, but absent
    from `openapi.json` and without API reference pages.
  - Sandboxes (`/api/sandbox*`), volumes (`/api/volume*`), persistent macOS
    disks (`/api/disks*`), images and builds (`/api/images*`), snapshots
    (`/api/snapshots*`): separate remote compute/storage infrastructure with
    ongoing billing, runtime URLs on separate hosts, secret-injected process
    execution and destructive deletes.
  - Profiles (`/api/profile*`), extensions (`/api/extensions*`) and static IPs
    (`/api/static-ips*`): browser session resources with destructive deletes
    and dedicated IP allocation.
  - Secrets and vaults (`/api/secrets*`, `/api/vaults*`): sensitive credential
    management.
  - X402 routes (`/x402/*`) and hosted MCP (`mcp.hyperbrowser.ai`): separate
    payment-signature / JWT and OAuth 2.0 authentication schemes.

## Verification

On 2026-12-10 `BOGUS=not-a-real-key node scripts/probe.mjs hyperbrowser --key-env BOGUS`
returned HTTP 401 `{"error":"NOT AUTHENTICATED"}` and was classified
`invalid_api_key`. Sending the same made-up key with curl to every one of the
15 allowed routes also returned HTTP 401 `{"error":"NOT AUTHENTICATED"}`
(whereas an unknown non-`/api` path `/does-not-exist-xyz` returned 404).
Because Hyperbrowser's `/api/*` authentication middleware runs before route
matching (an unknown `/api/does-not-exist-xyz` path also returns 401), the
401s confirm the `/api` host and auth check while the exact paths and methods
are verified against Hyperbrowser's OpenAPI 3.0.1 spec
(https://www.hyperbrowser.ai/docs/openapi.json) and API reference pages.
**The probe has not been run with a real key**; the assertions follow the
documented `TeamCreditInfoResponse` schema (`usage`, `limit`, `remaining`).
`node scripts/check-connectors.mjs hyperbrowser` and the ajv schema check pass.

## Icons

Hyperbrowser publishes no separate brand kit page in its docs. Both icons are
the two-path lightning mark from the logo served on Hyperbrowser's
documentation site
(https://mintcdn.com/s2labs/zKpTDqzfkiUOx-RW/logo/light.svg, first two `<path>`
elements, cropped to a centered square `viewBox="-26 0 140 140"`; the wordmark
paths are dropped). `icon.svg` keeps the original `#1D1D1D` fill; `mark.svg`
uses the same paths in `currentColor`. The logo is Hyperbrowser's trademark,
used here to identify the service; no licence is claimed.
