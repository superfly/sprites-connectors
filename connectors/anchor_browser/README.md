# Anchor Browser

Community submission (`owner: community`), not submitted by Anchor Browser.

## Docs

- Authentication: https://docs.anchorbrowser.io/for-agents and the
  `api_key_header` security scheme in Anchor's OpenAPI 3.1 spec
  (https://docs.anchorbrowser.io/openapi.yaml). Base URL
  `https://api.anchorbrowser.io` (the spec's only server), API key in the
  `anchor-api-key` header. Users create keys at
  https://app.anchorbrowser.io/api-keys. `Authorization: Bearer` is not
  accepted (it answers 401 like a missing key). Anchor's own Sprites guide,
  https://docs.anchorbrowser.io/integrations/sandboxes/fly-sprites, sets up
  a custom Sprites connector with the same header, base URL and test request.
- Probe: `GET /v1/sessions/all/status`,
  https://docs.anchorbrowser.io/api-reference/browser-sessions/list-all-sessions-status.
  Lists the status of the browser sessions associated with the key, starts no
  browser and spends no credits; it is the check Anchor's errors page and
  Sprites guide use to see what is running. The response is the
  `SessionListResponse` object `{"data": {"count": N, "items": [...]}}`
  (`{"data":{"count":0,"items":[]}}` with nothing running, per the Sprites
  guide). Asserts `data` is an object, `data.count` an integer, `data.items`
  a list, and `message` and `error` (the two error fields Anchor uses) are
  absent. `GET /v1/billing` would also prove the key but is a billing route.
- Routes, each in the OpenAPI spec and API reference:
  - `POST /v1/sessions`,
    https://docs.anchorbrowser.io/api-reference/browser-sessions/start-browser-session
    (guide: https://docs.anchorbrowser.io/quickstart/browser-sessions).
    Returns `data.id`, `data.cdp_url` and `data.live_view_url`. Both URLs
    point at Anchor hosts outside the gateway (`connect.anchorbrowser.io`,
    `live.anchorbrowser.io`) and carry a session token, so anyone holding
    one can reach the browser until the session ends; the Sprite connects to
    the CDP URL directly, without the API key.
    The session-create schema can load profiles by name, and identities,
    integrations, volumes and extensions by ID. Blocking their management
    routes does not make these resources read-only: `browser.profile.persist`
    saves profile changes, identity authentication can refresh saved login
    state, and a mounted volume receives downloads unless
    `browser.volume.read_only` is true. These body options cannot be filtered
    by this path-and-method allowlist; the Scope notice discloses them.
  - `DELETE /v1/sessions/:session_id`,
    https://docs.anchorbrowser.io/api-reference/browser-sessions/end-browser-session.
    Kept because a session bills until it ends, and Anchor tells every
    caller to end the sessions it creates. Because `/v1/sessions/all/status`
    uses `all` literally, `:session_id` never matches `all`, so
    `DELETE /v1/sessions/all` (end every session) stays refused.
  - `GET /v1/sessions/all/status` (probe route, above).
  - `POST /v1/tools/perform-web-task`,
    https://docs.anchorbrowser.io/api-reference/ai-tools/perform-web-task
    (guide: https://docs.anchorbrowser.io/agentic-browser-control/ai-task-completion).
    `sessionId` goes in the query string; a `sessionId` in the body is
    ignored. Without one, the task starts its own browser and leaves it open.
    The Sprites guide says to use this route (`perform_web_task`,
    `Tools.performWebTask`) behind a gateway, because the SDK helpers
    `agent.task` and `agentTask` build a CDP address from the base URL and
    fail.
  - `GET /v1/tools/perform-web-task/:workflow_id/status`,
    https://docs.anchorbrowser.io/api-reference/ai-tools/get-perform-web-task-status.
    Workflow IDs look like `perform-web-task-execution-<uuid>-<uuid>` and fit
    the default `:param` rule. `COMPLETED` describes the workflow, not task
    success: the task-completion guide documents `result.status: error`
    inside a completed workflow. Check the nested result and end `sessionId`
    on success or failure; polling does not stop browser billing.
  - `POST /v1/tools/fetch/webpage` (Web Unlocker),
    https://docs.anchorbrowser.io/api-reference/tools/web-unlocker (guide:
    https://docs.anchorbrowser.io/advanced/web-unlocker). Returns the page
    itself, not JSON. Requests are "capped at about two minutes" when a
    CAPTCHA must be solved; there is no timeout parameter, so a slow
    challenge can meet the gateway's 120-second deadline. The example sets
    `return_partial_on_timeout: true` (the default), which returns what has
    rendered instead of a 504.
  - `POST /v1/tools/screenshot`,
    https://docs.anchorbrowser.io/api-reference/tools/screenshot-webpage
    (guide: https://docs.anchorbrowser.io/tools/screenshot-webpage). Returns a
    PNG.
  - `POST /v1/tools/page-pdf`,
    https://docs.anchorbrowser.io/api-reference/tools/get-page-pdf. Returns a
    PDF.
- Timeouts: Sprites waits 120 seconds for response headers. The web task
  example uses `async: true` and polls; a synchronous task has no
  overall-timeout parameter (only `max_steps` and a per-model-call
  `llm_timeout`). The session example sets `timeout.max_duration` 10 and
  `idle_timeout` 3 minutes as a billing safety net
  (https://docs.anchorbrowser.io/advanced/session-timeout).
- Pricing: https://docs.anchorbrowser.io/pricing. One credit is one US dollar;
  the Free plan has 5 credits a month. Browsers cost $0.01 each plus $0.05 per
  browser hour, metered in full minutes. Anchor Proxy data costs $8 per GB;
  proxyless and bring-your-own-proxy egress costs $0.20 per GB. AI steps cost
  $0.01 to $0.10 each by model tier, and Web Unlocker costs $0.005 per
  successful fetch with no browser-hour or proxy charge; failed fetches
  are not billed. The default task model, GPT-5.6 Luna, is in the $0.05
  Standard tier and `max_steps` defaults to 200, so the example sets
  `max_steps: 20`. The pricing page lists no price for the screenshot and PDF
  tools, or for polling a task and ending sessions; the Billing notice
  distinguishes unlisted tool fees from metered browser usage, and the
  screenshot and PDF titles explicitly warn that browser usage spends
  credits. `session.x402: true` (in the session
  schema) lets the browser pay x402-protected resources through Amazon
  Bedrock AgentCore Payments, which the Billing notice mentions.
- Errors and rate limits: https://docs.anchorbrowser.io/errors. Error bodies
  vary: `{"message": "Unauthorized, please log in."}` for a missing key,
  `{"error": "Invalid API Key"}` for a wrong one, `{"error": {"code",
  "message"}}` for invalid JSON, 404 and most 429s, and `{"error": "..."}`
  strings for field validation (a JSON array inside the string), 402, 403,
  422 and the concurrent browser 429. A bad key is always 401, so the probe
  has no `errors` rules; 403 means a cost limit, a locked account or a plan feature, not a bad key.
  429 comes from the per-minute session creation rate (with `Retry-After`)
  or the concurrent browser limit (without it); Web Unlocker allows 2,000
  requests per minute per key. `Retry-After` and `x-request-id` (on every
  response, for support) are forwarded.
- Left out on purpose:
  - `GET /v1/sessions/:session_id`: returns the session's stored
    `configuration`, and a bring-your-own-proxy session is created with the
    proxy's `username` and `password`; the docs do not say these are
    redacted on read. The other session reads and analytics
    (`GET /v1/sessions`, `GET /v1/sessions/history`, which carry API key
    names, browser IPs and credit usage) are left out too, as are
    `POST /v1/sessions/async` and its status route.
  - `DELETE /v1/sessions/all`: ends every session on the key, including
    other workloads'.
  - Session tokens (`/v1/sessions/:id/tokens*`), which mint CDP and live view
    URLs; recordings (`/recordings*`, including delete); tags, pages, uploads,
    downloads and agent files; OS-level mouse, keyboard, clipboard, scroll,
    goto and screenshot routes (step-by-step control goes over CDP instead,
    as the Sprites guide does); agent pause, resume and human-intervention
    routes.
  - `POST /v1/tools/execute-code`: runs TypeScript server-side with an
    injected `anchorClient`, which could reach Anchor routes this allowlist
    refuses.
  - Batch sessions (`/v1/batch-sessions*`, up to 5,000 browsers per call),
    automation tasks (`/v1/task*`, `/v2/tasks*`: create, deploy, delete),
    profiles, applications and identities (stored logins and credentials,
    with deletes), integrations (1Password credentials), extensions,
    certificates, volumes and volume files, webhooks (signing secrets),
    events.
  - `GET /v1/billing`, the unauthenticated agent-access key flow
    (`/v1/agent-access*`, hidden in the spec), and the hosted MCP servers
    `/v1/mcp` and `/v1/mcp/browser`.

## Verification

On 2026-12-11 `BOGUS=not-a-real-key node scripts/probe.mjs anchor_browser --key-env BOGUS`
returned HTTP 401 and was classified `invalid_api_key`. With curl, a request
with no key and one with an empty `anchor-api-key` both returned 401
`{"message":"Unauthorized, please log in."}`, `Authorization: Bearer
not-a-real-key` returned the same, and `anchor-api-key: not-a-real-key`
returned 401 `{"error":"Invalid API Key"}`.

The same made-up key sent to every allowed route (`POST /v1/sessions`,
`DELETE /v1/sessions/<uuid>`, `GET /v1/sessions/all/status`,
`POST /v1/tools/perform-web-task`,
`GET /v1/tools/perform-web-task/perform-web-task-execution-<uuid>-<uuid>/status`,
`POST /v1/tools/fetch/webpage`, `POST /v1/tools/screenshot` and
`POST /v1/tools/page-pdf`) returned 401 `{"error":"Invalid API Key"}`. An
unknown top-level path, `GET /v1/does-not-exist-xyz`, returned 404
`{"error":{"code":404,"message":"Not found"}}`, but unknown paths under
`/v1/tools/` and `/v1/sessions/` also return 401, because Anchor checks the
key before routing there. So the 401s confirm the host and the auth check,
and the exact paths and methods rest on the OpenAPI spec and API reference
pages linked above.

**The probe has not been run with a real key**; no Anchor key was available.
The assertions follow the documented `SessionListResponse` schema and the
empty-account body in Anchor's Sprites guide.
`node scripts/check-connectors.mjs anchor_browser` and the ajv schema check
pass.

## Icons

Both SVGs come from the [generic connector template](../../template/connector/).
They are placeholders, not Anchor's logo, and do not meet CONTRIBUTING.md's
vendor-logo requirement. No separate licence for the template artwork is
recorded in this repository; no vendor-logo licence is claimed.

Section 7 of [Anchor's terms of use](https://anchorbrowser.io/terms) names
the Anchor logo as Anchor's mark and requires written consent to use,
copy or display the site's materials for other purposes.
Anchor links its [media kit](https://www.notion.so/Anchor-Browser-Media-Kit-29195a6988f380fcbfc1d98316069914)
from its website, but no explicit reuse licence was found. **Before merge,
obtain permission or an explicitly licensed vendor asset, replace both
placeholders and record the asset URL and licence here.** Passing the SVG
safety checks does not resolve this requirement.
