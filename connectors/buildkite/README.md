# Buildkite

Community submission (`owner: community`), not submitted by Buildkite.

## Docs

- Authentication: https://buildkite.com/docs/apis/rest-api#authentication.
  Base URL `https://api.buildkite.com`, `Authorization: Bearer <token>`.
  Tokens are created in Personal Settings > API Access Tokens
  (https://buildkite.com/user/api-access-tokens), per
  https://buildkite.com/docs/apis/managing-api-tokens. The credential type
  must stay **Token**; the preview **Public Key** type registers an RSA key
  and yields no bearer token. Each token is tied to one organization, chosen
  under Organization Access, and Buildkite displays it only once.
- Scopes: https://buildkite.com/docs/apis/managing-api-tokens#token-scopes.
  The routes need `read_organizations`, `read_pipelines`, `read_builds`
  (which also covers jobs) and, for logs only, `read_build_logs`. Logs can
  contain sensitive output.
- Probe: `GET /v2/access-token`, "Get the current token",
  https://buildkite.com/docs/apis/rest-api/access-token#get-the-current-token.
  It needs no scope and returns the token's `uuid`, `scopes`, `description`,
  `created_at`, `expires_at` and owner `name` and `email`, without listing
  resources or running a build. Asserts `uuid` is a non-empty string,
  `scopes` is an array (possibly empty) and `message` (the error field) is
  absent. A valid token passes without permission to read builds.
- Routes, all `GET`:
  - `/v2/organizations` and `/v2/organizations/:org`:
    https://buildkite.com/docs/apis/rest-api/organizations
  - `/v2/organizations/:org/pipelines` and `.../pipelines/:pipeline`:
    https://buildkite.com/docs/apis/rest-api/pipelines
  - `/v2/builds`, `/v2/organizations/:org/builds`,
    `.../pipelines/:pipeline/builds` and `.../builds/:number`:
    https://buildkite.com/docs/apis/rest-api/builds
  - `.../builds/:number/jobs`, `.../jobs/:job` and `.../jobs/:job/log`:
    https://buildkite.com/docs/apis/rest-api/jobs (List jobs, Get a job,
    Get a job's log output)
  - `/v2/access-token`, the probe.

  Slugs, build numbers and job UUIDs fit the default `:param` rule.
- Pagination: https://buildkite.com/docs/apis/rest-api#pagination, the `Link`
  header, forwarded. List jobs pages with an `after` cursor in the body's
  `links.next` instead.
- Rate limits: https://buildkite.com/docs/apis/rest-api/rate-limits (200 per
  minute per organization, 50 per user by default). The `RateLimit-*`,
  `RateLimit-User-*` and `RateLimit-DeepBuildsList-*` remaining and reset
  headers are forwarded. A 429 carries a JSON `message` and `scope`; wait the
  matching reset header's seconds before retrying.
- Billing: the probe and the reads start no jobs and use no build minutes,
  and carry no separate per-request charge; only rate limits apply.
- Errors are `{"message": "..."}`. A wrong token is 401, so no `errors` rule
  is needed.
- Left out on purpose: every write. `DELETE /v2/access-token` would revoke
  the token, pipeline edits change CI configuration, and build or job
  actions (create, cancel, rebuild, retry, unblock, reprioritize, log
  deletion) can interrupt work or start billable jobs. Also left out: API
  settings, agent tokens, other keys, billing, members, invitations, users
  and account management, job environment variables (`read_job_env`) and
  SSH or remote desktop sessions, which expose runtime access.

## Verification

On 2026-12-14 `node scripts/probe.mjs buildkite --key-env BOGUS` with a
made-up token returned HTTP 401 `{"message":"Authentication required. Please
supply a valid API Access Token: https://buildkite.com/docs/apis/rest-api#authentication"}`
without echoing the token, and was classified `invalid_api_key`. All 12
allowed routes also answered 401 to curl with a made-up token, while an
undocumented path answered 404, confirming the paths exist. The probe has not
been run with a real token; the assertions follow the documented response.
`node scripts/check-connectors.mjs buildkite` and the ajv schema check pass.

## Icons

Both icons use the paths from Buildkite's documentation favicon
(https://buildkite.com/docs/assets/favicon-D9ra2PHd.svg). `icon.svg` uses
its fallback colours `#14CC80` and `#30F2A2` without the stylesheet;
`mark.svg` is the same paths in `currentColor`. The logo is Buildkite's
trademark, used here to identify the service; no licence is claimed.
