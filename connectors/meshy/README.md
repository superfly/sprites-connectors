# Meshy

Community submission (`owner: community`), not submitted by Meshy.

## Docs

- Authentication: https://docs.meshy.ai/en/api/authentication. Base URL
  `https://api.meshy.ai`, every route under `/openapi/`
  (the OpenAPI document's server is `https://api.meshy.ai/openapi`,
  https://docs.meshy.ai/openapi.json). `Authorization: Bearer msy_...`; keys
  are created at https://www.meshy.ai/developers/keys. A key can carry an IP
  allowlist; a request from outside it answers 403 `ip_not_authorized`. The
  gateway's addresses would not be on a user's list, so the setup text asks
  users not to set one.
- Probe: `GET /openapi/v1/balance`, https://docs.meshy.ai/en/api/balance.
  "Calling this endpoint is free", it has no side effects, and Balance
  requests do not count toward the concurrent-task limit
  (https://docs.meshy.ai/en/api/rate-limits). Returns
  `{"balance", "monthly_credits", "permanent_credits", "monthly_resets_at"}`;
  the probe asserts the first three are integers and `message` (the error
  field) is absent. `monthly_resets_at` can be null, so it is not asserted.
  A wrong or missing key answers 401 (`Invalid API key` / `Missing API key`),
  so no `errors` rule is needed.
- Routes. Every task family follows the same shape in the OpenAPI document:
  `POST` creates a task (202 with `{"result": "<task id>"}`), `GET` lists
  tasks (`page_num`, `page_size`, `sort_by`), `GET /:id` retrieves one. Task
  ids are UUIDs and fit the default `:param` rule. `/openapi/v1/rigging/check`
  is listed literally, so `/openapi/v1/rigging/:id` never matches `check`.

  | Routes | Docs |
  | --- | --- |
  | `POST`, `GET` `/openapi/v2/text-to-3d`; `GET /openapi/v2/text-to-3d/:id` | https://docs.meshy.ai/en/api/text-to-3d |
  | `POST`, `GET` `/openapi/v1/image-to-3d`; `GET .../:id` | https://docs.meshy.ai/en/api/image-to-3d |
  | `POST`, `GET` `/openapi/v1/multi-image-to-3d`; `GET .../:id` | https://docs.meshy.ai/en/api/multi-image-to-3d |
  | `POST`, `GET` `/openapi/v1/retexture`; `GET .../:id` | https://docs.meshy.ai/en/api/retexture |
  | `POST`, `GET` `/openapi/v1/remesh`; `GET .../:id` | https://docs.meshy.ai/en/api/remesh |
  | `POST`, `GET` `/openapi/v1/convert`; `GET .../:id` | https://docs.meshy.ai/en/api/convert |
  | `POST`, `GET` `/openapi/v1/resize`; `GET .../:id` | https://docs.meshy.ai/en/api/resize |
  | `POST`, `GET` `/openapi/v1/uv-unwrap`; `GET .../:id` | https://docs.meshy.ai/en/api/uv-unwrap |
  | `POST`, `GET` `/openapi/v1/rigging`; `GET .../:id` | https://docs.meshy.ai/en/api/rigging |
  | `POST`, `GET` `/openapi/v1/rigging/check`; `GET .../:id` | https://docs.meshy.ai/en/api/rigging-check |
  | `POST`, `GET` `/openapi/v1/animations`; `GET .../:id` | https://docs.meshy.ai/en/api/animation |
  | `GET /openapi/v1/animations/library` | https://docs.meshy.ai/en/api/animation-library |
  | `POST`, `GET` `/openapi/v1/text-to-image`; `GET .../:id` | https://docs.meshy.ai/en/api/text-to-image |
  | `POST`, `GET` `/openapi/v1/image-to-image`; `GET .../:id` | https://docs.meshy.ai/en/api/image-to-image |
  | `POST`, `GET` `/openapi/v1/print/multi-color`; `GET .../:id` | https://docs.meshy.ai/en/api/multi-color-print |
  | `POST`, `GET` `/openapi/v1/print/split`; `GET .../:id` | https://docs.meshy.ai/en/api/auto-split |
  | `POST`, `GET` `/openapi/v1/relief`; `GET .../:id` | https://docs.meshy.ai/en/api/relief |
  | `POST`, `GET` `/openapi/v1/print/repair`; `GET .../:id` | https://docs.meshy.ai/en/api/repair-printability |
  | `POST`, `GET` `/openapi/v1/print/analyze`; `GET .../:id` | https://docs.meshy.ai/en/api/analyze-printability |
  | `GET /openapi/v1/balance` | https://docs.meshy.ai/en/api/balance |

- Long-running work. Creates return 202 at once and tasks are polled, so no
  forwarded request holds the connection near the gateway's 120-second
  header deadline; there is no vendor timeout parameter to set. Meshy says
  to wait the `Retry-After` seconds between polls and up to 60 minutes per
  task (https://docs.meshy.ai/en/api/task-lifecycle).
- Downloads: `model_urls`, `texture_urls` and `thumbnail_url` are signed URLs
  on `assets.meshy.ai` that need no key; non-Enterprise tasks are deleted 3
  days after they finish (https://docs.meshy.ai/en/api/asset-retention).
- Pricing: https://docs.meshy.ai/en/api/pricing, summarised in the Billing
  notice. Credits are charged when a task is created and refunded only when
  it ends `FAILED`. Model ids in the examples (`meshy-6-lite`, `meshy-7.1`,
  `nano-banana`) are from https://docs.meshy.ai/en/api/models and the
  OpenAPI enums; `meshy-7` for geometry retires 2026-12-31
  (https://docs.meshy.ai/en/api/deprecations), so the examples do not use it.
- Rate limits: https://docs.meshy.ai/en/api/rate-limits. 20 requests a
  second (100 on Enterprise), 10 to 100 concurrent tasks by plan, shared
  across a team's keys. 429 `Rate limit exceeded` carries `Retry-After`; 429
  `NoMorePendingTasks...` (concurrent tasks) does not. `Retry-After` and the
  three `X-RateLimit-*` headers are forwarded.
- Errors: https://docs.meshy.ai/en/api/errors. Bodies are
  `{"message": "..."}` with 400, 401, 402 (not enough credits; also most
  creates on the Free plan), 403 (IP allowlist, plan, moderation, inactive
  team member), 404, 409 (only from `DELETE` on an in-progress task, which
  is not forwarded, so the manifest has no 409 message), 422 and 429.
- Left out on purpose:
  - `DELETE` on every task family: destructive (it removes the task and its
    files) and not needed to generate models; Meshy also warns it is not a
    cancel for running tasks.
  - The `GET .../:id/stream` SSE routes: polling covers the same updates,
    and a stream stays open for the whole task (often minutes), which a
    reviewer may not want held through the gateway. They answered 401 to a
    made-up key and can be added if wanted.
  - `GET /openapi/v1/usage/tasks` (https://docs.meshy.ai/en/api/usage):
    account usage records with per-task costs, Studio and Enterprise only.
  - Creative Lab and Text to Motion: not in the OpenAPI document; left out
    rather than guessed.
  - The `X-Meshy-Metadata` request header (Studio and Enterprise only), API
    key and webhook management (dashboard only, no API), and the remote MCP
    server at `https://mcp.meshy.ai/mcp` (OAuth).

## Verification

On 2026-12-02 `node scripts/probe.mjs meshy --key-env BOGUS` with a made-up
key returned HTTP 401 `{"message":"Invalid API key"}` and was classified
`invalid_api_key`; with no key the same route answers 401
`{"message":"Missing API key"}`. With a made-up key every allowed route
answered 401. That covers `POST` and `GET` on each task family, `GET` with
a UUID task id, the animation library and balance. An unknown path answers
404 `NoMatchingRoute`, so the 401s show the paths exist. **The probe has not
been run with a real key**; the assertions follow the documented balance
response and the OpenAPI `BalanceResponse` schema.
`node scripts/check-connectors.mjs meshy` and the ajv schema check pass.

## Icons

Meshy's brand and press pages refuse automated requests (403), and Simple
Icons has no Meshy icon. Both icons are the mark from the logo inlined in
the header of Meshy's documentation site (https://docs.meshy.ai/en, the
`62x24` light-theme `<svg>`). They keep its first five paths, the character
and the two sparkles, drop the "Meshy" wordmark path and are cropped to
`viewBox="1 0.5 22 22"`. `icon.svg` keeps the original black ink; `mark.svg`
is the same paths in `currentColor`. The logo is Meshy's trademark, used
here to identify the service; no licence is claimed.
