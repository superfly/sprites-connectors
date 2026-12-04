# MiniMax

Community submission (`owner: community`), not submitted by MiniMax.

## Docs

- Getting a key: https://platform.minimax.io/docs/guides/quickstart-preparation.
  Pay-as-you-go keys are created at
  https://platform.minimax.io/user-center/basic-information/interface-key
  ("Create new secret key"); M Plan subscribers get a Subscription Key under
  Billing > M Plan. Both are sent the same way. No GroupId or second secret
  is documented for the current API.
- Authentication: `Authorization: Bearer <key>`. Every OpenAPI page used
  here declares `servers: https://api.minimax.io` and a `bearerAuth`
  security scheme. The OpenAI SDK base is `https://api.minimax.io/v1`
  (https://platform.minimax.io/docs/api-reference/text-openai-api) and the
  Anthropic SDK base `https://api.minimax.io/anthropic`
  (https://platform.minimax.io/docs/api-reference/text-anthropic-api). The
  Messages OpenAPI also accepts `x-api-key` but calls Bearer the
  recommended scheme, and Bearer wins when both are sent. It lists only
  `Content-Type` as a required header, so `anthropic-version` is not
  needed; no request headers are forwarded.
- International platform only. The China platform (API host
  `api.minimax.cn`) has its own keys and would be a separate connector.
- Probe: `GET /v1/models`,
  https://platform.minimax.io/docs/api-reference/models/openai/list-models.
  Documented response: `{"object": "list", "data": [{"id", "object",
  "created", "owned_by"}]}`. It runs no inference and appears on no pricing
  table (https://platform.minimax.io/docs/pricing/overview). The probe
  asserts `object` is text, `data` is a list, each `data[].id` is text and
  `error` (the error wrapper) is absent. It does not assert literal values
  or a particular model id: the documented example lists only
  `MiniMax-M3.1-Flash` and `MiniMax-M3`, not `MiniMax-M4`. A wrong, empty or
  missing key answers 401, so no `errors` rule is needed.
- Routes:
  - `GET /v1/models`: https://platform.minimax.io/docs/api-reference/models/openai/list-models
  - `POST /v1/chat/completions`: https://platform.minimax.io/docs/api-reference/text-chat-openai
  - `POST /anthropic/v1/messages`: https://platform.minimax.io/docs/api-reference/text-chat-anthropic
    (guide: https://platform.minimax.io/docs/api-reference/text-anthropic-api).
    MiniMax calls this the recommended path. Thinking depth is
    `output_config.effort`, thinking comes back as `thinking` blocks,
    `tool_choice` supports only `auto`, and several Anthropic parameters
    are ignored (listed in a usage note). MiniMax-M3 does not think here
    unless `thinking.type` is `adaptive`.
  Supported models on both inference routes are `MiniMax-M4`, `MiniMax-M3.1-Flash`
  and `MiniMax-M3` (https://platform.minimax.io/docs/guides/text-generation,
  https://platform.minimax.io/docs/guides/models-intro; M4 was released on
  2026-12-03, https://platform.minimax.io/docs/release-notes/models). The
  chat OpenAPI enum still lists only M3.1-Flash and M3; the guides use M4.
  M Plan covers only M4 and M3.1-Flash
  (https://platform.minimax.io/docs/m-plan/intro), so a usage note says a
  Subscription Key cannot call M3.
- Pricing (https://platform.minimax.io/docs/pricing/overview), per million
  tokens: MiniMax-M4 $0.80 input, $3.10 output, $0.05 cache read;
  MiniMax-M3.1-Flash $0.15, $0.60, $0.015. Legacy MiniMax-M3 is $0.30,
  $1.20, $0.06 up to 512K input tokens and double above, with a 1.5x
  `service_tier: "priority"` option. The Billing notice states all three.
  M Plan usage is counted against 5-hour and weekly limits instead
  (https://platform.minimax.io/docs/m-plan/intro); once those are used
  up, purchased Credits are spent by default at the pay-as-you-go price
  (https://platform.minimax.io/docs/m-plan/faq), which the Billing notice
  also says.
- Timeouts: Sprites waits 120 seconds for response headers. M4 and
  M3.1-Flash always think and default to `reasoning_effort: "max"`; the
  Chat Completions and Messages APIs have no request timeout parameter.
  The M4 examples therefore stream, set low effort (`reasoning_effort` or
  `output_config.effort`) and cap the output tokens; the Flash example
  sets low effort and a small cap.
- Rate limits: https://platform.minimax.io/docs/guides/rate-limits. The
  M-series models share 200 RPM and 10,000,000 TPM. No rate-limit or
  request-id response headers are documented, so none are forwarded
  (responses carry `trace-id` and `minimax-request-id`, and the error body
  repeats the id as `request_id`).
- Errors: https://platform.minimax.io/docs/api-reference/errorcode. HTTP
  errors are `{"type": "error", "error": {"type", "message", "http_code"},
  "request_id"}` with the MiniMax code in the message, for example 401
  `authorized_error` "... (1004)". Completion responses also carry
  `base_resp.status_code` (0 success; 1002 rate limit, 1008 insufficient
  balance, 1026/1027 sensitive content, 2013 invalid parameters).
  Disabling thinking on M4 or M3.1-Flash is a 400 (2013). The Messages
  route uses Anthropic-style types instead: 400
  `invalid_request_error`, 401 `authentication_error`, 403
  `permission_error` (no access to the model or path), 404
  `not_found_error`, 413 `request_too_large`, 429 `rate_limit_error`,
  500 `api_error` and 529 overloaded. The probe uses `GET /v1/models`, so
  the Messages 403 does not affect the key check.
- Left out on purpose (later slices or never):
  - The other Anthropic-compatible routes (`/anthropic/v1/messages/count_tokens`
    and the Anthropic-format model list and detail), the Responses API and
    its input-token estimation: not needed for inference in this slice;
    they are on the same origin and can be added.
  - `GET /v1/models/{model}`: not needed beyond the list.
  - Speech (T2A, async T2A, speech-to-text), voice cloning, design and
    deletion, video and image generation, music and lyrics: separate
    billing and async task flows; voice deletion is destructive. Generated
    video is a time-limited `content.url` on another host.
  - Files API (upload, retrieve, delete): needed only for videos over 50 MB.
  - API key, balance, billing, M Plan usage and account pages: account
    management.

## Verification

On 2026-12-04 `BOGUS=not-a-real-key node scripts/probe.mjs minimax
--key-env BOGUS` returned HTTP 401 and was classified `invalid_api_key`.
With curl, a missing key, an empty `Bearer` and the made-up key all
answered 401 `{"type": "error", "error": {"type": "authorized_error",
"message": "login fail: Please carry the API secret key in the
'Authorization' field of the request header (1004)", "http_code": "401"},
"request_id": "..."}` on `GET /v1/models`, and the made-up key answered the
same 401 on `POST /v1/chat/completions`. Unknown paths (`GET
/v1/does-not-exist`) and `GET /v1/chat/completions` answered 404, so the
401s show both routes exist. On 2026-12-04 `POST /anthropic/v1/messages`
with the made-up key as a bearer token and no `anthropic-version` header
answered 401 `{"type": "error", "error": {"type": "authentication_error",
...}}`, while `GET` on it and `POST /anthropic/v1/nope` answered 404, so
that route exists too.

**The probe has not been run with a real key**, and no fixture is
recorded; no MiniMax key was available. The assertions follow the
documented List Models response. Checked offline with
`scripts/lib/expect.mjs`: the documented example passes, the 401 error body
fails, a model without `id` fails, and an empty `data` list passes.

Still open, each needing a real key:

- Run the probe with a pay-as-you-go key and confirm 200.
- Run it with an M Plan Subscription Key, and with a key from an account
  with no balance. The docs do not say what `GET /v1/models` returns for
  either.
- Send `POST /anthropic/v1/messages` with a real key and no
  `anthropic-version` header and confirm 200; the docs do not require the
  header, but that has only been tried with a made-up key.

`node scripts/check-connectors.mjs minimax` and the ajv schema check pass.

## Icons

The MiniMax mark from MiniMax's own repository,
https://github.com/MiniMax-AI/MiniMax-01/blob/57cf223b177e99636c7711a0f179e9fdc9c38e8a/figures/minimax.svg,
which Simple Icons uses as the source of its `minimax` icon. `icon.svg`
keeps the original path, viewBox and pink-to-red gradient (`#e4177f`,
`#e73562`, `#e94e4a`), with the gradient id renamed to `minimax-gradient`
and the editor metadata (Chinese layer names, `<title>`, `<style>`)
dropped. `mark.svg` is the same path in `currentColor`. MiniMax confirmed
to Simple Icons that the file follows its design guidelines while
reserving its trademark rights
(https://github.com/simple-icons/simple-icons/pull/13982#issuecomment-3531627803).
The logo is MiniMax's trademark, used here to identify the service; no
licence is claimed.
