# Typefully community connector

## Docs

- [Authentication and key setup](https://support.typefully.com/en/articles/8718287-typefully-api)
- [`GET /v2/social-sets`](https://typefully.com/docs/api#api-1/tag/social-sets/GET/v2/social-sets) checks the key with `limit=1`, the smallest page. It needs no ID and reads no draft content.
- [`GET /v2/social-sets/:social_set_id/drafts`](https://typefully.com/docs/api#api-1/tag/drafts/GET/v2/social-sets/{social_set_id}/drafts)
- [`GET /v2/social-sets/:social_set_id/drafts/:draft_id`](https://typefully.com/docs/api#api-1/tag/drafts/GET/v2/social-sets/{social_set_id}/drafts/{draft_id})
- [`GET /v2/social-sets/:social_set_id/tags`](https://typefully.com/docs/api#api-1/tag/tags/GET/v2/social-sets/{social_set_id}/tags)
- [`GET /v2/social-sets/:social_set_id/queue`](https://typefully.com/docs/api#api-1/tag/queue/GET/v2/social-sets/{social_set_id}/queue)

[Typefully's Free plan](https://typefully.com/pricing) includes API access.
The probe and forwarded reads count toward the [API rate limit](https://typefully.com/docs/api#api-1/description/rate-limiting),
without using the posting allowance. The gateway forwards the three per-user
rate limit headers.

The connector excludes [the queue schedule rules endpoint](https://typefully.com/docs/api#api-1/tag/queue/GET/v2/social-sets/{social_set_id}/queue/schedule)
because it creates default settings if none exist. To review scheduled and
planned posts, use the queue slots endpoint with `start_date` and `end_date`.

## Verification

- `GET /v2/social-sets?limit=1` returned HTTP 401 (`invalid_api_key`) with a made-up key.
- **Not run with a real key.** The success assertions follow `PagedSocialSetListResponse`
  in the [OpenAPI document](https://api.typefully.com/v2/openapi.json).

## Icons

Both icons match the feather path in `Glyph.svg` from the [Typefully press kit](https://typefully.notion.site/Brand-Assets-68774421815c49368c0967578f1616ae).
`icon.svg` uses `#199AF5` and `mark.svg` uses `currentColor`. The mark is
Typefully's trademark. The press kit does not state a reuse licence; confirm
permission to redistribute the icons before release.
