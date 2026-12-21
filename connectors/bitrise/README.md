# Bitrise

## Docs

[Bitrise authentication](https://docs.bitrise.io/en/bitrise-ci/api/authenticating-with-the-bitrise-api)
uses `Authorization: <token>` without a prefix at `https://api.bitrise.io`.
Create a [personal access token](https://docs.bitrise.io/en/bitrise-platform/accounts/personal-access-tokens)
under [Account settings](https://app.bitrise.io/me/account) → Security. For shared automation,
Bitrise recommends a [workspace API token](https://docs.bitrise.io/en/bitrise-platform/workspaces/workspace-api-token)
with access limited to the required projects.

| Route | Bitrise reference |
| --- | --- |
| `GET /v0.1/apps` | [List accessible apps](https://api-docs.bitrise.io/#/application/app-list) (probe) |
| `GET /v0.1/builds` | [List builds across projects](https://api-docs.bitrise.io/#/builds/build-list-all) |
| `GET /v0.1/apps/:app/builds/:build` | [Read one build](https://api-docs.bitrise.io/#/builds/build-show) |
| `GET /v0.1/apps/:app/builds/:build/test-results` | [Read a finished build's test suites and cases](https://api-docs.bitrise.io/#/builds/build-test-results) (requires test reports) |

`GET /v0.1/apps?limit=1` needs no project slug and asks for one app instead
of the default 50. The API root allows anonymous requests and `/v0.1/me`
reads a user profile. None of these forwarded reads spends build credits.

The [Swagger specification](https://api-docs.bitrise.io/docs/swagger.json)
defines `v0.AppListResponseModel` as an object with a `data` array (which
may be empty) and a `paging` object. The probe also requires `message`, the
field in `service.StandardErrorRespModel`, to be absent. HTTP 401 already
maps to `invalid_api_key`. Bitrise documents no numeric rate limit for
these routes. Back off on HTTP 429.

The connector excludes build triggers, retries and cancellations to avoid
spending credits or interrupting work. Logs, artifacts, configuration,
signing files and secrets can expose sensitive data. Keys, billing, members,
users and account settings are outside the scope of build inspection.

## Verification

On 2026-12-21, `node scripts/probe.mjs bitrise --key-env BOGUS` classified
HTTP 401 `{"message":"Unauthorized"}` as `invalid_api_key`. With the same
made-up token, curl returned 401 for all four routes. Test results used
`error_msg` instead of `message`. The app-specific branch, workflow and
build lists returned 404 with dummy app slugs, so they are omitted.

The probe has not been run with a real token. The assertions follow the
documented response. No fixture was recorded. `node scripts/check-connectors.mjs bitrise`
and the ajv draft 2020 schema check passed.

## Icons

Both files use the [Simple Icons Bitrise path](https://github.com/simple-icons/simple-icons/blob/develop/icons/bitrise.svg),
in `#683D87` for `icon.svg` and `currentColor` for `mark.svg`.
The [Simple Icons file is CC0 1.0](https://github.com/simple-icons/simple-icons/blob/develop/LICENSE.md).
Bitrise's trademark is used to identify the service; no trademark licence claimed.
