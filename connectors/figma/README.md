# Figma

Community submission (`owner: community`), not submitted by Figma.

## Docs

- Authentication: https://developers.figma.com/docs/rest-api/authentication/
  and https://developers.figma.com/docs/rest-api/personal-access-tokens/.
  Base URL `https://api.figma.com` (also the `servers` entry of Figma's
  OpenAPI spec, https://github.com/figma/rest-api-spec). A personal access
  token goes in the `X-Figma-Token` header. Users create one under Settings →
  Security → Personal access tokens, choosing an expiry and
  [scopes](https://developers.figma.com/docs/rest-api/scopes/). Since
  2025-04-28 tokens expire after at most 90 days and cannot be refreshed
  ([changelog](https://developers.figma.com/docs/rest-api/changelog/)).
  Legacy unscoped tokens still work.
- Other token kinds: OAuth apps (ruled out by the format) and
  [plan access tokens](https://developers.figma.com/docs/rest-api/plan-access-tokens/),
  which also use `X-Figma-Token` but are admin-created and cannot call
  `/v1/me`, so they cannot pass this probe. The setup text asks for a
  personal access token.
- Probe: `GET /v1/me`,
  https://developers.figma.com/docs/rest-api/users-endpoints/. It returns the
  token owner's [User](https://developers.figma.com/docs/rest-api/users-types/)
  object, `{"id", "handle", "img_url", "email"}`, needs the
  `current_user:read` scope and is a Tier 3 request. It is the only endpoint
  that needs no file, team or folder id, and it changes nothing. Asserts `id`
  is non-empty text, `handle` is a string and `err` (Figma's error field) is
  absent. A token without `current_user:read` gets 403 and fails the check;
  the setup text tells users to grant it.
- Errors: https://developers.figma.com/docs/rest-api/errors/. Bodies are
  `{"status": 401, "err": "..."}` on most routes. The variables routes use
  `{"error": true, "status": 403, "message": "..."}` (both shapes are in the
  OpenAPI spec). A made-up token gets 401 `Invalid token` on `/v1/me` and
  most routes, but 403 `Invalid token` on `GET /v1/files/:file_key`,
  `/nodes` and `/v1/images/:file_key`. Figma documents 403 for "invalid or
  expired" tokens on every file route, so the probe has one conditional rule:
  403 with `err` equal to `Invalid token` is `invalid_api_key`. A 403 for a
  missing scope has a different message and is left as an unexpected
  response. What Figma returns on `/v1/me` for an expired token was not
  checked.
- Rate limits: https://developers.figma.com/docs/rest-api/rate-limits/. They
  are per token owner, per plan of the requested file, by seat and endpoint
  tier. With a Dev or Full seat on a Professional, Organization or Enterprise
  plan: Tier 1 (file, nodes, image renders) 10 to 20 a minute; Tier 2
  (comments, versions, image fills, folders, projects, variables, dev
  resources) 25 to 100 a minute; Tier 3 (metadata, components, styles, users,
  library analytics) 50 to 150 a minute. View and Collab seats, and every
  seat on Starter-plan files (the table's Starter column spans both seat
  rows), get up to 20 Tier 1 requests a month and 5 or 10 a minute on Tiers 2
  and 3. A 429 carries `Retry-After`, `X-Figma-Plan-Tier`,
  `X-Figma-Rate-Limit-Type` and `X-Figma-Upgrade-Link`, all forwarded.
  Figma's API has no per-request charge.
- Timeouts: Figma has no timeout parameter. Whole-document `GET /v1/files`
  reads and large renders can be slow (Figma's errors page says large renders
  can time out with 500), so the examples use `depth` and a few `ids` to keep
  responses within the gateway's 120-second wait.

## Routes

`GET` unless the table says otherwise. Path parameters are Figma file keys,
numeric team, folder, project and comment ids, hex component and style keys
and dev resource ids, which fit the default `:param` rule. Node ids such as `1:2` go in the `ids` query
parameter, not the path.

| Route | Docs |
| --- | --- |
| `/v1/me` | [Users](https://developers.figma.com/docs/rest-api/users-endpoints/) |
| `/v1/files/:file_key`, `/v1/files/:file_key/nodes`, `/v1/images/:file_key`, `/v1/files/:file_key/images`, `/v1/files/:file_key/meta` | [Files](https://developers.figma.com/docs/rest-api/file-endpoints/) |
| `/v1/files/:file_key/versions` | [Version history](https://developers.figma.com/docs/rest-api/version-history-endpoints/) |
| `GET`/`POST /v1/files/:file_key/comments`, `DELETE /v1/files/:file_key/comments/:comment_id`, `GET`/`POST`/`DELETE /v1/files/:file_key/comments/:comment_id/reactions` | [Comments](https://developers.figma.com/docs/rest-api/comments-endpoints/) |
| `/v1/teams/:team_id/components`, `/v1/files/:file_key/components`, `/v1/components/:key`, the same three for `component_sets` and `styles` | [Components and styles](https://developers.figma.com/docs/rest-api/component-endpoints/) |
| `/v2/teams/:team_id/folders`, `/v2/folders/:folder_id/folders`, `/v2/folders/:folder_id/files` | [Folders](https://developers.figma.com/docs/rest-api/folders-endpoints/) |
| `/v1/teams/:team_id/projects`, `/v1/projects/:project_id/files`, `/v1/projects/:project_id/meta` | [Projects](https://developers.figma.com/docs/rest-api/projects-endpoints/) (deprecated in favour of folders, still served) |
| `/v1/files/:file_key/variables/local`, `/v1/files/:file_key/variables/published` | [Variables](https://developers.figma.com/docs/rest-api/variables-endpoints/) (Enterprise) |
| `/v1/files/:file_key/dev_resources`, `DELETE /v1/files/:file_key/dev_resources/:dev_resource_id`, `POST`/`PUT /v1/dev_resources` | [Dev resources](https://developers.figma.com/docs/rest-api/dev-resources-endpoints/) |
| `/v1/analytics/libraries/:file_key/{component,style,variable}/{actions,usages}` (six routes) | [Library analytics](https://developers.figma.com/docs/rest-api/library-analytics-endpoints/) (Enterprise) |

The writes post comments and replies (`comment_id` in the body replies to
a root comment), add and remove the token owner's reactions, delete the
token owner's own comments (Figma lets only the author delete a comment or
reaction; Figma's
[Help Center](https://help.figma.com/hc/en-us/articles/360041547593-View-and-manage-comments)
says deleting a comment with replies permanently deletes the whole thread,
including other people's replies) and create, update and delete dev resources, the links on nodes
that Dev Mode shows (at most 10 per node). They need the
`file_comments:write` and `file_dev_resources:write` scopes, are Tier 2 and
act under the token owner's name: comments and replies notify collaborators.
The bulk dev resource routes may answer 200 with failures in an `errors`
array.

The deprecated project routes stay because the
[2026-08-10 changelog entry](https://developers.figma.com/docs/rest-api/changelog/)
introduces the folder routes "for plans with nested folders enabled", and
tokens made before then carry `projects:read`, not `folders:read`. The
[2025-04-28 changelog entry](https://developers.figma.com/docs/rest-api/changelog/)
also says new apps need Figma's approval to use the Projects endpoints; whether
that applies to personal access tokens has not been checked with a real token.

Left out on purpose:

- `POST /v1/files/:file_key/variables` (Enterprise, Editor seats): it
  bulk-creates, updates and deletes variables and collections, the design
  tokens other files consume, in one request.
- Webhooks (`/v2/webhooks...`): integration configuration that also returns
  each webhook's passcode, and a Sprite needs a public URL to receive them.
- `GET /v1/payments`: billing.
- Team management and OAuth-only routes: `POST /v1/teams`,
  `GET /v1/teams/:team_id`, `POST /v1/teams/:team_id/invites`,
  `POST /v1/teams/:team_id/folders`, `POST /v1/files/:file_key/duplicate`.
- Organization admin routes: activity logs, developer logs, AI usage and
  Discovery, which need plan access tokens or org OAuth.
- `GET /v2/folders/:folder_id/meta`: the OpenAPI spec lists only plan access
  tokens and OAuth for it, not personal access tokens.
- `GET /v1/oembed`: covered by `GET /v1/files/:file_key/meta`.
- Figma for Government (`https://api.figma-gov.com`), a separate origin, and
  the Figma MCP server, which uses OAuth.

## Verification

On 2026-12-08 `BOGUS=not-a-real-key node scripts/probe.mjs figma --key-env
BOGUS` returned HTTP 401 `{"status":401,"err":"Invalid token"}` and was
classified `invalid_api_key`. No key and an empty `X-Figma-Token` both return
401 `{"status":401,"err":"Missing credentials"}`.

On 2026-12-09 the same made-up token sent to each write route
(`POST /comments`, `DELETE /comments/123`, `POST` and `DELETE /reactions`,
`POST` and `PUT /v1/dev_resources`, `DELETE /dev_resources/abc-123`) answered
401 `Invalid token`. No write has been sent with a real token.

The same made-up token sent with curl to every allowed read route answered 401
`Invalid token`, except `GET /v1/files/:file_key`, `/nodes?ids=1:2` and
`/v1/images/:file_key?ids=1:2` (403 `Invalid token`) and
`/variables/local` (403 `{"error":true,"message":"Invalid token"}`).
Without `ids`, `/nodes` and `/v1/images` answer 400 for the missing
parameter. As a control, an undocumented path under a file
(`/v1/files/ABCDEF123456/nothing`) answers 404, so the 401 and 403 answers
show the routes exist.

The probe has not been run with a real token, and no fixture is recorded,
because no Figma token was available. The assertions follow the documented
User response. `node scripts/check-connectors.mjs figma` and the ajv schema
check pass.

## Icons

From Figma's brand asset download linked on
https://www.figma.com/using-the-figma-brand/
(https://static.figma.com/uploads/4fbf4d754dbbc027ba1530205f8747cd97d532e5,
a zip). `icon.svg` is `Figma Icon (Full-color).svg` with its five shapes and
colours unchanged; `mark.svg` is `Figma Icon (Mono-line black).svg` with the
fill set to `currentColor`. Both drop the `width` and `height` attributes and
use the square `viewBox="212 340 600 600"` around the mark. The logo is
Figma's trademark, used to identify the service under its trademark
guidelines; no licence is claimed.
