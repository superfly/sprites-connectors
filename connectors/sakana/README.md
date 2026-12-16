# Sakana API

Community submission (`owner: community`), not submitted by Sakana AI.

## Docs

- [Get Started](https://console.sakana.ai/get-started): create a key in the
  [console](https://console.sakana.ai/api-keys) and copy it before closing the
  dialog. Both Fugu and Sakana Namazu use `Authorization: Bearer <key>` at
  `https://api.sakana.ai`.
- Probe: [GET /v1/models](https://console.sakana.ai/models) lists available
  model IDs without generating tokens or changing state. All three alternatives
  run a model. Sakana links to the [OpenAI list response](https://developers.openai.com/api/reference/resources/models/methods/list).
  [Sakana Code](https://github.com/SakanaAI/SakanaCode/blob/main/core/src/providers.rs)
  parses `{"data":[{"id":"fugu"}]}` and also tests an empty list. The probe
  accepts a `data` list with non-empty text IDs and no top-level `error`.
- Generation routes in Sakana's Supported endpoints section:
  [POST /v1/responses](https://console.sakana.ai/models) (recommended),
  [POST /v1/chat/completions](https://console.sakana.ai/models) and
  [POST /v1/messages](https://console.sakana.ai/models). The only extra request
  header allowed is `anthropic-version` for [Messages clients](https://platform.claude.com/docs/en/api/messages).
  Sakana's timeout example sets an SDK option, not a JSON field. The short
  Responses example streams and caps output. Sprites waits 120 seconds for headers.
- [Pricing](https://console.sakana.ai/pricing): generation uses subscription
  allowance or pay-as-you-go tokens. Namazu requires pay-as-you-go, and so
  does Fugu Cyber per the [Models](https://console.sakana.ai/models) page. Tool fees
  and orchestration tokens can add to the cost. The linked docs give no fixed
  requests-per-minute limit. Back off on HTTP 429.
- Errors: a bad key returns HTTP 401 with `error.type` set to
  `authentication_error` and `error.message` set to `Invalid API key`.
  The default 401 classification covers it.
- Excluded: `GET /v1/usage` reports quota and pay-as-you-go balance. Sakana's
  console docs do not list it; Sakana Code calls it in
  [`quota_by_sakana_api`](https://github.com/SakanaAI/SakanaCode/blob/main/core/src/providers.rs),
  and a made-up key gets 401 there too. The Sprite needs no
  billing, key, member, user or account management access to run models.

## Verification

On 2026-12-16, `node scripts/probe.mjs sakana --key-env BOGUS` classified a
made-up key as `invalid_api_key` (HTTP 401). With the same key, curl returned
401 on all four routes above, without echoing the key. The probe has not run
with a real key. Its assertions follow the documented response and Sakana
Code's tests. No fixture was recorded. `node scripts/check-connectors.mjs sakana`
and the ajv draft 2020 schema check passed.

## Icons

Both SVGs trace the fish from [Sakana AI's homepage logo](https://sakana.ai/sakana-logo-hero-1280.webp)
without the wordmark. `icon.svg` uses the source red `#E10600` and `mark.svg`
uses `currentColor`. Sakana AI's trademark, used to identify the service;
no licence claimed.
