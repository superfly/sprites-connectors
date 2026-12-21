# CockroachDB Cloud connector

## Docs

In [Access Management](https://cockroachlabs.cloud/access), select a service
account and [create an API key](https://www.cockroachlabs.com/docs/cockroachcloud/managing-access#create-api-keys).
Sprites sends the entire Secret key as [a bearer token](https://www.cockroachlabs.com/docs/cockroachcloud/cloud-api#call-the-api).

- [`GET /api/v1/clusters/available-regions`](https://www.cockroachlabs.com/docs/api/cloud/v1/clusters/list-the-regions-available-for-new-clusters-and-nodes) is the probe with `pagination.limit=1`. Any organization member can use it. It checks authentication without reading cluster data or requiring a cluster ID.
- [`GET /api/v1/clusters`](https://www.cockroachlabs.com/docs/api/cloud/v1/clusters/list-clusters-in-the-organization) lists visible clusters. `show_inactive=true` includes inactive clusters only with organization-scoped cluster read permissions.
- [`GET /api/v1/clusters/:cluster_id`](https://www.cockroachlabs.com/docs/api/cloud/v1/clusters/get-extended-information-about-a-cluster) reads cluster configuration and status.
- [`GET /api/v1/clusters/:cluster_id/nodes`](https://www.cockroachlabs.com/docs/api/cloud/v1/clusters/list-nodes-for-a-cluster) lists nodes in an Advanced cluster. Cluster Monitor does not grant this permission. See the endpoint's role list and the [role descriptions](https://www.cockroachlabs.com/docs/cockroachcloud/authorization) before granting broader access.

The [OpenAPI spec](https://docs.cockroachlabs.com/openapi/cloud/latest.json) defines
`ListAvailableRegionsResponse` with a required `regions` array. The probe checks
each region's name and requires the `Status` error fields `code`, `details` and
`message` to be absent. HTTP 401 means authentication failed. HTTP 403 means
insufficient permission, so the probe does not reclassify it as a bad key.

The [Cloud API](https://www.cockroachlabs.com/docs/cockroachcloud/cloud-api)
limits each user to 10 requests per second. Sprites forwards `Retry-After`.
Cockroach Labs' [Cloud costs guide](https://www.cockroachlabs.com/docs/cockroachcloud/costs)
lists no per-request charge for these metadata reads. Existing cluster charges
still apply.
The connector excludes organization, member, user, service account, key and
billing management. Inventory needs no SQL access, backups, network changes
or writes such as provisioning, scaling or deleting clusters.

## Verification

On 2026-12-21, `node scripts/check-connectors.mjs cockroachdb_cloud` and
AJV's Draft 2020 validation passed. Against `cockroachlabs.cloud`:

- `scripts/probe.mjs` classified a made-up key as `invalid_api_key` (HTTP 401).
  The probe also returned 401 without an Authorization header.
- `curl` with the same made-up key returned 401 on all four routes, with
  `code: 16` and a `message` that did not echo the key.
- **Not run with a real key.** The success assertions follow the documented
  response. No fixture was recorded.

## Icons

Both files use the [Cockroach Labs mark from Simple Icons](https://github.com/simple-icons/simple-icons/blob/develop/icons/cockroachlabs.svg).
`icon.svg` uses `#6933FF` and `mark.svg` uses `currentColor`.
The [icon metadata](https://github.com/simple-icons/simple-icons/blob/develop/data/simple-icons.json)
does not specify an artwork licence. The [Simple Icons disclaimer](https://github.com/simple-icons/simple-icons/blob/develop/DISCLAIMER.md)
says the collection's CC0 licence does not necessarily cover individual marks.
Confirm permission to redistribute the Cockroach Labs mark before release.
