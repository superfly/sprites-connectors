# Groq

Community submission (`owner: community`), not submitted by Groq.

## Docs

Select a [project](https://console.groq.com/docs/projects) before creating a
[key](https://console.groq.com/keys). Sprites sends `Authorization: Bearer <key>`
to `https://api.groq.com` using Groq's [OpenAI-compatible API](https://console.groq.com/docs/openai).

- [`GET /openai/v1/models`](https://console.groq.com/docs/api-reference#models-list)
  checks the key without generating tokens or incurring inference charges.
  The probe requires `object: "list"`, a `data` array, a nonempty `id` string
  on each entry and no `error`. An empty array passes. The check does not
  establish permission to use a particular model.
- [`POST /openai/v1/chat/completions`](https://console.groq.com/docs/api-reference#chat-create)
  takes a conversation as `messages`.
- [`POST /openai/v1/responses`](https://console.groq.com/docs/api-reference#responses-create)
  takes `input` and supports the [Responses API](https://console.groq.com/docs/responses-api) (beta).

Both POST routes support server-sent events with `stream: true`. Neither
documents a body timeout. The examples cap output at 512 tokens, and the chat
example streams. Sprites waits 120 seconds for response headers.

Inference uses quota and paid plans bill by [model](https://console.groq.com/docs/models)
and input/output tokens. Requests can invoke [hosted tools](https://console.groq.com/docs/tool-use)
or send arguments to [remote MCP servers](https://console.groq.com/docs/tool-use/remote-mcp).
The route allowlist does not filter tools in the body.

Groq [errors](https://console.groq.com/docs/errors) use an `error` object.
The default 401 handling covers invalid keys. A 403 can signal a permission
restriction, so the probe does not reclassify it. Sprites forwards Groq's
[rate-limit headers](https://console.groq.com/docs/rate-limits): limit,
remaining and reset for daily requests and tokens per minute, plus
`retry-after` in seconds on 429. No custom request headers are needed.

The model list suffices for discovery. Audio, files, batch jobs and fine-tuning
are separate workflows. Organization metrics, key management, billing and
account administration are outside interactive inference.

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

Both paths come from [Groq's favicon](https://groq.com/favicon.svg). `icon.svg`
keeps the white bolt on `#F43E01` without the redundant square clip. `mark.svg`
cuts the bolt out of a `currentColor` square. Trademark, used to identify the
service; no licence claimed.
