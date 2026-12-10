# Vercel

Community submission (`owner: community`), not submitted by Vercel.

## Docs

- API overview and authentication: https://vercel.com/docs/rest-api and
  https://vercel.com/docs/accounts/access-tokens. Base URL
  `https://api.vercel.com`, `Authorization: Bearer <token>`. Users create
  access tokens (prefix `vcp_`) at https://vercel.com/account/tokens with
  Full Account, Team or Project scope and an expiration. Team-scoped and
  project-scoped tokens infer the team (and project) automatically;
  full-account tokens target the user's default team unless `?teamId=` or
  `?slug=` is passed.
- Probe: `GET /v7/deployments?limit=1`,
  https://vercel.com/docs/rest-api/deployments/list-deployments and
  https://vercel.com/docs/accounts/access-tokens#list-deployments-with-an-access-token.
  Returns `{"deployments": [...], "pagination": {"count": <int>, "next": ..., "prev": ...}}`,
  is read-only with no cost, and works across all three token scopes (Full
  Account with a default team, Team, and Project). Asserts `deployments` is a
  list, `pagination` is an object, `pagination.count` is an integer, and
  `error` is absent.
  - Alternatives considered: `GET /v2/user`
    (https://vercel.com/docs/rest-api/user/get-the-user) is denied (403) for
    project-scoped tokens because Vercel's access-tokens page states that
    project-scoped tokens deny requests to user-level and team-level
    resources, and exposing `/v2/user` also returns account email and billing
    fields. `GET /v10/projects?limit=1`
    (https://vercel.com/docs/rest-api/getting-started) documents a `oneOf`
    response that may be either a bare array or a paginated object, whereas
    `GET /v7/deployments?limit=1` always returns a JSON object.
- Routes (all read-only `GET`, 42 routes):
  - Deployments:
    - `GET /v7/deployments`:
      https://vercel.com/docs/rest-api/deployments/list-deployments
    - `GET /v13/deployments/:idOrUrl`:
      https://vercel.com/docs/rest-api/deployments/get-a-deployment-by-id-or-url
    - `GET /v3/deployments/:idOrUrl/events`:
      https://vercel.com/docs/rest-api/deployments/get-deployment-events
    - `GET /v6/deployments/:id/files`:
      https://vercel.com/docs/rest-api/deployments/list-deployment-files
    - `GET /v8/deployments/:id/files/:fileId`:
      https://vercel.com/docs/rest-api/deployments/get-deployment-file-contents
    - `GET /v2/deployments/:id/aliases`:
      https://vercel.com/docs/rest-api/aliases/list-deployment-aliases
  - Logs:
    - `GET /v1/projects/:projectId/deployments/:deploymentId/runtime-logs`:
      https://vercel.com/docs/rest-api/logs/get-logs-for-a-deployment
  - Projects:
    - `GET /v10/projects`:
      https://vercel.com/docs/rest-api/projects/retrieve-a-list-of-projects
    - `GET /v9/projects/:idOrName`:
      https://vercel.com/docs/rest-api/projects/find-a-project-by-id-or-name
    - `GET /v9/projects/:idOrName/domains`:
      https://vercel.com/docs/rest-api/projects/retrieve-project-domains-by-project-by-id-or-name
    - `GET /v9/projects/:idOrName/domains/:domain`:
      https://vercel.com/docs/rest-api/projects/get-a-project-domain
    - `GET /v9/projects/:idOrName/custom-environments`:
      https://vercel.com/docs/rest-api/environment/retrieve-custom-environments
    - `GET /v9/projects/:idOrName/custom-environments/:environmentSlugOrId`:
      https://vercel.com/docs/rest-api/environment/retrieve-a-custom-environment
    - `GET /v1/projects/:projectId/promote/aliases`:
      https://vercel.com/docs/rest-api/projects/gets-a-list-of-aliases-with-status-for-the-current-promote
    - `GET /v1/projects/:projectId/routes`:
      https://vercel.com/docs/rest-api/project-routes/get-project-routing-rules
    - `GET /v1/projects/:projectId/routes/versions`:
      https://vercel.com/docs/rest-api/project-routes/get-routing-rule-version-history
  - Rolling releases:
    - `GET /v1/projects/:idOrName/rolling-release`:
      https://vercel.com/docs/rest-api/rolling-release/get-the-active-rolling-release-information-for-a-project
    - `GET /v1/projects/:idOrName/rolling-release/config`:
      https://vercel.com/docs/rest-api/rolling-release/get-rolling-release-configuration
  - Checks:
    - `GET /v2/projects/:projectIdOrName/checks`:
      https://vercel.com/docs/rest-api/checks-v2/list-all-checks-for-a-project
    - `GET /v2/projects/:projectIdOrName/checks/:checkId`:
      https://vercel.com/docs/rest-api/checks-v2/get-a-check
    - `GET /v2/projects/:projectIdOrName/checks/:checkId/runs`:
      https://vercel.com/docs/rest-api/checks-v2/list-runs-for-a-check
    - `GET /v2/deployments/:deploymentId/check-runs`:
      https://vercel.com/docs/rest-api/checks-v2/list-check-runs-for-a-deployment
    - `GET /v2/deployments/:deploymentId/check-runs/:checkRunId`:
      https://vercel.com/docs/rest-api/checks-v2/get-a-check-run
  - Aliases:
    - `GET /v4/aliases`:
      https://vercel.com/docs/rest-api/aliases/list-aliases
    - `GET /v4/aliases/:idOrAlias`:
      https://vercel.com/docs/rest-api/aliases/get-an-alias
  - Domains and DNS:
    - `GET /v5/domains`:
      https://vercel.com/docs/rest-api/domains/list-all-the-domains
    - `GET /v5/domains/:domain`:
      https://vercel.com/docs/rest-api/domains/get-information-for-a-single-domain
    - `GET /v6/domains/:domain/config`:
      https://vercel.com/docs/rest-api/domains/get-a-domain-s-configuration
    - `GET /v9/domains/:domain/verification`:
      https://vercel.com/docs/rest-api/domains/get-domain-verification-record
    - `GET /v1/domains/:domain/project-domains`:
      https://vercel.com/docs/rest-api/domains/list-project-domains-by-apex-domain
    - `GET /v5/domains/:domain/records`:
      https://vercel.com/docs/rest-api/dns/list-existing-dns-records
  - Bulk redirects:
    - `GET /v1/bulk-redirects`:
      https://vercel.com/docs/rest-api/bulk-redirects/gets-project-level-redirects
    - `GET /v1/bulk-redirects/versions`:
      https://vercel.com/docs/rest-api/bulk-redirects/get-the-version-history-for-a-project-s-redirects
  - Firewall and Web Analytics:
    - `GET /v1/security/firewall/config`:
      https://vercel.com/docs/rest-api/security/returns-activated-waf-config
    - `GET /v1/security/firewall/config/:configVersion`:
      https://vercel.com/docs/rest-api/security/read-firewall-configuration
    - `GET /v1/security/firewall/attack-status`:
      https://vercel.com/docs/rest-api/security/read-active-attack-data
    - `GET /v1/security/firewall/events`:
      https://vercel.com/docs/rest-api/security/read-firewall-actions-by-project
    - `GET /v1/security/firewall/events/summary`:
      https://vercel.com/docs/rest-api/security/read-firewall-actions-summary-by-project
    - `GET /v1/query/web-analytics/visits/aggregate`:
      https://vercel.com/docs/rest-api/web-analytics/aggregates-page-views
    - `GET /v1/query/web-analytics/events/aggregate`:
      https://vercel.com/docs/rest-api/web-analytics/aggregates-custom-events
    - `GET /v1/query/web-analytics/visits/count`:
      https://vercel.com/docs/rest-api/web-analytics/counts-page-views
    - `GET /v1/query/web-analytics/events/count`:
      https://vercel.com/docs/rest-api/web-analytics/counts-custom-events
- Path parameters: `path_param` is `\A[A-Za-z0-9._-]+\z` so domain names
  (`example.com`), deployment hostnames (`my-app-abc123.vercel.app`), aliases
  and project names containing dots match. The gateway's path check still
  blocks `.` and `..` segments.
- Rate limits and response headers: https://vercel.com/docs/limits#rate-limits
  and https://vercel.com/docs/limits#rate-limit-headers. Vercel enforces
  per-endpoint limits (for example, `api-projects-domains-get` at 500/min and
  `now-alias-get` at 300/10 min) and returns `X-RateLimit-Limit`,
  `X-RateLimit-Remaining`, `X-RateLimit-Reset` and (on 429) `Retry-After`,
  plus `X-Vercel-Id` for request tracing. All five are forwarded.
- Errors: https://vercel.com/docs/rest-api/errors and
  https://vercel.com/docs/accounts/access-tokens#troubleshoot-authentication-errors.
  Bodies use `{"error": {"code": "...", "message": "..."}}`. An invalid,
  expired or deleted token returns HTTP 403 with `"invalidToken": true`, and
  a missing or empty token returns HTTP 403 with `"missingToken": true`, so
  the probe maps both 403 error shapes to `invalid_api_key` without
  misclassifying other 403 scope denials. A full-account token without a
  default team can return 401 when `teamId`/`slug` is omitted
  (https://vercel.com/docs/rest-api/getting-started#handle-common-401-403-and-429-responses).
  The four Web Analytics query endpoints also document HTTP 402; Vercel bills
  Web Analytics on collected events rather than per API query, while custom
  events (`events/aggregate`, `events/count`) require Pro or Enterprise
  (https://vercel.com/docs/analytics/limits-and-pricing).
- Timeouts and streaming: Sprites waits 120 seconds for response headers.
  `GET /v3/deployments/:idOrUrl/events` streams indefinitely when `follow=1`,
  so the example omits `follow` and sets `limit=100`.
  `GET /v1/projects/:projectId/deployments/:deploymentId/runtime-logs`
  streams newline-delimited JSON, so the example note advises passing a short
  client timeout such as `curl --max-time 30`.
- Sensitive fields in forwarded read responses: although dedicated
  environment variable endpoints are blocked, `GET /v10/projects` and
  `GET /v9/projects/:idOrName` still include each project's `env` list
  (`plain` values in plaintext; encrypted/sensitive values remain encrypted
  with `decrypted: false`), `link.deployHooks` URLs (which Vercel's docs at
  https://vercel.com/docs/deploy-hooks#security warn allow anyone with the
  URL to trigger a deployment without authentication), and `protectionBypass`
  automation bypass secrets
  (https://vercel.com/docs/deployment-protection/methods-to-bypass-deployment-protection/protection-bypass-automation);
  `GET /v2/deployments/:id/aliases`, `GET /v4/aliases` and
  `GET /v4/aliases/:idOrAlias` also return `protectionBypass` shareable-link
  tokens. The Scope notice calls these out so users can scope tokens to a
  single project or avoid projects with Deploy Hooks or bypass secrets when
  needed.
- Left out on purpose:
  - Dedicated environment variable endpoints (`GET/POST/PATCH/DELETE /v10/projects/:idOrName/env`,
    `GET/PATCH/DELETE /v1/projects/:idOrName/env/:id`, `/v1/env`, `/v1/env/:id`)
    because `?decrypt=true` and `/env/:id` return decrypted project and team
    secrets, which would defeat keeping secrets off the Sprite.
  - All write and destructive routes: deployment creation and file upload
    (`POST /v13/deployments`, `POST /v2/files`, which can target production
    and incur billable build minutes), deployment cancel/delete, project
    create/update/delete/pause/transfer/promote/rollback, domain/DNS/alias
    mutations, domain registrar purchases and transfers, checks/routes/bulk
    redirects/firewall/rolling-release writes, webhooks, log drains, edge
    cache invalidations, Global Config tokens and writes, feature flags and
    SDK keys, storage stores, sandboxes, VCR, CI writes and AI Gateway BYOK
    credentials/budgets.
  - Teams (`GET /v2/teams`, `GET /v2/teams/:teamId`): both endpoints return
    `inviteCode` ("Code that can be used to join this Team. Only visible to
    Team owners"), which lets another Vercel account join the team via
    `POST /v1/teams/:teamId/members/teams/join`
    (https://vercel.com/docs/rest-api/teams/list-all-teams,
    https://vercel.com/docs/rest-api/teams/get-a-team,
    https://vercel.com/docs/rest-api/teams/join-a-team). Team- and
    project-scoped tokens infer the team automatically, and `GET /v7/deployments`
    already includes `team.id` and `team.slug` on returned deployments.
  - Account, user, token, member, billing, OIDC, KMS and organization
    endpoints (`/v2/user`, `DELETE /v1/user`, `/v3/events`, `/v*/user/tokens`,
    `/v1/billing/*`, `/v1/projects/:idOrName/rolling-release/billing`,
    `/v*/teams/:teamId/members`, `/v1/projects/:idOrName/members`,
    `/v1/organizations/*`, `/v1/access-groups/*`, `/v1/projects/:idOrName/token`,
    `/v1/kms/*`, `/v1/integrations/*`, `/v1/installations/*`).

## Verification

On 2026-12-10:

- `BOGUS=not-a-real-key node scripts/probe.mjs vercel --key-env BOGUS`
  returned HTTP 403 `{"error":{"code":"forbidden","message":"Not authorized","invalidToken":true}}`
  and was classified `invalid_api_key`. Without an `Authorization` header (or
  with an empty Bearer value), `GET /v7/deployments?limit=1` returned HTTP
  403 `{"error":{"code":"forbidden","message":"The request is missing an authentication token","missingToken":true}}`.
- Every allowed route was called with the made-up key on 2026-12-10:
  - 40 of 42 routes returned HTTP 403 `{"error":{"code":"forbidden","message":"Not authorized","invalidToken":true}}`
    (the Web Analytics and Bulk Redirects routes validate required query
    parameters such as `projectId`, `since`, `until` and `by` before auth and
    returned 403 once those parameters were supplied).
  - The remaining two routes (`GET /v3/deployments/:idOrUrl/events` and
    `GET /v8/deployments/:id/files/:fileId`) check deployment existence before
    authentication and returned HTTP 404
    `{"error":{"code":"not_found","message":"Deployment not found."}}` and
    `{"error":{"code":"not_found","message":"Deployment not found","fid":"file_test"}}`,
    distinct from a nonexistent Vercel path which returns HTTP 404
    `{"error":{"code":"not_found","message":"The requested API endpoint was not found."}}`.
- The probe has not been run with a real Vercel access token; the assertions
  follow the documented `GET /v7/deployments` response schema.
- `node scripts/check-connectors.mjs vercel` and the ajv schema check pass.

## Icons

Both icons are Vercel's official black symbol SVG from Vercel's brand page
(https://vercel.com/geist/brands, file
https://vercel.com/geist/brands/assets/vercel-symbol-black.svg), with the
redundant `style="fill:black;fill-opacity:1;"` attribute removed so it passes
the repository's SVG allowlist. `icon.svg` fills the triangle with `#000000`;
`mark.svg` uses `currentColor`. Vercel, the Vercel design, Next.js and
related marks, designs and logos are trademarks or registered trademarks of
Vercel, Inc. or its affiliates in the US and other countries; used here to
identify the service, no licence is claimed.
