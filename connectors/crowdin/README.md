# Crowdin community connector

## Docs

Create a [personal access token](https://support.crowdin.com/account-settings/#creating-a-personal-access-token)
under [Account Settings → API → New Token](https://crowdin.com/settings#api-key).
Sprites sends [Authorization: Bearer](https://support.crowdin.com/developer/api/v2/#section/Introduction/Authorization)
to `https://api.crowdin.com`. [Crowdin Enterprise](https://support.crowdin.com/developer/enterprise/api/v2/)
requires an organization-specific host. No extra headers are forwarded.

- [`GET /api/v2/projects`](https://support.crowdin.com/developer/api/v2/#operation/api.projects.getMany) lists projects. The probe uses `?limit=1` to check the token without spending credits.
- [`GET /api/v2/projects/:projectId`](https://support.crowdin.com/developer/api/v2/#operation/api.projects.get) reads project details.
- [`GET /api/v2/projects/:projectId/languages/progress`](https://support.crowdin.com/developer/api/v2/#operation/api.projects.languages.progress.getMany) reads progress across target languages.
- [`GET /api/v2/projects/:projectId/languages/:languageId/progress`](https://support.crowdin.com/developer/api/v2/#operation/api.projects.languages.files.progress.getMany) reads progress for one target language, by file or by branch in a string-based project.
- [`GET /api/v2/projects/:projectId/files/:fileId/languages/progress`](https://support.crowdin.com/developer/api/v2/#operation/api.projects.files.languages.progress.getMany) reads one file's progress across languages.

Use read-only Projects (Settings) (`project.settings`) for the first two routes.
For the last three, select Translation Status in the [scope picker](https://support.crowdin.com/developer/understanding-scopes/)
(`project.status` in the guide, `project.status.progress` in the endpoint docs).
Granular access can restrict both to selected projects.

The [API specification](https://support.crowdin.com/src/assets/api/crowdin/file-based.yml)
sets the minimum page size to 1. The probe needs no project ID and starts no jobs.
The [success schema](https://support.crowdin.com/_llms-txt/api/crowdin/file-based/api.projects.getMany.txt)
requires `data`, which can be an empty list. The probe checks for that list and
no `error`, without requiring optional pagination metadata. A 403 can mean the
wrong space or insufficient scopes, so it has no invalid-key rule.

[Crowdin pricing](https://crowdin.com/pricing) lists no per-request fee for these reads.
The [rate limit](https://support.crowdin.com/developer/api/v2/#section/Introduction/Rate-Limits)
is 20 simultaneous requests across all tokens on one account.

## Verification

Tested directly against `api.crowdin.com` on 2026-12-28.

- The probe returned HTTP 401 (`invalid_api_key`) with a made-up token. It
  also returned 401 without credentials, while `GET /api/v2/languages?limit=1`
  returned 200 without credentials and cannot prove a token works.
- The connector and AJV schema checks passed.

**Not run with a real token.** The assertions follow the documented response.
Verify the probe and progress reads with a scoped Crowdin Cloud token.

## Icons

Both use [Crowdin's official small-scale logo](https://support.crowdin.com/assets/logos/small-scale-logo/svg/smallscale-logo-cDark.svg).
`icon.svg` keeps the original `#263238`, and `mark.svg` uses `currentColor` for
light and dark backgrounds. Crowdin publishes [brand usage guidelines](https://support.crowdin.com/using-logo/),
with no separate open-source licence stated. The logo is Crowdin's trademark.
