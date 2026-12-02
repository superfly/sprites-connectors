# Meshy

Community submission (`owner: community`), not submitted by Meshy.

## Docs

- Authentication: https://docs.meshy.ai/en/api/authentication. Base URL
  `https://api.meshy.ai`, with every route under `/openapi/v2/`.
  See the [v2 OpenAPI specification](https://docs.meshy.ai/api/v2/openapi.json).
  The gateway sends `Authorization: Bearer msy_...`. Keys
  are created at https://www.meshy.ai/developers/keys. A key can carry an IP
  allowlist; a request from outside it answers 403 `ip_not_authorized`. The
  gateway's addresses would not be on a user's list, so the setup text asks
  users not to set one.
- Probe: [`GET /openapi/v2/balance`](https://docs.meshy.ai/en/api/v2/balance).
  The call is free and has no side effects. It returns
  `{"balance", "monthly_credits", "permanent_credits", "monthly_resets_at"}`;
  the probe asserts the first three are integers and `message` (the error
  field) is absent. `monthly_resets_at` can be null, so it is not asserted.
  A wrong or missing key returns 401, which the gateway already classifies.
- Routes. Each create returns HTTP 202 and a task object with an `id`.
  List tasks with `GET /openapi/v2/tasks`, optionally filtering by `type`
  and paging through `data` using `has_more` and `page_num`. Poll any task
  with `GET /openapi/v2/tasks/:id`. Task IDs are UUIDs and fit the default
  gateway parameter pattern. See the
  [v2 migration guide](https://docs.meshy.ai/en/api/migrate-to-v2).

  | Routes | Docs |
  | --- | --- |
  | `POST /openapi/v2/text-to-3d` | https://docs.meshy.ai/en/api/v2/text-to-3d |
  | `POST /openapi/v2/image-to-3d` | https://docs.meshy.ai/en/api/v2/image-to-3d |
  | `POST /openapi/v2/multi-image-to-3d` | https://docs.meshy.ai/en/api/v2/multi-image-to-3d |
  | `POST /openapi/v2/retexture` | https://docs.meshy.ai/en/api/v2/retexture |
  | `POST /openapi/v2/remesh` | https://docs.meshy.ai/en/api/v2/remesh |
  | `POST /openapi/v2/convert` | https://docs.meshy.ai/en/api/v2/convert |
  | `POST /openapi/v2/resize` | https://docs.meshy.ai/en/api/v2/resize |
  | `POST /openapi/v2/uv-unwrap` | https://docs.meshy.ai/en/api/v2/uv-unwrap |
  | `POST /openapi/v2/rigging` | https://docs.meshy.ai/en/api/v2/rigging |
  | `POST /openapi/v2/rigging/check` | https://docs.meshy.ai/en/api/v2/rigging-check |
  | `POST /openapi/v2/animations` | https://docs.meshy.ai/en/api/v2/animation |
  | `GET /openapi/v2/animations/library` | [v2 OpenAPI specification](https://docs.meshy.ai/api/v2/openapi.json) |
  | `POST /openapi/v2/text-to-image` | https://docs.meshy.ai/en/api/v2/text-to-image |
  | `POST /openapi/v2/image-to-image` | https://docs.meshy.ai/en/api/v2/image-to-image |
  | `POST /openapi/v2/print/multi-color` | https://docs.meshy.ai/en/api/v2/multi-color-print |
  | `POST /openapi/v2/print/split` | https://docs.meshy.ai/en/api/v2/auto-split |
  | `POST /openapi/v2/relief` | https://docs.meshy.ai/en/api/v2/relief |
  | `POST /openapi/v2/print/repair` | https://docs.meshy.ai/en/api/v2/repair-printability |
  | `POST /openapi/v2/print/analyze` | https://docs.meshy.ai/en/api/v2/analyze-printability |
  | `GET /openapi/v2/tasks`, `GET /openapi/v2/tasks/:id` | https://docs.meshy.ai/en/api/v2/tasks |
  | `GET /openapi/v2/balance` | https://docs.meshy.ai/en/api/v2/balance |

- Long-running work. Create requests queue work and return 202. Wait the
  `Retry-After` seconds when that header is present and poll until the task
  reaches a terminal status. Use the common task route even if Text to 3D
  returns a legacy `Location` header. [Task docs](https://docs.meshy.ai/en/api/v2/tasks)
- Downloads. Fields such as `output.model_urls`, `output.texture_urls` and
  `output.thumbnail_url` contain signed links to `assets.meshy.ai` and need
  no key. Meshy retains generated files for up to 3 days on non-Enterprise
  plans, including Text to 3D tasks with a null `expires_at`.
  [Asset retention](https://docs.meshy.ai/en/api/v2/asset-retention)
- Pricing: https://docs.meshy.ai/en/api/pricing, summarised in the Billing
  notice. Credits are charged when a task is created and refunded only when
  it ends `FAILED`. Model ids in the examples (`meshy-6-lite`, `meshy-7.1`,
  `nano-banana`) are from https://docs.meshy.ai/en/api/v2/models and the
  OpenAPI enums. The textured Image to 3D example uses `meshy-7` as its
  texture model and `meshy-7.1` for geometry.
- Rate limits: https://docs.meshy.ai/en/api/v2/rate-limits. 20 requests a
  second (100 on Enterprise), 10 to 100 concurrent tasks by plan, shared
  across a team's keys. 429 `Rate limit exceeded` carries `Retry-After`; 429
  `NoMorePendingTasks...` (concurrent tasks) does not. `Retry-After` and the
  three `X-RateLimit-*` headers are forwarded.
- Errors. v2 error responses include `type`, `code`, `message` and an
  optional `doc_url`. Some early Text to 3D errors return just `message`.
  A failed task can return HTTP 200 with a `task_error` object.
  [Error docs](https://docs.meshy.ai/en/api/v2/errors)
- Left out on purpose:
  - `DELETE /openapi/v2/tasks/:id` is destructive (it removes the task and its
    files) and not needed to generate models; Meshy also warns it is not a
    cancel for running tasks.
  - `GET /openapi/v2/tasks/:id/stream` streams updates while the task
    runs. The connector reads those updates through polling.
  - `GET /openapi/v2/usage/tasks` (https://docs.meshy.ai/en/api/v2/usage):
    account usage records with per-task costs, Studio and Enterprise only.
  - Creative Lab runs on v1. This connector also omits creation of
    Text to Motion tasks. The shared v2 task routes can read existing
    v2 tasks the key can access.
  - The `X-Meshy-Metadata` request header (Studio and Enterprise only), API
    key and webhook management (dashboard only, no API), and the remote MCP
    server at `https://mcp.meshy.ai/mcp` (OAuth).

## Verification

The manifest routes and balance assertions follow Meshy's v2 OpenAPI
specification. The updated connector was checked locally. Live connector
tests were skipped.

## Icons

Meshy's brand and press pages refuse automated requests (403), and Simple
Icons has no Meshy icon. Both icons are the mark from the logo inlined in
the header of Meshy's documentation site (https://docs.meshy.ai/en, the
`62x24` light-theme `<svg>`). They keep its first five paths, the character
and the two sparkles, drop the "Meshy" wordmark path and are cropped to
`viewBox="1 0.5 22 22"`. `icon.svg` keeps the original black ink; `mark.svg`
is the same paths in `currentColor`. The logo is Meshy's trademark, used
here to identify the service; no licence is claimed.
