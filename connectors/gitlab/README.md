# GitLab

Community submission (`owner: community`), not submitted by GitLab.

## Docs

- API overview and pagination: https://docs.gitlab.com/api/rest/. Base URL
  `https://gitlab.com`, all REST routes under `/api/v4/`. Offset pagination
  returns `Link` plus `x-page`, `x-next-page`, `x-prev-page`, `x-per-page`,
  `x-total` and `x-total-pages` (omitting totals above 10,000 records);
  keyset pagination returns `Link`, `x-next-cursor` and `x-prev-cursor`.
  All of these headers, along with `x-request-id`, are forwarded.
- Authentication: https://docs.gitlab.com/api/rest/authentication/. Personal,
  project and group access tokens go in the `PRIVATE-TOKEN` header
  (recommended by GitLab; written lower-case as `"private-token"` in
  `connector.json`). Token creation and lifetime:
  https://docs.gitlab.com/user/profile/personal_access_tokens/ (Edit profile
  → Access → Personal access tokens, `https://gitlab.com/-/user_settings/personal_access_tokens`;
  default expiry 365 days, subject to group policy; not refreshed).
  Fine-grained personal access tokens (GA in GitLab 19.2):
  https://docs.gitlab.com/auth/tokens/fine_grained_access_tokens/ and
  https://docs.gitlab.com/auth/tokens/fine_grained_access_tokens_rest/.
  Project and group access tokens (GitLab.com Premium and Ultimate; backed by
  bot users): https://docs.gitlab.com/user/project/settings/project_access_tokens/
  and https://docs.gitlab.com/user/group/settings/group_access_tokens/.
  Token prefixes (`glpat-` for personal, project and group access tokens):
  https://docs.gitlab.com/security/tokens/#token-prefixes.
  Scopes: https://docs.gitlab.com/security/tokens/access_token_scopes/.
- Probe: `GET /api/v4/user`, "Retrieve the current user",
  https://docs.gitlab.com/api/users/#retrieve-the-current-user. It is the
  endpoint GitLab's own troubleshooting guide recommends for verifying an
  access token (https://docs.gitlab.com/api/rest/troubleshooting/#status-code-401):
  it needs no project or group ID, changes nothing, and returns a single JSON
  user object (`id` integer, `username` string, `state` string, ...). It
  works with legacy personal, project or group access tokens carrying
  `read_api` or `api` (and personal tokens with `read_user`), and with
  fine-grained personal access tokens carrying `User: Read`. Asserts `id` is
  an integer, `username` and `state` are non-empty strings, and both `error`
  and `message` (GitLab's error keys) are absent. `GET /api/v4/users` is not
  used because it returns a top-level JSON array.
- Errors: https://docs.gitlab.com/api/rest/troubleshooting/. Missing,
  invalid, expired or revoked tokens return HTTP 401
  `{"message":"401 Unauthorized"}`, which Sprites classifies as
  `invalid_api_key` without a custom `errors` rule. Valid tokens lacking a
  required scope or permission return HTTP 403
  (`{"error":"insufficient_scope","error_description":"...","scope":"..."}`
  for legacy scopes, or an access-denied message for fine-grained tokens);
  403 is intentionally not mapped to `invalid_api_key` because the token
  itself is valid. Validation failures return 400 with `{"message": ...}`
  (string or field map).
- Rate limits: https://docs.gitlab.com/user/gitlab_com/rate_limits/ and
  https://docs.gitlab.com/administration/settings/user_and_ip_rate_limits/#response-headers.
  GitLab.com's REST API has no per-request charge. Free plan limits
  (5,000/hour sustained and 100/minute burst for API traffic) and the
  2,000/minute authenticated API limit are in effect; Premium (15,000/hour
  and 1,250/minute) and Ultimate (25,000/hour and 2,000/minute) plan limits
  are planned to take effect in January 2027. Endpoint-specific limits also
  apply (for example 100/minute for Search, 50/minute for
  `GET /api/v4/groups`, 500/minute
  for repository files, 400/minute for blame, 5/minute for blobs over
  10 MB). Unauthenticated IP traffic is limited to 60 requests/hour.
  Throttled requests return HTTP 429 with plain-text body and `Retry-After`,
  `RateLimit-ResetTime`, `RateLimit-Reset`, `RateLimit-Name`,
  `RateLimit-Limit`, `RateLimit-Observed` and `RateLimit-Remaining`, all
  forwarded when returned (GitLab omits rate-limit headers on Projects,
  Groups and Users endpoints and does not expose application-level limits
  in headers).
- Scope limitation: GitLab.com only (`https://gitlab.com`). Self-managed
  GitLab and GitLab Dedicated run on customer hostnames, which the connector
  format cannot accept from the user. GitLab's MCP server (`/api/v4/mcp`)
  uses OAuth and is out of scope.

## Routes

All 57 forwarded routes are `GET` (read-only). To find a numeric project ID,
use `/api/v4/search?scope=projects&search=PROJECT_NAME` where project search
is available, or copy the ID from the GitLab UI.

| Route | Docs |
| --- | --- |
| `GET /api/v4/user` | [Users — Retrieve the current user](https://docs.gitlab.com/api/users/#retrieve-the-current-user) |
| `GET /api/v4/projects/:id/languages` | [Projects](https://docs.gitlab.com/api/projects/) |
| `GET /api/v4/groups`, `/api/v4/groups/:id/subgroups` | [Groups](https://docs.gitlab.com/api/groups/) |
| `GET /api/v4/groups/:id/issues` | [Issues — List all group issues](https://docs.gitlab.com/api/issues/#list-all-group-issues) |
| `GET /api/v4/groups/:id/merge_requests` | [Merge requests — List group merge requests](https://docs.gitlab.com/api/merge_requests/#list-group-merge-requests) |
| `GET /api/v4/projects/:id/repository/tree`, `/blobs/:sha`, `/blobs/:sha/raw`, `/compare` | [Repositories](https://docs.gitlab.com/api/repositories/) |
| `GET /api/v4/projects/:id/repository/files/:file_path`, `/files/:file_path/raw`, `/files/:file_path/blame` | [Repository files](https://docs.gitlab.com/api/repository_files/) |
| `GET /api/v4/projects/:id/repository/commits`, `/commits/:sha`, `/commits/:sha/diff`, `/comments`, `/discussions`, `/statuses`, `/merge_requests` | [Commits](https://docs.gitlab.com/api/commits/) |
| `GET /api/v4/projects/:id/repository/branches`, `/branches/:branch` | [Branches](https://docs.gitlab.com/api/branches/) |
| `GET /api/v4/projects/:id/repository/tags`, `/tags/:tag_name` | [Tags](https://docs.gitlab.com/api/tags/) |
| `GET /api/v4/issues`, `/api/v4/projects/:id/issues`, `/api/v4/projects/:id/issues/:issue_iid` | [Issues](https://docs.gitlab.com/api/issues/) |
| `GET /api/v4/projects/:id/issues/:issue_iid/notes`, `/api/v4/projects/:id/merge_requests/:merge_request_iid/notes` | [Notes](https://docs.gitlab.com/api/notes/) |
| `GET /api/v4/projects/:id/issues/:issue_iid/discussions`, `/api/v4/projects/:id/merge_requests/:merge_request_iid/discussions` | [Discussions](https://docs.gitlab.com/api/discussions/) |
| `GET /api/v4/projects/:id/labels` | [Project labels](https://docs.gitlab.com/api/labels/) |
| `GET /api/v4/projects/:id/milestones` | [Project milestones](https://docs.gitlab.com/api/milestones/) |
| `GET /api/v4/merge_requests`, `/api/v4/projects/:id/merge_requests`, `/merge_requests/:merge_request_iid`, `/diffs`, `/raw_diffs`, `/commits`, `/pipelines`, `/versions` | [Merge requests](https://docs.gitlab.com/api/merge_requests/) |
| `GET /api/v4/pipelines`, `/api/v4/projects/:id/pipelines`, `/pipelines/latest`, `/pipelines/:pipeline_id`, `/test_report`, `/test_report_summary` | [Pipelines](https://docs.gitlab.com/api/pipelines/) |
| `GET /api/v4/projects/:id/pipelines/:pipeline_id/jobs`, `/trigger_jobs`, `/api/v4/projects/:id/jobs`, `/jobs/:job_id`, `/jobs/:job_id/trace` | [Jobs](https://docs.gitlab.com/api/jobs/) |
| `GET /api/v4/projects/:id/releases`, `/releases/:tag_name` | [Project releases](https://docs.gitlab.com/api/releases/) |
| `GET /api/v4/search`, `/api/v4/groups/:id/search`, `/api/v4/projects/:id/search` | [Search](https://docs.gitlab.com/api/search/) |

### Left out on purpose

- **All write and delete endpoints** (repository commits, file writes, branch
  and tag creation/deletion, project/group creation/settings/deletion,
  merges, approvals, pipeline creation/retry/cancel/play/erase, issue and
  merge request creation/edits, and notes/discussions writes):
  - Legacy personal, project and group tokens only offer `read_api` versus
    the full-access `api` scope (which also covers registries and Git push),
    so keeping the connector read-only lets users stick to `read_api`.
  - GitLab evaluates [quick actions](https://docs.gitlab.com/user/project/quick_actions/)
    inside issue/MR descriptions and notes (`/merge`, `/approve`,
    `/run_pipeline`, `/close`, `/confidential`, `/move`, `/promote`), so
    forwarding `POST .../notes` or `POST .../merge_requests` with an `api`
    token would let a Sprite merge, approve or trigger billable CI pipelines
    even with those endpoints excluded.
  - Triggering or retrying pipelines consumes CI/CD compute minutes, and
    `PUT /projects/:id/issues/:issue_iid` can clear `confidential`.
- **Project and group metadata reads**: `GET /api/v4/projects`,
  `GET /api/v4/projects/:id`, `GET /api/v4/groups/:id` and
  `GET /api/v4/groups/:id/projects` can return legacy runner registration
  tokens to callers with sufficient permissions.
- **Secrets, credentials, tokens and keys**: personal, project, group and
  impersonation token endpoints, SSH/GPG keys, deploy keys and deploy tokens,
  CI/CD variables (including `GET /projects/:id/pipelines/:pipeline_id/variables`),
  job token scopes, OAuth applications, support PINs, and webhooks (which
  carry secret tokens).
- **Members, users, runners and billing/admin**: project/group member and
  role management, user administration (`/users`, `/user/status`,
  `/user/emails`, `/user/runners`, `Sudo` header), runner registration and
  management, subscriptions and plan limits, audit events, and instance
  admin endpoints.
- **Redirect-only, deprecated and beta/feature-flagged routes**:
  `GET /projects/:id/releases/permalink/latest` (returns HTTP 303 with an
  empty body and `Location` header, which the gateway does not follow or
  forward; callers can use `GET /api/v4/projects/:id/releases?per_page=1`
  instead), deprecated `/merge_requests/:iid/changes` (replaced by `/diffs`),
  deprecated `/pipelines/:pipeline_id/bridges` (replaced by `/trigger_jobs`),
  and beta feature-flagged `POST /projects/:id/repository/blobs/batch`
  (`repository_blobs_batch_api`, disabled by default).

## Path parameters

`path_param` is `\A[A-Za-z0-9._+@-]+\z` so numeric IDs, single-segment group
slugs, commit/blob SHAs, top-level filenames (`README.md`, `.gitlab-ci.yml`)
and semantic-version tags (`v1.2.3+build.1`) match while `%` stays excluded.
The gateway's `safePath` check also rejects `%2F` (URL-encoded slashes), so:

- Callers should use numeric project and group IDs rather than
  `group%2Fproject`.
- Nested repository files cannot be addressed via
  `/repository/files/dir%2Ffile`; callers list directories with
  `GET /api/v4/projects/:id/repository/tree?path=dir&ref=main` and fetch blobs
  by SHA via `GET /api/v4/projects/:id/repository/blobs/:sha/raw`.
- Branch or tag names containing `/` can be looked up with `?search=...` on
  the list endpoints or via commit SHAs.

`/pipelines/latest` is a literal beside `/pipelines/:pipeline_id` and wins by
the route matcher's rules.

## Verification

- On 2026-12-10 `BOGUS=glpat-not-a-real-key node scripts/probe.mjs gitlab --key-env BOGUS`
  returned HTTP 401 and was classified `invalid_api_key`. Live `curl`
  requests to `GET https://gitlab.com/api/v4/user` with no `PRIVATE-TOKEN`
  header, an empty `PRIVATE-TOKEN:` header, and a made-up token all
  returned HTTP 401 `{"message":"401 Unauthorized"}`.
- On 2026-12-10 sending the made-up `PRIVATE-TOKEN` to every route in the
  earlier 61-route list on `https://gitlab.com` returned HTTP 401
  `{"message":"401 Unauthorized"}` (none returned 404).
- As an unauthenticated route-existence control on `https://gitlab.com` on
  2026-12-10, `GET /api/v4/projects/278964/definitely_not_a_real_route`
  returned HTTP 404 `{"error":"404 Not Found"}`, while spot-checked routes
  on public projects `278964` (`gitlab-org/gitlab`) and `250833`
  (`gitlab-org/gitlab-runner`) and group `9970` (`gitlab-org`) returned
  HTTP 200 (`/projects/278964`, `/languages`, `/groups/9970`,
  `/repository/tree`, `/repository/files/README.md?ref=master`,
  `/repository/files/README.md/raw?ref=master`, `/repository/blobs/:sha/raw`,
  `/repository/commits`, `/repository/branches`, `/repository/tags`,
  `/issues`, `/merge_requests`, `/merge_requests/:iid/raw_diffs`,
  `/pipelines`, `/pipelines/latest`, `/pipelines/:id/trigger_jobs`, and
  `/projects/250833/releases`).
- **Not run with a real token.** No GitLab access token was available in the
  environment, so no fixture is recorded and the probe assertions follow the
  documented `GET /api/v4/user` response.
- `node scripts/check-connectors.mjs gitlab`, `node scripts/check-connectors.mjs`,
  `node --test "scripts/test/*.test.mjs"`, and the ajv schema check all pass.

## Icons

Both icons come from GitLab's official press kit at
https://about.gitlab.com/press/press-kit/:

- `icon.svg`: `https://about.gitlab.com/images/press/gitlab-logo-500-rgb.svg`
  (Logomark, full color), with its four paths and official colours
  (`#e24329`, `#fc6d26`, `#fca326`) converted from `<style>` classes to inline
  `fill` attributes, `width`/`height`/`id`/`data-name` removed, and cropped
  to the centered square `viewBox="109 109 162 162"`.
- `mark.svg`: `https://about.gitlab.com/images/press/gitlab-logo-600-rgb.svg`
  (Logomark, 1-color), with `<style>` and `<g id="LOGO">` removed, `fill` set
  to `currentColor`, and cropped to the centered square
  `viewBox="90 90 200 200"`.

The GitLab logo is GitLab Inc.'s trademark (guidelines at
https://handbook.gitlab.com/handbook/marketing/brand-experience/trademark-guidelines/),
used here to identify the service; no licence is claimed.
