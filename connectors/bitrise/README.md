# Bitrise connector

## Docs

- [Authentication](https://docs.bitrise.io/en/bitrise-ci/api/authenticating-with-the-bitrise-api):
  send `Authorization: <token>` without a prefix to `https://api.bitrise.io`.
  Use a [personal access token](https://docs.bitrise.io/en/bitrise-platform/accounts/personal-access-tokens)
  or a [workspace API token](https://docs.bitrise.io/en/bitrise-platform/workspaces/workspace-api-token)
  limited to the projects you need.
- [`GET /v0.1/apps`](https://docs.bitrise.io/en/bitrise-api/api-reference/app-list):
  the probe uses `?limit=1` to check the token without knowing a project slug.
- [`GET /v0.1/builds`](https://docs.bitrise.io/en/bitrise-api/api-reference/build-list-all)
- [`GET /v0.1/apps/:app/builds/:build`](https://docs.bitrise.io/en/bitrise-api/api-reference/build-show)
- [`GET /v0.1/apps/:app/builds/:build/test-results`](https://docs.bitrise.io/en/bitrise-api/api-reference/build-test-results):
  requires an eligible workspace plan and a finished build that
  [uploaded test reports](https://docs.bitrise.io/en/bitrise-ci/testing/test-reports/deploying-test-results).

The probe and examples use no build minutes or credits. Build lists and
details can include original build parameters, and test reports can include
failure messages. Build mutations, logs, artifacts, configuration, signing
files, secrets, keys, billing, members, users and account settings are excluded.

For app and build lists, reuse the same gateway route with `next` set to the
response's `paging.next` value. Stop when it is empty or absent. See
[Bitrise pagination](https://docs.bitrise.io/en/bitrise-ci/api/pagination-of-api-calls).

## Verification

Tested directly against `api.bitrise.io` on 2026-12-21.

- A made-up token returned HTTP 401 and the probe classified it as
  `invalid_api_key`. All four routes returned 401 with that token.
- The probe has not been run with a valid token. The
  [Swagger specification](https://api-docs.bitrise.io/docs/swagger.json)
  documents a `data` array and a `paging` object on success and a `message`
  field on errors. The probe accepts an empty `data` array.
- The connector and draft 2020 schema checks passed. No fixture was recorded.

## Icons

Both files use the [Simple Icons Bitrise path](https://github.com/simple-icons/simple-icons/blob/develop/icons/bitrise.svg),
which credits the [Bitrise press kit](https://bitrise.io/press/kit).
`icon.svg` uses the Simple Icons color `#683D87` and `mark.svg` uses `currentColor`.
Simple Icons publishes its collection under [CC0 1.0](https://github.com/simple-icons/simple-icons/blob/develop/LICENSE.md)
and [lists no separate licence](https://github.com/simple-icons/simple-icons/blob/develop/data/simple-icons.json)
for the Bitrise mark. Bitrise's press-kit usage rules still apply.
