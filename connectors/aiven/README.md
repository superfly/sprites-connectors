# Aiven connector

## Docs

- [Create a personal token](https://aiven.io/docs/platform/howto/create_authentication_token) in the [Aiven Console](https://console.aiven.io/profile/auth). The gateway sends [Authorization: aivenv1 &lt;token&gt;](https://api.aiven.io/doc/#section/Authentication/tokenAuth) to `https://api.aiven.io`.
- [`GET /v1/organizations`](https://api.aiven.io/doc/#tag/Organizations/operation/UserOrganizationsList) checks the token without needing a project or reading a user profile. An empty list is valid.
- [`GET /v1/organization/:organization_id/projects`](https://api.aiven.io/doc/#tag/Organizations/operation/OrganizationProjectsList) lists projects, including technical contacts and billing group IDs when present.
- [`GET /v1/project/:project/alerts`](https://api.aiven.io/doc/#tag/Project/operation/ProjectAlertsList) lists active project alerts.
- [`GET /v1/project/:project/service/:service_name/alerts`](https://api.aiven.io/doc/#tag/Service/operation/ServiceAlertsList) lists active service alerts.
- [`GET /v1/project/:project/service/:service_name/backups`](https://api.aiven.io/doc/#tag/Service/operation/ServiceBackupsGet) reads backup metadata, not backup contents.

[Aiven errors](https://api.aiven.io/doc/#section/Errors) can include an `errors` array with `status`, `message` and an optional `error_code` per entry. HTTP 401 already maps to `invalid_api_key`. The [API reference](https://api.aiven.io/doc/) gives no numeric rate limit for these reads. Back off on 429. [Service pricing](https://aiven.io/docs/platform/concepts/service-pricing) lists no per-call charge for these reads, including the probe.

A passing probe checks the token, not its access to a particular project or service. Aiven enforces resource permissions and [organization authentication policies](https://aiven.io/docs/platform/howto/set-authentication-policies#personal-tokens) on reads.

The [service list](https://api.aiven.io/doc/#tag/Service/operation/ServiceList) and [service details](https://api.aiven.io/doc/#tag/Service/operation/ServiceGet) can expose credentials, so supply the service name yourself. The organization projects route replaces the [deprecated project list](https://api.aiven.io/doc/#tag/Project/operation/ProjectList). Monitoring needs no keys, billing, members, users, account settings or writes, including provisioning and restores.

## Verification

Tested directly against `api.aiven.io` on 2026-12-21.

- With a made-up token, `scripts/probe.mjs` reported HTTP 401 (`invalid_api_key`).
- Direct requests to all five routes returned 401 with `Invalid token`. Missing and empty tokens also returned 401 on the probe.
- `node scripts/check-connectors.mjs aiven` and AJV 5 draft 2020 validation passed.

**Not run with a real token.** No fixture was recorded. The assertions follow `UserOrganizationsListResponse` in the [OpenAPI specification](https://api.aiven.io/doc/openapi.json): require an `organizations` array and reject a non-null `errors` field.

## Icons

Both files use the [Aiven docs crab logo](https://aiven.io/docs/images/crabby_RGB_blk.svg). `icon.svg` retains `#05080f` and `mark.svg` uses `currentColor`. Aiven trademark, used to identify the service; no licence claimed.
