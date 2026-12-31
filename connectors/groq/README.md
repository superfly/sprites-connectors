# Groq

Community submission (`owner: community`), not submitted by Groq.

## Docs

- [OpenAI-compatible API](https://console.groq.com/docs/openai): Sprites sends
  `Authorization: Bearer <key>` to `https://api.groq.com`. Select a
  [project](https://console.groq.com/docs/projects) before creating a
  [key](https://console.groq.com/keys).
- [`GET /openai/v1/models`](https://console.groq.com/docs/api-reference#models-list)
  checks the key without running inference or requiring a model ID. The probe
  checks for `object: "list"`, a `data` array with nonempty model IDs and no
  `error`. It accepts an empty list and does not verify access to any model.
- [`POST /openai/v1/chat/completions`](https://console.groq.com/docs/api-reference#chat-create)
  takes a conversation as `messages` and bills by input and output tokens on paid plans.
- [`POST /openai/v1/responses`](https://console.groq.com/docs/api-reference#responses-create)
  takes `input`, also bills by tokens on paid plans and is in beta.

Both POST routes support `stream: true` for server-sent events. The examples cap
output at 512 tokens, disable tools and stream the chat response. Sprites waits
120 seconds for response headers. See Groq's [model prices](https://console.groq.com/docs/models)
and [rate limits](https://console.groq.com/docs/rate-limits). Sprites forwards the
six documented `x-ratelimit-*` headers and `retry-after` on 429.

Both POST routes can run [hosted tools](https://console.groq.com/docs/tool-use/built-in-tools)
and call [remote MCP tools](https://console.groq.com/docs/tool-use/remote-mcp)
that may send data or write to external systems without human approval. The
allowlist filters routes and methods only. It cannot enforce the examples'
tool settings. Direct Groq management routes are excluded.

## Verification

On 2026-12-31, `node scripts/check-connectors.mjs groq` and the Ajv draft
2020 schema check passed. `BOGUS=not-a-real-key node scripts/probe.mjs groq --key-env BOGUS`
reported HTTP 401 and `invalid_api_key`. Direct curl requests to all three
routes with the same made-up key returned 401 with `error.code: invalid_api_key`.

The probe assertions passed against Groq's documented model list and rejected
an error object added to that list, an empty model ID, a non-array `data` and
an incorrect `object` value. No real key was used. A successful live probe,
streaming output and rate-limit headers remain unverified.

## Icons

Both files use an original chat bubble drawn for this submission. `icon.svg`
uses indigo and `mark.svg` uses `currentColor`. No third-party artwork or
license applies. [Groq's trademark policy](https://groq.com/trademark-policy)
requires a license to use its logo in a UI. Use these generic icons only if
maintainers accept an exception to the vendor-logo requirement.

Sprites is not affiliated with or endorsed by Groq LLC. Groq is a trademark
of Groq LLC and its affiliates.
