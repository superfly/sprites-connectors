# Together AI

Community submission (`owner: community`), not submitted by Together AI.

## Docs

- Authentication: https://docs.together.ai/docs/api-keys-authentication.
  `Authorization: Bearer <key>` on every request. Keys are created per
  project at https://api.together.ai/settings/projects/~current/api-keys,
  shown once, and reach only that project's resources. Legacy
  keys, scoped to the organization's default project, still work but
  Together marks them deprecated.
  The Messages API also accepts `x-api-key`, but documents that
  `Authorization` takes precedence, so bearer works for every route.
- Base URL: `https://api.together.ai`, the `servers` entry in Together's
  OpenAPI spec (https://docs.together.ai/openapi.yaml) and the base URL on the
  OpenAI compatibility page
  (https://docs.together.ai/docs/inference/openai-compatibility). The US-only
  `us-api.together.ai` endpoint
  (https://docs.together.ai/docs/serverless/geo-specific-inference) serves
  fewer models at 1.25× the price and would need its own connector. The legacy
  `api.together.xyz` host is not used.
- Probe: `GET /v3/whoami`, "Identify the caller",
  https://docs.together.ai/reference/whoami. It returns the key's id,
  organization and, for project keys, project, and runs no inference. The
  probe asserts that `type` is `project_api_key` or `org_api_key` (the two
  API-key variants of `WhoamiResponse` in the OpenAPI spec), that
  `api_key.id` and `organization.id` are non-empty strings, and that `error`
  (Together's error wrapper) is absent. A wrong key is 401
  `{"error": {"message": "invalid credentials", "type": "authentication_error"}}`,
  so no `errors` rule is needed. The spec lists 403 for "authentication failed
  or permission denied". The error codes page describes 403 as a model,
  feature or blocked-account problem, not a bad key, so 403 is left
  unclassified.
  The candidate request suggested `GET /v1/models` as the probe. It is not
  used because Together's OpenAPI spec and API reference do not document it.
  The compatibility page only lists it as "Supported", with no response
  schema. The Messages API page says it "returns Together's own response
  format", and the probe can only assert on a JSON object.
- Routes. Each one answered 401 to a made-up key (see Verification):

  | Route | Docs |
  | --- | --- |
  | `GET /v3/whoami` | https://docs.together.ai/reference/whoami |
  | `GET /v1/models` | https://docs.together.ai/docs/inference/openai-compatibility (compatibility matrix: `models.list`) |
  | `POST /v1/chat/completions` | https://docs.together.ai/reference/chat-completions |
  | `POST /v1/completions` | https://docs.together.ai/reference/completions |
  | `POST /v1/responses` | https://docs.together.ai/docs/inference/responses-api |
  | `POST /v1/messages` | https://docs.together.ai/docs/inference/messages-api |
  | `POST /v1/images/generations` | https://docs.together.ai/reference/post-images-generations |
  | `POST /v1/audio/speech` | https://docs.together.ai/reference/audio-speech |
  | `POST /v1/audio/transcriptions` | https://docs.together.ai/reference/audio-transcriptions |
  | `POST /v1/audio/translations` | https://docs.together.ai/reference/audio-translations |
  | `GET /v1/voices` | https://docs.together.ai/reference/voices-list |
  | `POST /v2/videos` | https://docs.together.ai/reference/create-videos |
  | `GET /v2/videos/:id` | https://docs.together.ai/reference/get-videos-id |

  Video job ids are UUIDs (https://docs.together.ai/docs/inference/videos/overview)
  and fit the default `:param` rule.
- Audio uploads: Transcription and translation accept a file or a public
  HTTP(S) audio URL in the multipart `file` field. The gateway caps the entire
  request body at 8,000,000 bytes, including multipart overhead. Use a URL for
  larger recordings.
- Pricing: per token for chat, completions, Responses and Messages; per image
  or megapixel for images; per character for speech; per audio minute for
  transcription; per video for video. See
  https://docs.together.ai/docs/serverless/models and
  https://docs.together.ai/docs/serverless/overview. The authentication page
  warns that a key "can spend your credit balance, which auto-recharge tops
  back up", and that per-key spend caps are not available.
- Timeouts: Together's inference routes have no timeout parameter in the
  OpenAPI spec. Sprites waits 120 seconds for response headers, so the usage
  notes recommend `stream: true` (SSE, documented on the chat, Responses and
  Messages pages) or a modest `max_tokens` for long generations. Video
  generation is asynchronous (create, then poll).
- Errors: https://docs.together.ai/docs/error-codes. The body is
  `{"error": {"message", "type", "code"}}`. `/v1/messages` uses Anthropic's
  `{"type": "error", "error": {...}, "request_id"}`. Statuses are 400, 401, 402
  (spend cut-off or the model needs positive credit), 403 (model or feature
  not available, account blocked), 404, 413, 429, 500, 503, 504, 524 and 529.
- Rate limits: https://docs.together.ai/docs/serverless/rate-limits. These are
  dynamic per model and not published as numbers. Together answers 429 or 503
  under load and recommends exponential backoff. No `Retry-After` or rate-limit
  headers are documented, so none are forwarded. `x-request-id`, which the
  inference routes return (seen on 2026-11-30), is forwarded for support
  requests.
- Left out on purpose:
  - Embeddings and rerank (`POST /v1/embeddings`, `POST /v1/rerank`). The
    serverless catalog (https://docs.together.ai/docs/serverless/models) has
    no embedding or rerank models, so both need a dedicated endpoint, and
    dedicated model inference is served from `https://api-inference.together.ai`
    (https://docs.together.ai/docs/dedicated-endpoints/requests), not this
    connector's base URL. That host would need its own connector. The rerank
    guide's curl examples still use `api.together.ai`.
  - API key and project management (`/v1/projects`) and billing usage
    (`/v1/billing/usage`).
  - Files (upload and delete) and batches (`/v1/files*`, `/v1/batches*`).
  - Fine-tuning, shaping, post-training and RL (`/v1/fine-tunes*`,
    `/v1/shaping*`, `/v1/rl/*`) and evaluations (`/v1/evaluation*`).
  - Dedicated endpoint, model, deployment, rollout and experiment management
    (`/v2/projects/*`, `/v2/organizations/*`, `/v1/deployments*`).
  - GPU clusters (`/v1/compute/*`).
  - The queue API (`/v1/queue/*`, which includes clearing a model's jobs).
  - The realtime WebSocket routes (`/v1/realtime`,
    `/v1/audio/speech/websocket`).
  - `POST /v1/messages/count_tokens`. The Messages page lists it, but it
    answered 404 on 2026-11-30.
  - No request headers are forwarded. Together's own Messages example sends
    `anthropic-version`, but a bearer request without it reached the
    authentication check. Whether a good key needs it is untested.

## Verification

On 2026-11-30:

- `BOGUS=not-a-real-key node scripts/probe.mjs together_ai --key-env BOGUS`
  returned HTTP 401 and was classified `invalid_api_key`.
- With the same made-up bearer key, curl to each allowed route returned 401:
  `GET /v3/whoami`, `GET /v1/models`, `POST` to `/v1/chat/completions`,
  `/v1/completions`, `/v1/images/generations` and `/v1/audio/speech` (with
  an empty JSON body),
  `/v1/responses` and `/v1/messages` (with a model set; without one they
  answer 400 before checking auth), `/v1/audio/transcriptions` and
  `/v1/audio/translations` (as multipart; JSON gets 415), `POST /v2/videos`
  and `GET /v2/videos/<uuid>`. `GET /v1/voices` answered 200 with the voice
  list even without a key, so it is public. `POST /v1/messages/count_tokens`
  answered 404 and was dropped.
- `node scripts/check-connectors.mjs together_ai` and the ajv schema check
  pass.
- **The probe has not been run with a real key.** No Together AI key was
  available. The assertions follow the `WhoamiProjectApiKey` and
  `WhoamiOrgApiKey` schemas and the documented example response. A legacy key
  may return a `type` other than these two; a reviewer with a key should
  confirm. No fixture is recorded.

## Icons

From the "Download logo package" link on Together AI's brand page,
https://www.together.ai/brand
(`together-ai-logo-suite.zip`, `SVG/Color+Black/TogetherAI_Logo_021026_Logo.svg`).
`icon.svg` is the three-petal logo with its paths and viewBox unchanged. Its
CSS classes are replaced with inline fills in the original colours
`#EF2CC1`, `#CAAEF5` and `#FC4C02`, and the `id="Layer_1"` is dropped.
`mark.svg` is the same three paths in `currentColor`, matching the suite's
`SVG/Black/TogetherAI_Logo_021026_Logo Black.svg`. The brand page states no
licence. The logo is Together AI's trademark, used to identify the service;
no licence is claimed.
