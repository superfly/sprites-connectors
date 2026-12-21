# Quo community connector

## Docs

- [Authentication](https://www.quo.com/docs/2026-03-30/authentication.md): a workspace owner or admin creates a key under Workspace Settings → API. Sprites sends it in `Authorization` without a Bearer prefix.
- [`GET /phone-numbers`](https://www.quo.com/docs/2026-03-30/phone-numbers/list-phone-numbers.md) checks the key with `limit=1`, the smallest page, without reading communications or listing users.
- [`GET /conversations`](https://www.quo.com/docs/2026-03-30/conversations/list-conversations.md)
- [`GET /messages`](https://www.quo.com/docs/2026-03-30/messages/list-messages.md)
- [`GET /messages/:message_id`](https://www.quo.com/docs/2026-03-30/messages/get-a-message-by-id.md)
- [`GET /calls`](https://www.quo.com/docs/2026-03-30/calls/list-calls.md)
- [`GET /calls/:call_id`](https://www.quo.com/docs/2026-03-30/calls/get-a-call-by-id.md)

The probe and examples set `Quo-Api-Version: 2026-03-30`. Custom requests must
supply this [required header](https://www.quo.com/docs/2026-03-30/versioning.md);
the gateway forwards it.

These reads spend no [messaging credits](https://www.quo.com/docs/mdx/pricing-support/pricing-overview.md)
and share Quo's [limit of 10 requests per second per key](https://www.quo.com/docs/2026-03-30/rate-limits.md).
Quo keys grant full workspace API access, but Sprites forwards only the reads
above. Message reads can expose attachments, and call reads can include summaries
and voicemail audio URLs or transcripts. The gateway blocks standalone endpoints
for call recordings and transcripts, as well as user and member routes and all writes.

## Verification

- `GET /phone-numbers?limit=1` returned HTTP 401 (`invalid_api_key`) directly
  from `api.quo.com` with a made-up key. Quo documents 403 as a permission error
  for a valid key in its [error reference](https://www.quo.com/docs/2026-03-30/errors.md).
- The probe has not run with a real key. Its assertions follow Quo's
  [OpenAPI spec](https://cdn.quo.com/public-api/openphone-public-api-2026-03-30-prod.json):
  `data` is a list (possibly empty), each item has a nonempty `id`, and the
  error envelope's always-present `title` field is absent.
- The connector check and AJV schema validation passed.

## Icons

Both icons use [Quo's wordmark](https://cdn.prod.website-files.com/6899ec2c2b29c1edf8c20f15/690cc288998d6ee0ff32c586_quo-logo.svg)
from its [homepage](https://www.quo.com/). `icon.svg` retains `#0E0F17` and
`mark.svg` uses `currentColor`. The wordmark is Quo's trademark. Quo's
[press page](https://www.quo.com/press) offers brand assets for press and
editorial use; no licence for redistribution with this connector was found.
