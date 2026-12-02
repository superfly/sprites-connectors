# StepFun

Community submission (`owner: community`), not submitted by StepFun.

## Docs

- Quickstart: https://platform.stepfun.ai/docs/en/quickstart/overview. Base
  URL `https://api.stepfun.ai` (the OpenAI SDK base is
  `https://api.stepfun.ai/v1`, the Anthropic SDK base
  `https://api.stepfun.ai`, the Step Plan bases
  `https://api.stepfun.ai/step_plan/v1` and `https://api.stepfun.ai/step_plan`,
  all under the one origin). Every endpoint page authenticates with
  `Authorization: Bearer $STEP_API_KEY`, including the Anthropic-compatible
  Messages route. Keys are created on the Interface Keys page,
  https://platform.stepfun.ai/interface-key. A full page index is at
  https://platform.stepfun.ai/docs/llms.txt.
- International platform only. The China platform (`platform.stepfun.com`,
  API host `api.stepfun.com`) is a second origin with its own accounts and
  would be a separate connector.
- Step Plan (https://platform.stepfun.ai/docs/en/step-plan/overview.md) is a
  monthly subscription paid in Credits. It uses the same key and the same
  host under a `/step_plan/v1/...` path prefix
  (https://platform.stepfun.ai/docs/en/step-plan/integrations/reasoning-api.md);
  requests to the standard paths bill the pay-as-you-go balance instead.
  The connector forwards both, so Step Plan subscribers can use it.
- Probe: `GET /v1/models`,
  https://platform.stepfun.ai/docs/en/api-reference/models/list. Lists models,
  runs no inference and is not on the pricing page. The documented response
  is `{"object": "list", "data": [{"id", "object", "created", "owned_by"}]}`.
  The probe asserts `object` is text, `data` is a list, each `data[].id` is
  text, and `error` (the documented error wrapper) is absent. It does not
  assert the literal values `list` and `model`. A wrong, empty or missing key
  is 401 `{"error": {"message": "Incorrect API key provided", "type":
  "invalid_api_key"}}`, so no `errors` rule is needed. The alternative,
  `GET /v1/accounts`, is account balance data and is left out (below).
- Routes, each from its StepFun API reference page:
  - `GET /v1/models`: https://platform.stepfun.ai/docs/en/api-reference/models/list
  - `GET /v1/models/:model`: https://platform.stepfun.ai/docs/en/api-reference/models/retrieve
    (model ids contain dots, such as `step-3.5-flash`, so `path_param` is
    `\A[A-Za-z0-9._-]+\z`)
  - `POST /v1/chat/completions`: https://platform.stepfun.ai/docs/en/api-reference/chat/chat-completion-create
  - `POST /v1/messages`: https://platform.stepfun.ai/docs/en/api-reference/chat/messages-create
  - `POST /v1/responses`: https://platform.stepfun.ai/docs/en/api-reference/responses/responses-create
  - `POST /v1/token/count`: https://platform.stepfun.ai/docs/en/api-reference/token-count
  - `POST /v1/audio/speech`: https://platform.stepfun.ai/docs/en/api-reference/audio/create-audio
  - `GET /v1/audio/system_voices`: https://platform.stepfun.ai/docs/en/api-reference/audio/system-voices
  - `GET /v1/audio/voices` (list cloned voices, read-only): https://platform.stepfun.ai/docs/en/api-reference/audio/list-voice
  - `POST /v1/audio/generate`: https://platform.stepfun.ai/docs/en/api-reference/audio/generate
  - `POST /v1/audio/asr/sse`: https://platform.stepfun.ai/docs/en/api-reference/audio/asr-sse
  - `POST /v1/audio/music/submit` and `POST /v1/audio/music/query`:
    https://platform.stepfun.ai/docs/en/api-reference/audio/music (the page
    heading names `POST /v1/audio/music`, but its "Submit" and "Query"
    sections and every example use `/submit` and `/query`, so only those
    two are listed)
  - `POST /step_plan/v1/chat/completions` and `POST /step_plan/v1/messages`:
    https://platform.stepfun.ai/docs/en/step-plan/integrations/reasoning-api.md
    and the Messages page above
  - `POST /step_plan/v1/audio/speech`: the Step Plan note on the text-to-speech page
  - `POST /step_plan/v1/audio/asr/sse`: the Step Plan note on the speech recognition page
- Billing: https://platform.stepfun.ai/docs/en/guides/pricing/details.
  Chat models bill per million input (cache miss or hit) and output tokens,
  output including reasoning (`step-5` $1.00 / $0.10 / $2.70). StepAudio 3
  TTS and audio generation bill $14 per million input characters,
  `stepaudio-2.5-tts` $85 per million; speech recognition bills per hour of
  input audio; music generation per second of output audio ($2.40 or $4.80
  per hour of audio). The Step Plan routes deduct Credits instead
  (https://platform.stepfun.ai/docs/en/step-plan/overview.md). The probe does
  not check the balance; with an empty balance inference answers 402
  (https://platform.stepfun.ai/docs/en/api-reference/error-codes), which the
  Billing notice says.
- Timeouts: Sprites waits 120 seconds for response headers. Step models
  reason before answering and support SSE streaming on all three chat
  formats, so the chat, Responses and Messages examples stream, cap their
  tokens and set low reasoning effort (`reasoning_effort`,
  `reasoning.effort` and `output_config.effort`). StepFun's docs name no
  server-side timeout parameter for these routes. Music generation is
  asynchronous: submit returns a `task_id` and the docs recommend polling
  `query` every 5 seconds, which the examples follow. Speech recognition
  streams its results as SSE.
- Audio uploads: speech recognition (`audio.data`), music cover
  (`song_audio`) and vocal-to-music (`vocal_audio`) take Base64 audio in
  the JSON body, and StepFun documents no audio URL alternative. The
  gateway caps the complete request body at 32,000,000 bytes. Base64 adds
  about a third to the audio size, and the JSON fields count toward the
  same limit. StepFun's endpoint and model limits also apply.
- Rate limits: the pricing page above, "Tiered Rate Limits". Pay-as-you-go
  limits rise with cumulative top-up, from V0 (under $15: 5 concurrent, 100
  RPM, 2M TPM) to V4; Step Plan usage is limited by its Credits. 429 covers
  both rate and quota limits (told apart by `error.type` on the music page).
- Errors: https://platform.stepfun.ai/docs/en/api-reference/error-codes and
  https://platform.stepfun.ai/docs/en/guides/developer/exception. Bodies are
  `{"error": {"message": "...", "type": "..."}}`. 400 bad parameters or a
  model the account may not use, 401 bad key, 402 insufficient balance, 404
  wrong path (the music page also uses 404 `model_invalid`), 429 rate or
  credit limit, 451 content review, 500, 503 overloaded. The music page
  documents an `x-should-retry` response header (`false` for 400/401/404,
  `true` for 429/500/503), which is forwarded. No request-id or rate-limit
  response headers are documented, and none appeared on the 401 responses.
  The `Accept` request header is forwarded, because the speech recognition
  page (https://platform.stepfun.ai/docs/en/api-reference/audio/asr-sse)
  lists `Accept: text/event-stream` as required. No other request headers
  are forwarded.
- Left out on purpose:
  - `GET /v1/accounts` (https://platform.stepfun.ai/docs/en/api-reference/accounts/get):
    account type and balance.
  - `POST /v1/audio/voices` (create a cloned voice) and
    `POST /v1/audio/voices/preview` (and its Step Plan twin): both take a
    `file_id` from a file upload with `purpose: storage`, and file upload
    (`/v1/files`) has no page in the English API reference. Cloning also
    creates a permanent voice billed at $1.50 per voice.
  - The WebSocket endpoints (`wss://.../v1/realtime`, `/v1/realtime/audio`,
    `/v1/realtime/asr/stream` and their Step Plan twins): bidirectional
    sessions rather than HTTP requests.
  - The bare `POST /v1/audio/music` named in the music page heading (see
    Routes).
  - Image generation and editing, retired on 2026-10-10
    (https://platform.stepfun.ai/docs/en/announcements/image-model-retirement.md).

## Verification

On 2026-12-02 `BOGUS=not-a-real-key node scripts/probe.mjs stepfun
--key-env BOGUS` returned HTTP 401 `{"error": {"message": "Incorrect API key
provided", "type": "invalid_api_key"}}` and was classified
`invalid_api_key`. A missing `Authorization` header and an empty bearer
token returned the same 401. The same made-up key sent with curl to every
allowed route and method answered 401 with that body. An unknown path
(`POST /v1/nope`) answered 404 with an empty body even with the made-up key,
so the 401s show the paths exist.

**The probe has not been run with a real key**, and no fixture is recorded;
no StepFun key was available. The assertions follow the documented List
Models response. Checked offline with `scripts/lib/expect.mjs`: the
documented body passes, an `{"error": ...}` body fails, a model without `id`
fails, and an empty `data` list passes.

Still open, each needing a real key:

- Run the probe with a key and confirm 200.
- Run it with a key from an account with no balance or one that has not
  completed identity verification (the pricing page says individual
  accounts must verify before tiers apply). What `GET /v1/models` returns
  then is not documented.
- Send `POST /v1/audio/asr/sse` through the gateway with
  `Accept: text/event-stream` and confirm the transcript streams back.
  `accept` is in `forward_request_headers`, but that has not been tried.
- Send `POST /v1/messages` with no `anthropic-version` header. The Messages
  page does not list it, but that has not been tried.

`node scripts/check-connectors.mjs stepfun` and the ajv schema check pass.

## Icons

Both icons are the round StepFun mark StepFun serves as the favicon of its
documentation site,
https://mintcdn.com/stepfun2/eWvXirWayONQ7ys_/images/brand/stepfun-favicon-v2.svg
(linked from https://platform.stepfun.ai/docs/en/welcome). Simple Icons has no
StepFun icon, and StepFun publishes no brand page. `icon.svg` is the file
unchanged: a white disc with five square cut-outs in a staircase, filled
black. `mark.svg` is the disc path alone in `currentColor`; its squares wind
opposite to the disc, so they stay cut out and the mark reads as the same
shape. The logo is StepFun's trademark, used here to identify the service;
no licence is claimed.
