# Parallel

Community submission (`owner: community`), not submitted by Parallel Web
Systems.

## Docs

- Authentication: the public OpenAPI document
  (https://docs.parallel.ai/public-openapi.json) declares one security scheme,
  `ApiKeyAuth`, an API key in the `x-api-key` header, on the server
  `https://api.parallel.ai`. Keys come from https://platform.parallel.ai; the
  FAQ (https://docs.parallel.ai/resources/faqs) says a default key is created
  at sign-up and more are managed under Settings. Parallel also offers OAuth
  2.0 for its account API; that is not used here.
- Probe: `GET /v1/monitors?limit=1`, List Monitors,
  https://docs.parallel.ai/api-reference/monitor/list-monitors. It returns
  `{"monitors": [...], "next_cursor": ...}` and lists at most one monitor.
  Listing is not billed (the pricing page,
  https://docs.parallel.ai/getting-started/pricing, charges Monitor per
  execution only) and GET requests do not count against rate limits
  (https://docs.parallel.ai/getting-started/rate-limits). An account with no
  monitors gets an empty list, which passes. Asserts `monitors` is a list and
  `error` (the error wrapper) is absent. Every other cheap check is billed:
  Search, Extract and Decisions each cost money per call, and the balance and
  usage endpoints are on the account API, which takes an OAuth access token,
  not an API key (https://docs.parallel.ai/service-api/balance/get-balance).
- Routes, from https://docs.parallel.ai/api-reference/:
  - `POST /v1/search`, https://docs.parallel.ai/api-reference/search/web
    (quickstart https://docs.parallel.ai/search/search-quickstart). The
    `/v1beta/search` and `/v1beta/extract` routes are legacy and not forwarded.
  - `POST /v1/extract`, https://docs.parallel.ai/api-reference/extract/extract.
  - `POST /v1/decisions`,
    https://docs.parallel.ai/api-reference/decisions/decisions (quickstart
    https://docs.parallel.ai/decisions/decisions-quickstart). No beta header
    is needed.
  - `POST /v1/tasks/runs`,
    https://docs.parallel.ai/api-reference/tasks/create-task-run; returns 202
    with a `run_id` (`trun_...`, fits the default `:param` rule). Processors:
    https://docs.parallel.ai/task-api/guides/choose-a-processor.
  - `GET /v1/tasks/runs/:run_id`,
    https://docs.parallel.ai/api-reference/tasks/retrieve-task-run.
  - `GET /v1/tasks/runs/:run_id/result`,
    https://docs.parallel.ai/api-reference/tasks/retrieve-task-run-result.
    It blocks until the run finishes or `timeout` (default 600 seconds)
    passes, then answers 408 "Request timed out; run still active". Sprites
    waits 120 seconds for response headers, so the example sets
    `timeout=90`.
  - `POST /v1/images/search`, `/v1/places/search`, `/v1/shopping/search`,
    `/v1/flights/search` and `/v1/hotels/search`,
    https://docs.parallel.ai/api-reference/search/image-search and the
    matching place-, shopping-, flight- and hotel-search pages. Synchronous,
    1–20 seconds.
  - `GET /v1/tasks/runs/:run_id/input`,
    https://docs.parallel.ai/api-reference/tasks/retrieve-task-run-input
    (free, read-only).
  - Task Groups, https://docs.parallel.ai/task-api/group-api:
    `POST /v1/tasks/groups`, `GET /v1/tasks/groups/:taskgroup_id`,
    `POST /v1/tasks/groups/:taskgroup_id/runs` (up to 1,000 runs per
    request; its `parallel-beta` header is optional and not forwarded) and
    `GET /v1/tasks/groups/:taskgroup_id/runs/:run_id`. Results come from
    the single-run result route. `GET /v1/tasks/groups/:taskgroup_id/runs`
    is left out because it answers only as an event stream.
  - `GET /v1/monitors`, `GET /v1/monitors/:monitor_id` and
    `GET /v1/monitors/:monitor_id/events`,
    https://docs.parallel.ai/api-reference/monitor/list-monitors,
    https://docs.parallel.ai/api-reference/monitor/retrieve-monitor and
    https://docs.parallel.ai/api-reference/monitor/list-monitor-events.
    Read-only; monitor ids are `monitor_<hex>`.
  - `GET /v1/monitors/stats`,
    https://docs.parallel.ai/api-reference/monitor/monitor-stats (aggregate
    monitor counts, not billed). `:monitor_id` would match
    `stats` anyway, so it is listed explicitly rather than reached by
    accident.
- Costs, from https://docs.parallel.ai/getting-started/pricing: Search $1 per
  1,000 requests in `turbo`/`fast`, $5 in `basic`/`advanced` (the default),
  plus $1 per 1,000 results beyond 10; Extract $1 per 1,000 URLs; Decisions $1
  per 1,000 requests; Images and Places $1 per 1,000 requests in `fast`,
  $5 in `advanced`; Shopping, Flights and Hotels $5 per 1,000 requests;
  Task runs, single or in a group, $5 (`lite`) to $2,400 (`ultra8x`) per 1,000
  successful runs, failed runs not billed.
- Rate limits: https://docs.parallel.ai/getting-started/rate-limits. 600 a
  minute for Search, Extract and Decisions, 2,000 Task runs a minute; only
  POSTs that create resources count. No `Retry-After` or request-id response
  header is documented, so none is forwarded.
- Errors: https://docs.parallel.ai/resources/warnings-and-errors. The OpenAPI
  document shows `{"type": "error", "error": {"ref_id", "message", "detail"}}`
  with 401, 402 (insufficient credit), 403 (invalid processor), 404, 408,
  422 and 429 (`detail` is optional; the 422 on `GET /v1/monitors` and
  `GET /v1/monitors/{monitor_id}` is FastAPI's `{"detail": [...]}`
  instead). A wrong key is 401, so no `errors` rule is needed; the 403 is
  about the processor, not the key. In practice the edge answers a wrong key
  with `{"code": 16, "message": "Invalid API key (C.1)"}` and a missing one
  with `"No API key provided (C.0)"`, still 401.
- Request headers: the optional `parallel-beta` header is documented on
  `POST /v1/tasks/runs` and the result route but no current guide requires
  it for these v1 routes, so it is not forwarded. The docs say
  `findall-2025-09-15` and `field-basis-2025-11-25` no longer change
  behaviour; they say nothing either way about the other values in the
  OpenAPI enum (`mcp-server-2025-07-17`, `events-sse-2025-07-24`,
  `webhook-2025-08-12`, `search-extract-2025-10-10`).
- Left out on purpose: monitor create, update, trigger and cancel (they
  create billed, recurring executions or change them); the event streams
  (`GET /v1/tasks/runs/:run_id/events`, `GET
  /v1/tasks/groups/:taskgroup_id/events` and `GET
  /v1/tasks/groups/:taskgroup_id/runs`), which stay open longer than a
  gateway request should; FindAll (`/v1beta/findall/...`, which includes a
  cancel route); Memory (`/v1beta/memory/...`, which includes clear and
  evict); the Responses API; the account API at `/account/service/v1/...` (apps, keys,
  OAuth credentials, balance and usage, and a different auth scheme); and the
  hosted MCP server at `mcp.parallel.ai`.

## Verification

On 2026-12-02 `BOGUS=not-a-real-key node scripts/probe.mjs parallel --key-env
BOGUS` returned HTTP 401 and was classified `invalid_api_key`. The same
made-up key sent with curl to every route allowed at the time (`POST /v1/search`,
`/v1/extract`, `/v1/decisions`, `/v1/tasks/runs`; `GET
/v1/tasks/runs/trun_ABC`, `.../result?timeout=1`, `/v1/monitors`,
`/v1/monitors/MONITOR_ID`, `.../events`) answered 401 `{"code": 16, "message":
"Invalid API key (C.1)"}`. Parallel checks the key before routing (an unknown
path also answers 401 to a bad key), so the 401s do not prove the paths
exist; each route is taken from the OpenAPI document above instead. The
search verticals, run input and Task Group routes were added on 2026-12-03
from the same OpenAPI document and have not been called. **The
probe has not been run with a real key**; the assertions follow the
documented `PaginatedMonitorResponse`. `node scripts/check-connectors.mjs
parallel` and the ajv schema check pass.

## Icons

Both icons are the Parallel symbol from the brand page
https://parallel.ai/brand, file
https://parallel.ai/brand/parallel-ai-symbol-black.svg (`viewBox="0 0 542
540"`), with its eight paths merged into one. `icon.svg` keeps the original
ink `#1D1C1A`; `mark.svg` is the same path in `currentColor`. The logo is
Parallel Web Systems' trademark, used here to identify the service; no
licence is claimed.
