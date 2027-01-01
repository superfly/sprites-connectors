# SupaBird

Submitted by SupaBird (`owner: vendor`): we make SupaBird.

## Docs

- API overview and authentication: https://api.supabird.io/v1/docs (keys are sent as `Authorization: Bearer`)
- OpenAPI file: https://api.supabird.io/v1/openapi.json

Every allowed route is a `GET` in the OpenAPI file. The probe is `GET /v1/me`; a wrong key returns 401 with `{"error": "invalid_api_key"}`.

Everything that writes is left out on purpose: scheduling, publishing, drafts creation, media uploads, replies and settings. Those can post to a real audience.

## Icons

SupaBird's own logo, used by us as its owner. `mark.svg` is the same path in `currentColor`.
