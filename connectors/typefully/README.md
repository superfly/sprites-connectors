# Typefully community connector

## Docs

Create a v2 key in [Settings → API](https://typefully.com/?settings=api).
Typefully [authenticates requests](https://support.typefully.com/en/articles/8718287-typefully-api)
to `https://api.typefully.com` with `Authorization: Bearer <key>`. The key
inherits the creator's permissions, including access to shared social sets.

| Route | Docs |
| --- | --- |
| `GET /v2/social-sets` | [List social sets](https://typefully.com/docs/api#api-1/tag/social-sets/GET/v2/social-sets) |
| `GET /v2/social-sets/:social_set_id/drafts` | [List drafts](https://typefully.com/docs/api#api-1/tag/drafts/GET/v2/social-sets/{social_set_id}/drafts) |
| `GET /v2/social-sets/:social_set_id/drafts/:draft_id` | [Get draft](https://typefully.com/docs/api#api-1/tag/drafts/GET/v2/social-sets/{social_set_id}/drafts/{draft_id}) |
| `GET /v2/social-sets/:social_set_id/tags` | [List tags](https://typefully.com/docs/api#api-1/tag/tags/GET/v2/social-sets/{social_set_id}/tags) |
| `GET /v2/social-sets/:social_set_id/queue` | [Get queue](https://typefully.com/docs/api#api-1/tag/queue/GET/v2/social-sets/{social_set_id}/queue) |
| `GET /v2/social-sets/:social_set_id/queue/schedule` | [Get queue schedule](https://typefully.com/docs/api#api-1/tag/queue/GET/v2/social-sets/{social_set_id}/queue/schedule) |

The probe uses `GET /v2/social-sets?limit=1`, the smallest page. It needs no
known ID or access to a particular set and reads no draft content. The
[OpenAPI schema](https://api.typefully.com/v2/openapi.json) documents a 200
`PagedSocialSetListResponse` with a `results` array (possibly empty), integer
`count`, `limit` 1 for this request and default `offset` 0. The probe also
requires `error` to be absent.

Errors contain `error.code`, `error.message` and optional `error.details`.
A missing or invalid key returns 401. A 403 on a set-specific read indicates
insufficient permission. Typefully returns 429 for [rate limits](https://typefully.com/docs/api#api-1/description/rate-limiting).
The gateway forwards `X-RateLimit-User-Limit`, `X-RateLimit-User-Remaining`
and `X-RateLimit-User-Reset` (Unix time). Typefully also limits certain
operations such as draft creation per social set. [Pricing](https://typefully.com/pricing)
includes API access on Free and lists no per-read fee.

All writes are excluded because [creating](https://typefully.com/docs/api#api-1/tag/drafts/POST/v2/social-sets/{social_set_id}/drafts)
or [editing](https://typefully.com/docs/api#api-1/tag/drafts/PATCH/v2/social-sets/{social_set_id}/drafts/{draft_id})
a draft can also schedule or publish it. This connector omits `/v2/me` and
profile details to avoid extra personal data. Media, comments, engagement
relationships and LinkedIn lookups are outside the draft and queue review
workflow. No v1, key, billing, member or account management routes pass through.

## Verification

On 2026-12-28:

- `node scripts/check-connectors.mjs typefully` and ajv-cli 5 validation
  against `v1/schema.json` (draft 2020) passed.
- `scripts/probe.mjs` classified HTTP 401 as `invalid_api_key` with a made-up
  key. Curl returned 401 with `{"error":{"code":"UNAUTHORIZED","message":"Unauthorized"}}`
  on all six routes with the same key. No response echoed it.
- **Not run with a real key.** No key was available, so the success assertions
  follow the documented response and there is no recorded fixture.

## Icons

Both files use the inline feather logo from the [Typefully homepage](https://typefully.com/).
`icon.svg` uses its light theme accent (`hsl(205 92% 53%)`, `#199AF5`),
and `mark.svg` uses `currentColor`. Typefully trademark, used to identify
the service; no licence claimed.
