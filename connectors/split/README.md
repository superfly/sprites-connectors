# Split.io (Harness FME)

## Docs

The [legacy Split Admin API](https://developer.harness.io/api-reference/more-products-apis/fme-admin-api)
accepts `Authorization: Bearer <token>` at `https://api.split.io`. Use a Split
Admin API key or [generate a Harness service account token](https://developer.harness.io/feature-management-experimentation/troubleshooting-and-resources/split-to-harness-migration/administering-migrated-account#create-an-admin-api-key)
with project listing and the minimum FME read permissions needed. SDK keys serve a different API.

| Route | Docs |
| --- | --- |
| `GET /internal/api/v2/workspaces` | [Get projects (probe)](https://developer.harness.io/api-reference/more-products-apis/fme-admin-api/projects-was-workspaces#get-projects-workspaces) |
| `GET /internal/api/v2/environments/ws/:project` | [Get environments](https://developer.harness.io/api-reference/more-products-apis/fme-admin-api/environments#get-environments) |
| `GET /internal/api/v2/splits/ws/:project/` | [List feature flags](https://developer.harness.io/api-reference/more-products-apis/fme-admin-api/feature-flags#list-feature-flags) |
| `GET /internal/api/v2/splits/ws/:project/:flag` | [Get feature flag](https://developer.harness.io/api-reference/more-products-apis/fme-admin-api/feature-flags#get-feature-flag) |
| `GET /internal/api/v2/splits/ws/:project/environments/:env` | [List definitions in an environment](https://developer.harness.io/api-reference/more-products-apis/fme-admin-api/feature-flags#list-feature-flag-definitions-in-environment) |
| `GET /internal/api/v2/splits/ws/:project/:flag/environments/:env` | [Get a definition](https://developer.harness.io/api-reference/more-products-apis/fme-admin-api/feature-flags#get-feature-flag-definition-in-environment) |

Use the workspace ID for `:project`, the flag name for `:flag` and the environment ID for `:env`.
Definitions can include individual targeting identifiers. The connector omits segment membership,
keys, billing, members, users and account administration because flag inspection needs none of them.
It blocks all writes, including rollout changes, kills and deletes. Event ingestion uses another host and an SDK key.

Each read, including the probe, uses one request. Harness documents no per-read credit cost in its
[usage guide](https://developer.harness.io/feature-management-experimentation/management-and-administration/account-usage).
The gateway forwards the four organization and IP remaining/reset headers for
[Admin API rate limits](https://developer.harness.io/feature-management-experimentation/use-fme/release-agent/mcp-tools#rate-limiting).
Wait for both limits to reset after HTTP 429.

## Verification

`GET /internal/api/v2/workspaces?limit=1` requests the smallest project page without needing
a project ID or reading targeting data. A 200 must have an `objects` array (possibly empty),
an integer `totalCount` and no `message`. The documented 401 and 403 bodies contain `code`,
`message` and `transactionId`. Only 401 uses the default `invalid_api_key` classification;
403 can indicate insufficient permissions.

On 2026-12-28, `scripts/probe.mjs` classified a made-up key as `invalid_api_key` (HTTP 401).
All six routes returned 401 to curl with the same key. The 401 message exposed the token suffix,
so `gateway_error_messages` is `false` even though the credential travels in a header.
The connector checker and AJV Draft 2020 validation passed.

**Not run with a real key.** No credential was available. The assertions follow the documented
200 response, and there is no live success fixture.

## Icons

Both files use the square symbol from the [Harness website logo](https://cdn.prod.website-files.com/69e786e187c925d08ee02b90/69e786e187c925d08ee046ca_harness%20logo.svg),
without the wordmark. `icon.svg` retains `#00ABE4`; `mark.svg` uses `currentColor`.
Harness trademark, used to identify the service; no licence claimed.
