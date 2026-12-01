# Liquid AI Decisions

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
- Name: the Liquid API also has OpenAI-compatible chat, files and batch
  endpoints under `/openai/v1`, which this connector does not forward. The
  name `liquid_ai_decisions` matches that narrower scope. If reviewers would
  rather ship one `liquid_ai` connector that can later grow to cover chat,
  the name has to change before release.
- Probe: `GET /decisions/v1/models`,
  https://docs.liquid.ai/api/reference/decision-models/list-decision-models.
  It returns `{"models": [{"name", "description", "release_date",
  "input_modalities"}]}` for the decision models the organization can call.
  It runs no model. Only decisions and chat completions are priced, and
  only those count toward rate limits
  (https://docs.liquid.ai/api/reference/rate-limits). The probe asserts that
  `models` is a list, that every entry's `name` is non-empty text, and that
  `error` (the OpenAI-shaped error wrapper) is absent. An empty list passes,
  because the probe checks the key, not model access. A wrong or missing key
  is 401 `invalid_api_key`, so there are no `errors` rules. The 403
  `permission_error` in the error codes page is for features an organization
  has not enabled, not for bad keys. The alternative probes are worse:
  `POST /decisions/v1/systemone` is billed, `GET /openai/v1/models` is
  outside the forwarded scope, and `GET /v1/models` does not exist (404).
- Routes:
  - `GET /decisions/v1/models`:
    https://docs.liquid.ai/api/reference/decision-models/list-decision-models
  - `POST /decisions/v1/systemone`:
    https://docs.liquid.ai/api/reference/decision-models/make-decisions, with
    the guide at https://docs.liquid.ai/api/guides/decisions and every
    question type (choice, score, noul, text, number, date, spans, box,
    boxes) at https://docs.liquid.ai/lfm/models/d1. This is TypeSafe's
    System One API, so TypeSafe SDKs work with the base URL
    `https://api.liquid.ai/decisions` routed through the gateway. Two limits
    from the guide: the TypeScript SDK needs `compression: false`, because
    the API refuses zstd-compressed bodies, and the SDKs read only Noul,
    Choice and Score answers, so typed questions, images and audio go over
    plain HTTP.
  Both paths appear in Liquid's published OpenAPI document
  (https://docs.liquid.ai/api/openapi.json).
- Pricing: https://docs.liquid.ai/lfm/models/d1#pricing and
  https://www.liquid.ai/pricing. Decisions are billed on input tokens only:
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
- Limits: requests may be up to 4.5 MB and 128 questions, and images and
  audio go inline as base64 (remote URLs are refused). Validation errors are
  422. Decision models answer in one forward pass and generate no tokens, so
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
  - The OpenAI-compatible endpoints under `/openai/v1`: chat completions,
    models, files and batches (including batch creation and
    `POST /openai/v1/batches/{id}/cancel`). They are out of scope for this
    first slice.
  - Presigned batch uploads (`POST /v1/files`,
    https://docs.liquid.ai/api/guides/batch). They only feed batches, which
    are out of scope, and the client uploads straight to the presigned URL.
  - Anything in Liquid Console: key management, billing, members and
    organization settings. The API has no endpoints for these.

## Verification

On 2026-12-01, `BOGUS=not-a-real-key node scripts/probe.mjs
liquid_ai_decisions --key-env BOGUS` got HTTP 401 and was classified
`invalid_api_key`. With curl and the same made-up key, `GET
/decisions/v1/models` and `POST /decisions/v1/systemone` each answered 401
`{"error": {"message": "Invalid API key provided.", "type":
"authentication_error", "param": null, "code": "invalid_api_key"}}`. A
request with no key got the same answer. Liquid checks the key before
routing: an undocumented `GET /decisions/v1/nope` also answers 401, while
`GET /v1/models` is a plain 404 HTML page. So a 401 here does not prove that
a path exists. Both forwarded routes are confirmed instead by Liquid's
OpenAPI document and reference pages.

**The probe has not been run with a real key.** No Liquid key was
available, so the assertions follow the documented response.
`node scripts/check-connectors.mjs liquid_ai_decisions` and the ajv schema
check pass.

## Icons

Liquid AI publishes no brand page. Both icons are the drop mark from the logo
on Liquid's own site (https://www.liquid.ai/logos/liquid-ai-black.svg). They
use the last three paths of that file, merged into one path and cropped to
`viewBox="0 0 744 896"`; the "Liquid" wordmark paths are dropped.
`icon.svg` keeps the original black ink, and `mark.svg` is the same path in
`currentColor`. The logo is Liquid AI's trademark, used here to identify the
service; no licence is claimed.
