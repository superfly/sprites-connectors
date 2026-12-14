# Buildkite

Community submission (`owner: community`), not submitted by Buildkite.

## Docs

Sprites sends `Authorization: Bearer <token>` to `https://api.buildkite.com`
([REST authentication](https://buildkite.com/docs/apis/rest-api#authentication)).
Create a personal token in [Personal Settings > API Access Tokens](https://buildkite.com/user/api-access-tokens).
Choose the target organization and copy the token when it appears. Buildkite
only displays it once. Grant only the [scopes](https://buildkite.com/docs/apis/managing-api-tokens#token-scopes)
you need: `read_organizations`, `read_pipelines`, `read_builds` (also covers
jobs) and optionally `read_build_logs`. Logs can contain sensitive output.

The gateway forwards [Link for pagination](https://buildkite.com/docs/apis/rest-api#pagination)
and the remaining quota and reset headers for the organization, user and
deep build listings. On [HTTP 429](https://buildkite.com/docs/apis/rest-api/rate-limits),
Buildkite returns a JSON `message`. Wait the reset interval in seconds for
the exhausted quota. Neither the probe nor the reads start billable jobs.

### Routes

| Route | Docs |
| --- | --- |
| `GET /v2/access-token` | [Current token](https://buildkite.com/docs/apis/rest-api/access-token#get-the-current-token) |
| `GET /v2/organizations` | [List organizations](https://buildkite.com/docs/apis/rest-api/organizations#list-organizations) |
| `GET /v2/organizations/:org` | [Get an organization](https://buildkite.com/docs/apis/rest-api/organizations#get-an-organization) |
| `GET /v2/organizations/:org/pipelines` | [List pipelines](https://buildkite.com/docs/apis/rest-api/pipelines#list-pipelines) |
| `GET /v2/organizations/:org/pipelines/:pipeline` | [Get a pipeline](https://buildkite.com/docs/apis/rest-api/pipelines#get-a-pipeline) |
| `GET /v2/builds` | [List all builds](https://buildkite.com/docs/apis/rest-api/builds#list-all-builds) |
| `GET /v2/organizations/:org/builds` | [Organization builds](https://buildkite.com/docs/apis/rest-api/builds#list-builds-for-an-organization) |
| `GET /v2/organizations/:org/pipelines/:pipeline/builds` | [Pipeline builds](https://buildkite.com/docs/apis/rest-api/builds#list-builds-for-a-pipeline) |
| `GET /v2/organizations/:org/pipelines/:pipeline/builds/:number` | [Get a build](https://buildkite.com/docs/apis/rest-api/builds#get-a-build) |
| `GET /v2/organizations/:org/pipelines/:pipeline/builds/:number/jobs` | [List jobs](https://buildkite.com/docs/apis/rest-api/jobs#list-jobs) |
| `GET /v2/organizations/:org/pipelines/:pipeline/builds/:number/jobs/:job` | [Get a job](https://buildkite.com/docs/apis/rest-api/jobs#get-a-job) |
| `GET /v2/organizations/:org/pipelines/:pipeline/builds/:number/jobs/:job/log` | [Job log](https://buildkite.com/docs/apis/rest-api/jobs#get-a-jobs-log-output) |

No writes: `DELETE /v2/access-token` would revoke the token, pipeline edits
change CI configuration, and build or job actions can interrupt work or incur
charges. The gateway excludes API settings, agent tokens, other keys, billing,
members, invitations, users and account management. It also excludes job
environment variables and remote sessions to avoid exposing runtime access.

### Probe

`GET /v2/access-token` reads just the current token's metadata, including
the owner's name and email. It requires no scope and avoids listing resources
or running a build. The documented 200 object must have non-empty `uuid` text,
a `scopes` array (possibly empty) and no `message` error. A valid token can
pass this check without permission to read builds.

## Verification

On 2026-12-14, `node scripts/probe.mjs buildkite --key-env BOGUS` classified
a made-up token as `invalid_api_key`. All 12 GET routes returned HTTP 401
with curl. The probe returned `{"message":"Authentication required. Please
supply a valid API Access Token: https://buildkite.com/docs/apis/rest-api#authentication"}`
without echoing the token. The default 401 handling needs no `errors` rule.

**Not run with a real token.** No Buildkite token was available, so the
assertions follow the documented response and there is no live fixture.
`node scripts/check-connectors.mjs buildkite` and the ajv schema check passed.

## Icons

Both icons use the paths from [Buildkite's documentation favicon](https://buildkite.com/docs/assets/favicon-D9ra2PHd.svg).
`icon.svg` uses its fallback colors `#14CC80` and `#30F2A2` without the
stylesheet. `mark.svg` uses `currentColor`. Buildkite trademark, used to
identify the service; no licence claimed.
