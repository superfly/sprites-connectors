# Crowdin community connector

## Docs

Create a [personal access token](https://support.crowdin.com/account-settings/#creating-a-personal-access-token)
under [Account Settings → API → New Token](https://crowdin.com/settings#api-key).
Sprites sends [Authorization: Bearer](https://support.crowdin.com/developer/api/v2/#section/Introduction/Authorization)
to `https://api.crowdin.com`. [Crowdin Enterprise](https://support.crowdin.com/developer/enterprise/api/v2/)
requires an organization-specific host. No extra headers are forwarded.

| Route | Docs |
| --- | --- |
| `GET /api/v2/projects` | [List Projects](https://support.crowdin.com/developer/api/v2/#operation/api.projects.getMany) |
| `GET /api/v2/projects/:projectId` | [Get Project](https://support.crowdin.com/developer/api/v2/#operation/api.projects.get) |
| `GET /api/v2/projects/:projectId/languages/progress` | [Get Project Progress](https://support.crowdin.com/developer/api/v2/#operation/api.projects.languages.progress.getMany) |
| `GET /api/v2/projects/:projectId/languages/:languageId/progress` | [Get Language Progress](https://support.crowdin.com/developer/api/v2/#operation/api.projects.languages.files.progress.getMany) |
| `GET /api/v2/projects/:projectId/files/:fileId/languages/progress` | [Get File Progress](https://support.crowdin.com/developer/api/v2/#operation/api.projects.files.languages.progress.getMany) |

Use read-only Projects (Settings) (`project.settings`) for the first two routes.
For the last three, select Translation Status in the [scope picker](https://support.crowdin.com/developer/understanding-scopes/)
(`project.status` in the guide, `project.status.progress` in the endpoint docs).
Granular access can restrict both to selected projects.

The probe uses `GET /api/v2/projects?limit=1`. This is the smallest page in the
[API specification](https://support.crowdin.com/src/assets/api/crowdin/file-based.yml).
It needs no project ID and starts no jobs. The [200 schema](https://support.crowdin.com/_llms-txt/api/crowdin/file-based/api.projects.getMany.txt)
allows an empty `data` list. The probe also checks for integer `pagination.offset`
and `pagination.limit` and no `error`.

Authorization errors carry `error.message` and `error.code`. A 401 means invalid
credentials. A 403 can mean the wrong space or insufficient scopes, so it has no
invalid-key rule. The [rate limit](https://support.crowdin.com/developer/api/v2/#section/Introduction/Rate-Limits)
is 20 simultaneous requests across all tokens on one account (429 if exceeded).
[Crowdin pricing](https://crowdin.com/pricing) lists no per-request fee for these reads.

Not forwarded: key, billing, member, user and account management, or any writes.
Progress tracking needs no source text, downloads, builds, reports or translation orders.

## Verification

On 2026-12-28, `node scripts/check-connectors.mjs crowdin` and AJV draft 2020
validation passed. With a made-up token, `scripts/probe.mjs` reported HTTP 401
(`invalid_api_key`). Curl returned `{"error":{"message":"Unauthorized","code":401}}`
on all five routes with the same token. For project routes, use an existing
project ID: placeholder `1` returned 404 `Project Not Found` before authentication,
while [public project 3579](https://crowdin.com/project/minecraft) returned 401
(`fr` for the language and `2` for the file).

**Not run with a real token.** The assertions follow the documented response.
There is no recorded fixture.

## Icons

Both use the [Crowdin mark from Simple Icons](https://cdn.jsdelivr.net/npm/simple-icons@latest/icons/crowdin.svg),
in `#2E3340` for `icon.svg` and `currentColor` for `mark.svg`.
Crowdin trademark, used to identify the service; no licence claimed.
