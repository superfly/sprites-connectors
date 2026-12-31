# Split.io (Harness FME)

## Docs

- [Legacy Split Admin API and authentication](https://developer.harness.io/api-reference/more-products-apis/fme-admin-api): send a Split Admin API key or a [Harness service account token](https://developer.harness.io/feature-management-experimentation/troubleshooting-and-resources/split-to-harness-migration/administering-migrated-account#create-an-admin-api-key) as a bearer token to `https://api.split.io`. The token needs project listing and the FME read permissions for the requested resources. SDK keys serve a different API.
- [`GET /internal/api/v2/workspaces`](https://docs.split.io/reference/get-workspaces): the probe requests one project with `limit=1`, without needing a workspace ID or reading targeting rules. This checks project listing only.
- [`GET /internal/api/v2/environments/ws/:project`](https://docs.split.io/reference/get-environments)
- [`GET /internal/api/v2/splits/ws/:project/`](https://docs.split.io/reference/list-feature-flags)
- [`GET /internal/api/v2/splits/ws/:project/:flag`](https://docs.split.io/reference/get-feature-flag)
- [`GET /internal/api/v2/splits/ws/:project/:flag/environments/:env`](https://docs.split.io/reference/get-feature-flag-definition-in-environment)

Use the workspace `id` for `:project`, [not the Harness `projectIdentifier`](https://developer.harness.io/feature-management-experimentation/troubleshooting-and-resources/split-to-harness-migration/api-for-split-admins#are-the-harness-project-identifier-and-split-project-id-wsid-equivalent-can-i-use-either-in-the-spli). Use the case-sensitive flag name for `:flag` and the environment ID for `:env`.

Flag definitions can include individual targeting identifiers. The connector reads definitions one flag at a time. The bulk route would also reserve `environments` as a path segment and block reads for a flag with that name. The connector forwards no writes or routes for segment membership, keys, billing, members, users, or account administration.

Each read, including the probe, counts toward the API rate limits. Harness lists no per-read credit charge in its [usage guide](https://developer.harness.io/feature-management-experimentation/management-and-administration/account-usage). After HTTP 429, wait for the longer of the two reset times in the forwarded [rate-limit headers](https://docs.split.io/reference/rate-limiting).

## Verification

Tested directly against `api.split.io`.

- The project probe returned HTTP 401 (`invalid_api_key`) with a made-up key. The upstream message included part of the credential, so this connector sets `gateway_error_messages` to `false`. A 403 can indicate insufficient permissions and does not classify the key as invalid.
- The success assertions follow the documented 200 response: an `objects` array, an integer `totalCount`, and no error `message`. A maintainer still needs to run the probe and a flag read with a real, least-privilege token.

## Icons

Both files use the square symbol from the [Harness website logo](https://cdn.prod.website-files.com/69e786e187c925d08ee02b90/69e786e187c925d08ee046ca_harness%20logo.svg), without the wordmark. `icon.svg` retains `#00ABE4`; `mark.svg` uses `currentColor`.

No logo licence is on record. [Harness's trademark guidelines](https://www.harness.io/legal/trademark) direct third-party compatibility uses of its logos to licensing. Obtain permission that covers both variants before merging. The Harness design mark is a trademark of Harness Inc. SPLIT® is a trademark of Split Software Inc., a Harness company.
