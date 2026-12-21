# Quo community connector

## Docs

A workspace owner or admin creates a key in [Quo](https://my.quo.com) under
Workspace Settings → API → Generate API key. Sprites sends the raw key in
`Authorization` without a Bearer prefix ([authentication](https://www.quo.com/docs/2026-03-30/authentication.md)).
Quo recommends the [dated API](https://www.quo.com/docs/2026-03-30/versioning.md)
for new integrations. The probe and examples set `Quo-Api-Version: 2026-03-30`.
Custom requests must supply this header; the gateway forwards it.

| Route | Docs |
| --- | --- |
| `GET /phone-numbers` | [List phone numbers](https://www.quo.com/docs/2026-03-30/phone-numbers/list-phone-numbers.md) (probe) |
| `GET /conversations` | [List conversations](https://www.quo.com/docs/2026-03-30/conversations/list-conversations.md) |
| `GET /messages` | [List messages](https://www.quo.com/docs/2026-03-30/messages/list-messages.md) |
| `GET /messages/:message_id` | [Get a message](https://www.quo.com/docs/2026-03-30/messages/get-a-message-by-id.md) |
| `GET /calls` | [List calls](https://www.quo.com/docs/2026-03-30/calls/list-calls.md) |
| `GET /calls/:call_id` | [Get a call](https://www.quo.com/docs/2026-03-30/calls/get-a-call-by-id.md) |

Quo keys grant full workspace API access. The connector limits that access to
reading communication history and identifying the numbers involved. It excludes
all writes, including paid sends, retries and inbox changes. It omits separate
recording and transcript endpoints, contacts, tasks and sales data to limit
exposure, and excludes webhooks, settings, users, members, account, billing and
key management.

`GET /phone-numbers?limit=1` requests the smallest page without reading messages
or listing users. Neither the probe nor the other reads spend [messaging credits](https://www.quo.com/docs/mdx/pricing-support/pricing-overview.md).
All share a [limit of 10 requests per second per key](https://www.quo.com/docs/2026-03-30/rate-limits.md) (429 on excess).
[Errors](https://www.quo.com/docs/2026-03-30/errors.md) include `title`, `message`
and `docs`, with optional `trace` and validation `errors`. Invalid keys return
401; 403 means a valid key lacks permission.

## Verification

On 2026-12-21, `node scripts/check-connectors.mjs quo` and AJV draft 2020
validation passed. With a made-up key, `scripts/probe.mjs` classified HTTP 401
as `invalid_api_key`. Direct curl requests to all six routes with the same key
and version header returned 401 with `title: Unauthorized`.

No real key was available, so the probe has not run with one. The assertions
follow the [OpenAPI response](https://cdn.quo.com/public-api/openphone-public-api-2026-03-30-prod.json):
`data` is a list (possibly empty), each item has a nonempty `id`, and `title`
and `errors` are absent.

## Icons

Both icons use [Quo's wordmark](https://cdn.prod.website-files.com/6899ec2c2b29c1edf8c20f15/690cc288998d6ee0ff32c586_quo-logo.svg)
from its [homepage](https://www.quo.com/). `icon.svg` retains `#0E0F17` and
`mark.svg` uses `currentColor`. Quo trademark, used to identify the service;
no licence claimed.
