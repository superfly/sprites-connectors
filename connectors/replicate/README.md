# Replicate

Community submission (`owner: community`), not submitted by Replicate.

## Docs

- Authentication: https://replicate.com/docs/topics/security/api-tokens and
  https://replicate.com/docs/reference/http#authentication. Base URL
  `https://api.replicate.com` (the OpenAPI schema at
  https://api.replicate.com/openapi.json lists `https://api.replicate.com/v1`
  as its server). Tokens are 40-character strings starting with `r8_`, created
  at https://replicate.com/account/api-tokens, and sent as
  `Authorization: Bearer <token>`. Replicate API tokens carry full account
  access with no per-endpoint scopes, so the connector's `allowed_paths` list
  is what limits a Sprite's reach.
- Probe: `GET /v1/account`,
  https://replicate.com/docs/reference/http#account.get. Returns a JSON object
  with required fields `type` (`"user"` or `"organization"`) and `username`
  (plus optional `name`, `github_url`, `avatar_url`). It is unbilled,
  read-only and needs no model or prediction id. Asserts `type` is `"user"` or
  `"organization"`, `username` is non-empty text and `detail` (Replicate's
  error field) is absent. `GET /v1/hardware` is not usable as a probe because
  it returns a top-level JSON array.
- Forwarded request headers: `prefer` (`Prefer: wait` or `Prefer: wait=1`..`60`
  for sync-mode predictions, max 60 seconds, below the gateway's 120-second
  response-header wait;
  https://replicate.com/docs/topics/predictions/create-a-prediction#sync-mode)
  and `cancel-after` (`Cancel-After: 5m`, minimum `5s`, maximum `24h`, to
  auto-cancel long runs;
  https://replicate.com/docs/topics/predictions/create-a-prediction#prediction-deadlines).
- Forwarded response headers: `retry-after`. Replicate's OpenAPI schema does
  not define custom rate-limit or request-id response headers; pagination uses
  `next` and `previous` URLs in the JSON body.
- Path parameters: model names regularly contain dots
  (`meta/meta-llama-3.1-405b-instruct`, `black-forest-labs/flux-1.1-pro`), so
  `path_param` is `\A[A-Za-z0-9._-]+\z`. The gateway's `safePath` check
  already rejects bare `.` and `..` segments and percent-encoded dots or
  slashes.

### Routes

Every route is from Replicate's HTTP API reference
(https://replicate.com/docs/reference/http) and OpenAPI schema
(https://api.replicate.com/openapi.json):

| Route | Docs |
| --- | --- |
| `GET /v1/account` | [account.get](https://replicate.com/docs/reference/http#account.get) |
| `GET /v1/predictions` | [predictions.list](https://replicate.com/docs/reference/http#predictions.list) |
| `POST /v1/predictions` | [predictions.create](https://replicate.com/docs/reference/http#predictions.create) |
| `GET /v1/predictions/:prediction_id` | [predictions.get](https://replicate.com/docs/reference/http#predictions.get) |
| `POST /v1/predictions/:prediction_id/cancel` | [predictions.cancel](https://replicate.com/docs/reference/http#predictions.cancel) |
| `GET /v1/models` | [models.list](https://replicate.com/docs/reference/http#models.list) |
| `GET /v1/models/:model_owner/:model_name` | [models.get](https://replicate.com/docs/reference/http#models.get) |
| `POST /v1/models/:model_owner/:model_name/predictions` | [models.predictions.create](https://replicate.com/docs/reference/http#models.predictions.create) |
| `GET /v1/models/:model_owner/:model_name/versions` | [models.versions.list](https://replicate.com/docs/reference/http#models.versions.list) |
| `GET /v1/models/:model_owner/:model_name/versions/:version_id` | [models.versions.get](https://replicate.com/docs/reference/http#models.versions.get) |
| `GET /v1/models/:model_owner/:model_name/examples` | [models.examples.list](https://replicate.com/docs/reference/http#models.examples.list) |
| `GET /v1/models/:model_owner/:model_name/readme` | [models.readme.get](https://replicate.com/docs/reference/http#models.readme.get) |
| `GET /v1/search` | [search](https://replicate.com/docs/reference/http#search) |
| `GET /v1/collections` | [collections.list](https://replicate.com/docs/reference/http#collections.list) |
| `GET /v1/collections/:collection_slug` | [collections.get](https://replicate.com/docs/reference/http#collections.get) |
| `GET /v1/hardware` | [hardware.list](https://replicate.com/docs/reference/http#hardware.list) |
| `GET /v1/deployments` | [deployments.list](https://replicate.com/docs/reference/http#deployments.list) |
| `GET /v1/deployments/:deployment_owner/:deployment_name` | [deployments.get](https://replicate.com/docs/reference/http#deployments.get) |
| `POST /v1/deployments/:deployment_owner/:deployment_name/predictions` | [deployments.predictions.create](https://replicate.com/docs/reference/http#deployments.predictions.create) |

- Billing: https://replicate.com/docs/topics/billing. Public models charge for
  active compute time or per-unit pricing; private models (other than
  fast-booting fine-tunes) and deployments also charge for instance setup and
  idle time. Canceling a time-billed run charges for time used up to
  cancellation, and canceling an official model run may still incur charges;
  on private models and deployments, failed and canceled runs are billed for
  instance time as normal, and a failed run of a model that calls other models
  bills for the run duration plus any downstream models called.
- Rate limits: https://replicate.com/docs/topics/predictions/rate-limits.
  600 requests/min for creating predictions, 3,000 requests/min for all other
  endpoints, with short bursts allowed. Stricter limits apply when credit is
  running low, and granted credit without a payment method is limited to
  1 request/second (6/min). A 429 answers with
  `{"detail": "Request was throttled. ..."}`.
- Errors: RFC 7807 `application/problem+json` or JSON objects carrying a
  `detail` string (plus `title` and `status`, and `invalid_fields` on 422).
  Common statuses are 400, 401, 402 (billing/credit required), 404, 422
  (validation or invalid version) and 429. Missing or invalid tokens return
  401, so no `probe.errors` rules are needed. Model runtime errors return
  `status: "failed"` on the prediction object with an `E####` error code
  (https://replicate.com/docs/reference/error-codes).
- Output files and streaming caveat: output files live on
  `replicate.delivery` (and subdomains) and expire after 1 hour for API
  predictions (https://replicate.com/docs/topics/predictions/output-files,
  https://replicate.com/docs/topics/predictions/data-retention). The
  `predictions.get` reference notes that file URLs may require the
  `Authorization` header, while the output-files guide shows using
  `replicate.delivery` URLs directly in `<img src>`. Either way,
  `replicate.delivery` and `stream.replicate.com` (`urls.stream` for SSE) are
  separate hosts not covered by this connector (`https://api.replicate.com`
  only), so any URL requiring `Authorization` cannot be fetched through the
  gateway.
- Left out on purpose:
  - Model creation, updates and deletion (`POST /v1/models`,
    `PATCH /v1/models/:owner/:name`, `DELETE /v1/models/:owner/:name`,
    `DELETE /v1/models/:owner/:name/versions/:version_id`): destructive or
    account-catalog administration; deleting a version also deletes all
    associated predictions and output files.
  - Deployment creation, updates and deletion (`POST /v1/deployments`,
    `PATCH /v1/deployments/:owner/:name`, `DELETE /v1/deployments/:owner/:name`):
    provisions or scales dedicated GPU instances, or destroys deployments.
    Instances bill for setup and idle time while online; deployments can scale
    to zero.
  - Fine-tuning trainings (`GET /v1/trainings`, `GET /v1/trainings/:id`,
    `POST /v1/trainings/:id/cancel`,
    `POST /v1/models/:owner/:name/versions/:id/trainings`): long-running GPU
    training jobs that push new versions to a destination model.
  - Files API (`GET`/`POST /v1/files`, `GET`/`DELETE /v1/files/:file_id`,
    `GET /v1/files/:file_id/download`): gated behind
    `x-feature-flag: show-files-api-docs` in Replicate's OpenAPI schema and
    omitted from the public HTTP API reference page; `DELETE` is destructive
    and download uses signed query URLs.
  - `GET /v1/webhooks/default/secret`: returns the account's webhook HMAC
    signing secret.
  - `QUERY /v1/models` (`models.search`): uses the non-standard HTTP `QUERY`
    method, which the connector schema does not allow (`GET /v1/search`
    replaces it over standard `GET`).

## Verification

On 2026-12-10:

- `BOGUS=not-a-real-key node scripts/probe.mjs replicate --key-env BOGUS`
  returned HTTP 401
  `{"title":"Unauthenticated","detail":"You did not pass a valid authentication token","status":401}`
  and was classified `invalid_api_key`. With no `Authorization` header,
  `GET /v1/account` returned HTTP 401
  `{"title":"Unauthenticated","detail":"You did not pass an authentication token","status":401}`.
- Sending a made-up `r8_...` bearer token to every allowed route returned HTTP
  401 (never 404). `POST /v1/models/black-forest-labs/flux-schnell/predictions`
  returned a distinct 401 body
  (`{"status":401,"detail":"Invalid or expired API token.","title":"Authentication required"}`
  with an `r8_...` token, and HTTP 500 `{"status":500,"detail":"Internal server error"}`
  with a non-`r8_` string like `not-a-real-key`), confirming it hits a separate
  prediction handler, while the other routes returned
  `{"title":"Unauthenticated",...}`. Note that Replicate authenticates
  `/v1/...` before routing on most endpoints, so a control request to
  `GET /v1/does-not-exist` also returned HTTP 401; route paths were verified
  against Replicate's official OpenAPI schema
  (https://api.replicate.com/openapi.json) and HTTP API reference
  (https://replicate.com/docs/reference/http).
- **The probe has not been run with a real Replicate API token**, and no
  fixture is recorded, because no Replicate token was available in this
  environment. The `expect` assertions follow the required fields in
  Replicate's OpenAPI schema for `GET /v1/account`.
- `node scripts/check-connectors.mjs replicate` and
  `npx --yes ajv-cli@5 validate --spec=draft2020 --strict=false -s v1/schema.json -d connectors/replicate/connector.json`
  both pass.

## Icons

Both icons use the Replicate mark from Simple Icons
(https://github.com/simple-icons/simple-icons/blob/develop/icons/replicate.svg,
CC0 1.0 for the file, brand hex `#000000` per Simple Icons'
`data/simple-icons.json`, citing https://replicate.com). `icon.svg` drops
`role="img"` and `<title>` and fills the path with `#000000`; `mark.svg` is
the same path with `fill="currentColor"`. Replicate is a trademark of
Replicate, Inc., used here to identify the service; no trademark licence is
claimed.
