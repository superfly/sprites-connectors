# Liquid AI

Community submission (`owner: community`), not submitted by Liquid AI.

## Docs

- Authentication: https://docs.liquid.ai/api/reference/overview
  ("Authentication"). One host, `https://api.liquid.ai`, and
  `Authorization: Bearer $LIQUID_API_KEY`. Keys are created on
  https://console.liquid.ai/dashboard/api-keys and shown once
  (https://docs.liquid.ai/api/quickstart). No request headers are forwarded.
  `Retry-After` and the six `x-ratelimit-*` headers are forwarded, as the
  rate limits page documents them
  (https://docs.liquid.ai/api/reference/rate-limits).
- Name: `liquid_ai`, because the connector covers both the OpenAI-compatible
  chat endpoints under `/openai/v1` and the decision endpoints under
  `/decisions/v1`, and may later grow to files and batches.
- Probe: `GET /decisions/v1/models`,
  https://docs.liquid.ai/api/reference/decision-models/list-decision-models.
  It returns `{"models": [{"name", "description", "release_date",
  "input_modalities"}]}` for the decision models the organization can call.
  It runs no model. Only chat completions and decisions are priced, and
  only those count toward rate limits
  (https://docs.liquid.ai/api/reference/rate-limits). The probe asserts that
  `models` is a list, that every entry's `name` is non-empty text, and that
  `error` (the OpenAI-shaped error wrapper) is absent. An empty list passes,
  because the probe checks the key, not model access. A wrong or missing key
  is 401 `invalid_api_key`, so there are no `errors` rules. The 403
  `permission_error` in the error codes page is for features an organization
  has not enabled, not for bad keys. `GET /openai/v1/models` is an equally
  free check; the decision list is used because its body is smaller (decision
  models only). `POST /decisions/v1/systemone` and chat completions are
  billed, and `GET /v1/models` does not exist (404).
- Routes:
  - `GET /openai/v1/models`:
    https://docs.liquid.ai/api/reference/models/list-models. Returns
    `{"object": "list", "data": [{"id", "object", "created", "owned_by"}]}`.
  - `GET /openai/v1/models/:model`:
    https://docs.liquid.ai/api/reference/models/retrieve-model. Model ids
    contain `.` (`lfm3-1.7b`, `lfm2.5-24b-a2b`), so `path_param` adds `.` to
    the default set.
  - `POST /openai/v1/chat/completions`:
    https://docs.liquid.ai/api/reference/chat/chat-completions, with the
    guide at https://docs.liquid.ai/api/guides/text-generation. It follows
    OpenAI's chat completions API (streaming, tools, `response_format`,
    images, audio input and spoken replies on the audio models), so OpenAI
    SDKs can use the connection's gateway base URL with `/openai/v1`
    appended and a placeholder API key such as `sprites`. The gateway
    supplies the saved Liquid key. Liquid documents no timeout parameter,
    so the example caps `max_tokens` and its notes say to stream long
    generations (especially from the reasoning model `lfm2.5-24b-a2b`) to
    get headers back within the gateway's 120 seconds.
  - `GET /decisions/v1/models`:
    https://docs.liquid.ai/api/reference/decision-models/list-decision-models
  - `POST /decisions/v1/systemone`:
    https://docs.liquid.ai/api/reference/decision-models/make-decisions, with
    the guide at https://docs.liquid.ai/api/guides/decisions and every
    question type (choice, score, noul, text, number, date, spans, box,
    boxes) at https://docs.liquid.ai/lfm/models/d1. This is TypeSafe's
    System One API, so TypeSafe SDKs can use the connection's gateway base
    URL with `/decisions` appended and a placeholder API key. Two limits
    from the guide: the TypeScript SDK needs `compression: false`, because
    the API refuses zstd-compressed bodies, and the SDKs read only Noul,
    Choice and Score answers, so typed questions, images and audio go over
    plain HTTP.
  All five paths appear in Liquid's published OpenAPI document
  (https://docs.liquid.ai/api/openapi.json).
- Pricing: https://www.liquid.ai/pricing and
  https://docs.liquid.ai/lfm/models/d1#pricing. Chat completions are billed
  per input and output token, per million: `lfm3-1.7b` $0.08 in and $0.20
  out, `lfm3-vl-2b` $0.10 and $0.50, `lfm3-audio-2b` and `lfm3-omni-2b`
  $0.10 and $1.00 for text and $2.00 and $10.00 for audio, and
  `lfm2.5-24b-a2b` $0.05 and $0.70, with lower cached-input prices. Chat
  responses report `usage` with `cost` for priced models. Decisions are billed on input tokens only:
  `d1.2` costs $0.02 and `d1.2-ultra` $0.042 per million input tokens, and
  output is free. A request pays for its state, images and audio once, plus
  each question's own tokens. Images cost 1.5 tokens per 32×32 patch, and
  audio costs 10 tokens per second. The response's `usage` reports
  `input_tokens`, plus `cost` for priced models. New organizations get $2 of
  free credit. `d1.1`, `d1-ultra` and `d1` are deprecated
  (https://docs.liquid.ai/lfm/help/deprecations). Liquid's X account
  announced `d1.3-ultra` on 2026-11-27, but as of 2026-12-01 it is not in
  the API docs, the OpenAPI document or the pricing page. The connector
  therefore neither names it nor prices it.
- Limits: chat bodies may be up to 4 MB (16 MB for audio models), and
  images may be linked by URL. Decision requests may be up to 4.5 MB and 128
  questions, and images and audio go inline as base64 (remote URLs are
  refused). Decision validation errors are 422. Decision models answer in one forward pass and generate no tokens, so
  there is no timeout parameter to set below the gateway's 120-second
  response deadline. The large-request concern behind the Tavily crawl
  example does not apply here. A backend timeout returns 504
  `upstream_timeout`.
- Errors use OpenAI's shape, `{"error": {"message", "type", "param",
  "code"}}`, with 400, 401, 402 (`insufficient_quota`), 403, 404 (unknown
  model), 413, 422, 429 (`rate_limit_exceeded`, with `Retry-After`), 499,
  502, 503 (`server_is_overloaded`, with `Retry-After`) and 504
  (https://docs.liquid.ai/api/reference/error-codes). Rate limits are per
  organization and model and are listed on the console's Models page.
- Left out on purpose:
  - OpenAI-compatible files and batches under `/openai/v1`
    (`GET /openai/v1/files`, `/files/{id}`, `/files/{id}/content`,
    `GET`/`POST /openai/v1/batches`, `/batches/{id}` and
    `POST /openai/v1/batches/{id}/cancel`). The Batch API needs to be enabled
    per organization (403 `batch_api_not_enabled`), and batch input only
    arrives through presigned uploads, below.
  - Presigned batch uploads (`POST /v1/files`,
    https://docs.liquid.ai/api/guides/batch). They only feed batches, and the
    client uploads straight to the presigned URL on another host.
  - Anything in Liquid Console: key management, billing, members and
    organization settings. The API has no endpoints for these.

## Verification

On 2026-12-01, `BOGUS=not-a-real-key node scripts/probe.mjs liquid_ai
--key-env BOGUS` got HTTP 401 and was classified `invalid_api_key`. With curl
and the same made-up key, `GET /openai/v1/models`,
`GET /openai/v1/models/lfm3-1.7b`, `POST /openai/v1/chat/completions`,
`GET /decisions/v1/models` and `POST /decisions/v1/systemone` each answered
401
`{"error": {"message": "Invalid API key provided.", "type":
"authentication_error", "param": null, "code": "invalid_api_key"}}`. A
request with no key got the same answer. Liquid checks the key before
routing: undocumented `GET /decisions/v1/nope` and `GET /openai/v1/nope`
also answer 401, while `GET /v1/models` is a plain 404 HTML page. So a 401
here does not prove that a path exists. All five forwarded routes are confirmed instead by Liquid's
OpenAPI document and reference pages.

**The probe has not been run with a real key.** No Liquid key was
available, so the assertions follow the documented response.
`node scripts/check-connectors.mjs liquid_ai` and the ajv schema
check pass.

## Icons

Liquid AI publishes no brand page. Both icons are the drop mark from the logo
on Liquid's own site (https://www.liquid.ai/logos/liquid-ai-black.svg). They
use the last three paths of that file, merged into one path and cropped to
`viewBox="0 0 744 896"`; the "Liquid" wordmark paths are dropped.
`icon.svg` keeps the original black ink, and `mark.svg` is the same path in
`currentColor`. The logo is Liquid AI's trademark, used here to identify the
service; no licence is claimed.
