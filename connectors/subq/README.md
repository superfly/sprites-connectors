# SubQ

Community submission (`owner: community`), not submitted by SubQ
(Subquadratic). The candidate came from the connector-factory bot; every claim
below was checked against SubQ's own documentation
(https://docs.subq.ai/llms-full.txt, all pages as Markdown) on 2026-12-03.

## Docs

- Authentication: https://docs.subq.ai/ and
  https://docs.subq.ai/using-the-api/savant-faq/ ("How do I create and use an
  API key?"). Base URL `https://api.subq.ai` (SDK base `https://api.subq.ai/v1`),
  `Authorization: Bearer <key>`. Keys are created at
  https://console.subq.ai/api-keys and start with `sk-`. Every documented
  route, the Decisions API included, takes the bearer header. One key works for
  Savant and Snap.
- Probe: `GET /v1/files?limit=1`, https://docs.subq.ai/endpoints/files-api/#list-files.
  Returns `{"object": "list", "data": [...], "first_id", "last_id", "has_more"}`;
  `data` is empty for an organization with no uploads. It runs no inference, so
  it costs nothing, and `limit=1` keeps the response small. Asserts `object`
  equals `list`, `data` is a list and `error` (the OpenAI-style error wrapper)
  is absent. A missing or wrong key is 401 `invalid_api_key`, which needs no
  rule. The Files API documents one other auth-related failure, 403
  `org_suspended`; that is not a bad key, so it has no rule and is reported as
  an unexpected response.
  `GET /v1/models` cannot be the probe: it is open and answered 200 with the
  model list both with no `Authorization` header and with a made-up key
  (tested 2026-12-03). The docs say it lists "the models your key can use", but
  the live route does not check the key.
- Routes:
  - `GET /v1/models`: https://docs.subq.ai/endpoints/models-api/
  - `POST /v1/chat/completions`: https://docs.subq.ai/endpoints/chat-completions-api/
    (OpenAI-compatible, SubQ Savant, SSE with `stream: true`)
  - `POST /v1/responses`: https://docs.subq.ai/endpoints/responses-api/
    (stored turns, `previous_response_id` or `conversation`, server-side
    `web_search_preview` tool, SSE)
  - `POST /v1/systemone`: https://docs.subq.ai/endpoints/decisions-api/
    (SubQ Snap noul, choice and score questions; not OpenAI-compatible)
  - `GET` and `POST /v1/files`, `GET` and `DELETE /v1/files/:file_id`:
    https://docs.subq.ai/endpoints/files-api/ (multipart upload with
    `purpose=assistants`, list, retrieve, delete). File ids look like `file_abc123` and
    fit the default `:param` rule.
  - `GET /v1/conversations/:conversation_id`,
    `GET /v1/conversations/:conversation_id/items`,
    `GET` and `DELETE /v1/conversations/:conversation_id/items/:item_id`:
    https://docs.subq.ai/endpoints/conversations-api/ (reads of the
    conversations that `POST /v1/responses` creates, and deleting one item;
    ids `conv_...`).
- Timeouts: neither Chat Completions nor Responses documents a server-side
  timeout parameter, and Savant always reasons before answering (default
  `high` effort, 4M-token context). Sprites waits 120 seconds for response
  headers, so the examples use `reasoning_effort: "low"` and the notes say to
  stream long requests. SubQ's own examples use a 60-second client timeout.
- Response headers: `x-request-id` is forwarded; SubQ's support page asks for it
  when reporting API errors (https://docs.subq.ai/using-the-api/support/). The
  Files API does not return it. SubQ sends no `Retry-After` or `x-ratelimit-*`
  headers (https://docs.subq.ai/using-the-api/rate-limits/).
- Errors: Chat Completions, Responses, Files and Conversations use
  `{"error": {"message", "type", "code", "param"}}` with 400, 401
  (`invalid_api_key`), 402 (`insufficient_credits`), 403 (`model_not_allowed`,
  `org_suspended`, `zero_data_retention`, `access_denied`), 404, 413, 422, 429,
  502, 503 (`authorization_failed`, key lookup unavailable), 504 and 529.
  Decisions uses `{"detail": {"error_type", "message"}}` with 400, 401, 402,
  403, 422, 429, 503 and 529.
- Pricing (https://docs.subq.ai/using-the-api/models/): Savant 1.4 $0.10 per
  million input tokens, $0.01 cached input, $0.50 output (reasoning bills as
  output); Snap 1.2 $0.04 per million input tokens, output free. A 429 is not
  charged. The Responses web search tool has no separate fee, but its usage
  fields say a web search loop counts the input tokens once per round
  (https://docs.subq.ai/endpoints/responses-api/#usage-fields), so the
  Billing notice and the Responses example say so.
- Rate limits (https://docs.subq.ai/using-the-api/rate-limits/): per
  organization and per model, in requests, tokens and concurrent requests per
  minute (Snap 1,200 RPM and 100 concurrent; Savant 250 RPM and 10 concurrent).
- Data retention (https://docs.subq.ai/using-the-api/data-retention/): uploaded
  files and Responses turns are kept until deleted; Chat Completions and
  Decisions inputs are deleted within 60 days, except PDF and Word files sent
  inline as `file_data` on Chat Completions, which are kept and cannot be
  deleted through the API. A "Stored data" notice tells users this, including
  the inline-file exception, and that whole conversations can only be deleted
  outside Sprites.
- Deletes (https://docs.subq.ai/endpoints/files-api/#delete-file and
  https://docs.subq.ai/endpoints/conversations-api/#items):
  `DELETE /v1/files/:file_id` and
  `DELETE /v1/conversations/:conversation_id/items/:item_id` are forwarded
  so a Sprite can clean up what it stored. Both run no inference.
- Left out on purpose:
  - `DELETE /v1/conversations/:conversation_id`: it deletes every item and
    response in the conversation, including responses other turns may
    continue from, and cannot be undone.
  - `POST /v1/conversations`, `POST /v1/conversations/:conversation_id`
    (replaces metadata) and `POST /v1/conversations/:conversation_id/items`:
    writes to stored history that a Sprite does not need, since
    `POST /v1/responses` creates and continues conversations itself.
  - API keys, billing, organization and member management live only in the
    console (https://console.subq.ai) and have no documented API.
  - There is no Batches API.

## Verification

On 2026-12-03:

- `BOGUS=not-a-real-key node scripts/probe.mjs subq --key-env BOGUS` sent
  `GET https://api.subq.ai/v1/files?limit=1`, got HTTP 401
  `{"error": {"type": "authentication_error", "code": "invalid_api_key", ...}}`
  and printed `FAIL invalid_api_key`.
- With the same made-up key, every allowed route answered 401 except
  `GET /v1/models`, which answered 200 (it is open, see above):
  `GET /v1/files`, `POST /v1/files`, `GET /v1/files/file_abc123`,
  `POST /v1/chat/completions`, `POST /v1/responses`, `POST /v1/systemone`
  (401 with the Decisions `detail` shape), and the three conversation reads.
  The three `POST` routes validate the body before the key, so they need a
  valid body to reach the 401; an empty body gets 400 (`validation_error`) or,
  on Decisions, 422. Unknown routes answer 404
  `{"error": {"code": "not_found", "message": "Route GET /v1/nonexistent not found"}}`,
  as do `GET /nope`, `GET /v1/chat/completions` and `GET /v1/responses/resp_abc`,
  so the 401s confirm each listed path and method exists (rechecked
  2026-12-03).
- The two `DELETE` routes were added on 2026-12-03 from the docs. A made-up
  key gets 401 on both, but `DELETE /v1/nonexistent` also gets 401, so that
  does not confirm the paths; they rest on the docs.
- **The probe has not been run with a real key**; no SubQ key was available.
  The assertions follow the documented list-files response.
- `node scripts/check-connectors.mjs subq` and the ajv schema check pass.

## Icons

Both icons are the SubQ symbol, five squares on a 3×3 grid, that SubQ serves
as the logo of its documentation site
(https://docs.subq.ai/logos/subq_symbol.svg). `icon.svg` keeps its colours
(`#FFE237`, `#0834BC`, `#888888`, `#EB521E`, `#3F7D31`) with the
`aria-label` dropped; `mark.svg` is the same squares in `currentColor`.
https://subq.ai/favicon.svg is the same symbol with the colours in other
positions. SubQ publishes no brand page or icon licence; the logo is
Subquadratic's trademark, used here to identify the service; no licence is
claimed. It is not in Simple Icons.
