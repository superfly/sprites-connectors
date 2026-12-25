# Publora

Submitted by the Publora team (`owner: vendor`).

## Docs

- [Authentication](https://docs.publora.com/endpoints/platform-connections): every request sends the API key in the `x-publora-key` header. Keys are created in the dashboard at app.publora.com/dashboard/api. Keys have no scopes, which is why the connector lists only read routes.
- [`GET /platform-connections`](https://docs.publora.com/endpoints/platform-connections) lists the connected social accounts. It is the probe: it needs no ID, returns `success: true` and a `connections` array, and a missing or wrong key returns 401 with `{"error": "Invalid API key"}`.
- [`GET /list-posts`](https://docs.publora.com/endpoints/list-posts) lists posts with `page`, `limit`, `status`, `platform`, `sortBy`, `sortOrder`, `fromDate` and `toDate`.
- [`GET /get-post/:id`](https://docs.publora.com/endpoints/get-post) reads one post group with its per-platform status. IDs are 24-character hex strings.
- [`GET /post-logs/:id`](https://docs.publora.com/endpoints/post-logs) reads the publishing log of one post group.

The OpenAPI file is at [publora/publora-api-docs](https://github.com/publora/publora-api-docs/blob/main/schema/openapi.yaml).

Everything that writes is left out on purpose: creating, scheduling, editing and deleting posts, media uploads, LinkedIn reactions, comments and reshares, webhooks and connection tests. Those can publish to a real audience.

[Pricing](https://publora.com/pricing): a free Starter plan, then Pro priced per social account and Agency from $59 a month. The page lists prices per account and no per-request fees. The forwarded reads create no posts, so they do not count toward Starter's 15 posts a month.

## Icons

`icon.svg` is the Publora logo from the Publora team's own plugin repository ([publora-team/dsh-publora](https://github.com/publora-team/dsh-publora), MIT). `mark.svg` is the same paths in `currentColor`.
