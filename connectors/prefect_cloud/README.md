# Prefect Cloud

Community submission (`owner: community`), not submitted by Prefect.

## Docs

- [REST authentication](https://docs.prefect.io/v3/api-ref/rest-api/index):
  `Authorization: Bearer <key>` at `https://api.prefect.cloud`. Create a
  [user API key](https://docs.prefect.io/v3/how-to-guides/cloud/manage-users/api-keys)
  under your name in the account and workspace menu → API Keys → Create API Key.
  Service accounts have no associated user, so don't rely on a profile check
  for their keys. Self-hosted Prefect servers use other origins.
- Probe: `GET /api/me/` reads one profile without needing workspace IDs or
  permissions. The [MeReadResponse schema](https://api.prefect.cloud/api/openapi.json#/components/schemas/MeReadResponse)
  requires `handle` and `email` but not `id`. Check both strings are non-empty
  and both `exception_message` and `detail` are absent. The Sprite can also
  call this route and see the user's email. The workspace list returns an
  array, which cannot serve as the probe.

### Routes

Links point into the [Cloud OpenAPI document](https://api.prefect.cloud/api/openapi.json).
Search for the operation names in [Prefect's API explorer](https://app.prefect.cloud/api/docs).
`W` stands for `/api/accounts/:account_id/workspaces/:workspace_id`. The
workspace list supplies both UUIDs. All six workspace reads require `see_flows`.

| Route | Docs |
| --- | --- |
| `GET /api/me/` | [Read My Profile](https://api.prefect.cloud/api/openapi.json#/paths/~1api~1me~1/get) |
| `GET /api/me/workspaces` | [Read My Workspaces](https://api.prefect.cloud/api/openapi.json#/paths/~1api~1me~1workspaces/get) |
| `POST W/flows/filter` | [Read Flows](https://api.prefect.cloud/api/openapi.json#/paths/~1api~1accounts~1%7Baccount_id%7D~1workspaces~1%7Bworkspace_id%7D~1flows~1filter/post) |
| `GET W/flows/:id` | [Read Flow](https://api.prefect.cloud/api/openapi.json#/paths/~1api~1accounts~1%7Baccount_id%7D~1workspaces~1%7Bworkspace_id%7D~1flows~1%7Bid%7D/get) |
| `POST W/flow_runs/filter` | [Read Flow Runs](https://api.prefect.cloud/api/openapi.json#/paths/~1api~1accounts~1%7Baccount_id%7D~1workspaces~1%7Bworkspace_id%7D~1flow_runs~1filter/post) |
| `GET W/flow_runs/:id` | [Read Flow Run](https://api.prefect.cloud/api/openapi.json#/paths/~1api~1accounts~1%7Baccount_id%7D~1workspaces~1%7Bworkspace_id%7D~1flow_runs~1%7Bid%7D/get) |
| `POST W/task_runs/filter` | [Read Task Runs](https://api.prefect.cloud/api/openapi.json#/paths/~1api~1accounts~1%7Baccount_id%7D~1workspaces~1%7Bworkspace_id%7D~1task_runs~1filter/post) |
| `GET W/task_runs/:id` | [Read Task Run](https://api.prefect.cloud/api/openapi.json#/paths/~1api~1accounts~1%7Baccount_id%7D~1workspaces~1%7Bworkspace_id%7D~1task_runs~1%7Bid%7D/get) |

The POSTs only filter records. Flow run responses include `parameters`,
`job_variables` (per-run overrides of the work pool's job template, which
[can set environment variables](https://docs.prefect.io/v3/how-to-guides/deployments/customize-job-variables))
and `state.message` and `state.data`; the Scope notice says so. No run
creation, retries, cancellation, state changes or deletion: these can start
work or disrupt workflows. Logs, blocks, variables and
deployments are outside this scope and can expose application data or
configuration. No API keys, sessions, users, memberships, billing, account or
workspace administration.

- [Pricing](https://www.prefect.io/pricing) lists no per-call fee for the
  probe or reads. [Rate limits](https://docs.prefect.io/v3/concepts/rate-limits)
  vary by plan (625 a minute on Hobby). Each orchestration read counts once
  against the account's API Requests bucket, which also counts the account's
  workers and run state transitions, so the Billing notice warns that heavy
  polling can slow them. Prefect returns 429 with `Retry-After`, which is
  forwarded.
- HTTP errors use `detail`. The OpenAPI 422 responses also allow
  `exception_message`, sometimes with `exception_detail` and `request_body`.
  A bad key returns 401, so the default classification needs no extra rule.

## Verification

On 2026-12-14, `node scripts/probe.mjs prefect_cloud --key-env BOGUS` with a
made-up key returned HTTP 401 and `invalid_api_key`. Curl with the same key
returned 401 on all eight routes. The profile response included `detail`
with either `Invalid authentication credentials` or `Unauthorized`; without
a key it returned 401 `Not authenticated`. Both `node scripts/check-connectors.mjs prefect_cloud`
and the ajv draft 2020 schema check passed.

No real key was available. The probe has not run with a real key; the
assertions follow the documented response and there is no fixture.

## Icons

`icon.svg` is the [Prefect Cloud favicon](https://app.prefect.cloud/images/logos/logo-mark__dark.svg).
`mark.svg` drops the background rectangle and uses `currentColor` for the
same path. Prefect trademark, used to identify the service; no licence claimed.
