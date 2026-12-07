# Herogpu

Submitted by Herogpu (owner: vendor). Herogpu is the new name of ZeroGPU. The
connector keeps its `zerogpu` name, so existing connections keep working; only
what users read, the base URL and the icons changed.

## API documentation

- `POST /v1/chat/completions`: https://docs.herogpu.com/api-reference/chat-completions
- `POST /v1/responses`: https://docs.herogpu.com/api-reference/responses
- `GET /v1/me` (the probe): https://docs.herogpu.com/integrations/sprites#how-key-validation-works
- Model IDs used in the examples: https://docs.herogpu.com/docs/model-catalog

## The probe

`GET /v1/me` returns the key, project and organization the key belongs to:
`{"object": "api_key", "id": ..., "project_id": ..., "organization_id": ...}`.
We added it for this connector. `GET /v1/models` is public and answers 200
without a key, so it can't tell a good key from a bad one. `/v1/me` is free and
read-only: it runs no inference, never checks the balance or uses a free trial
call, records no usage, and is sent with `Cache-Control: no-store`. It reads the
key's row on every call, so a revoked key fails immediately.

A wrong or revoked key gets `403` with the plain-text body `Invalid credentials`,
hence the `errors` rule. A missing key gets `401`. The recording in
`fixtures/zerogpu/probe_200.json` has the real response shape with the three IDs
replaced by placeholders.

## Project scoping

Each Herogpu API key belongs to exactly one project, and the API derives the
project from the key. The `x-project-id` header is ignored by the API, so it is
not in `forward_request_headers`.

## Response headers

`x-request-id` comes back on every response (support uses it to trace a
request). `retry-after` comes back on `429` rate-limit responses.

## Icons

Both icons come from the Herogpu brand kit, which Herogpu owns and submits
here for this listing. `icon.svg` is the brand kit's cream app icon: the bolt
(ink top, vermilion bottom) on the cream disc. `mark.svg` is the brand kit's adaptive mark: the top half is
`currentColor` and the bottom half stays vermilion (`#E34B2A`), which is how
Herogpu draws the bolt on both light and dark backgrounds.
