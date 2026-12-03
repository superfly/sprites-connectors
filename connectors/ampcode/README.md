# Amp

Community submission (`owner: community`), not submitted by Amp.

The connector is named `ampcode`, after Amp's domain, rather than `amp`: the
name cannot change later and `amp` is a generic word that also names other
products. Users see the display name "Amp".

## Docs

- API reference: https://ampcode.com/api/external, generated from the
  OpenAPI document https://ampcode.com/api/v2/openapi.json. Announcement:
  https://ampcode.com/news/thread-creation-api (2 December 2026).
- Authentication: the `v2.PersonalAccessToken` security scheme in the OpenAPI
  document. Base URL `https://ampcode.com`, `Authorization: Bearer <token>`.
  A user creates a personal access token in Settings → Access Tokens
  (https://ampcode.com/settings/access-tokens) or a service account token in
  Workspace Settings → Service Accounts
  (https://ampcode.com/workspace/service-accounts); both use this scheme. The
  API's other two schemes are out of scope because they need an OAuth flow:
  Sign in with Amp (authorization code) and M2M client credentials. M2M
  tokens also cannot create threads or post messages. A workspace with a
  required custom domain must send API requests to that domain (OpenAPI
  `info.description`). A connector has one fixed base URL, so those workspaces
  are not supported, and a notice says so.
- Probe: `GET /api/v2/actor` ("Get Actor"). It returns
  `{"actor": {"type", "id", "scopes"}}` for the presented credential, takes no
  scope, reads no workspace data and starts no agent work, so it costs
  nothing. The probe asserts `actor` is an object,
  `actor.type` is `user` (personal access tokens and service account tokens
  act as a user; an M2M token reports `m2m` and cannot use the thread write
  routes), `actor.id` is non-empty text, `actor.scopes` is a list and `error`
  (the documented `v2.ErrorResponse` field) is absent. A missing, empty or
  wrong token is 401, so no `errors` rule is needed. The docs also list 403
  for this route without saying when it happens; it is left unclassified.
- Routes. Each is a path in the OpenAPI document that lists
  `v2.PersonalAccessToken` in its `security`. Only these six operations
  accept a personal access token:

  | Method and path | Doc | Scope |
  | --- | --- | --- |
  | `GET /api/v2/actor` | https://ampcode.com/api/external#actor-get | none |
  | `POST /api/v2/threads` | https://ampcode.com/api/external#threads-create | `amp.api:threads:write` |
  | `GET /api/v2/user/threads` | https://ampcode.com/api/external#user-threads-list | `amp.api:threads.meta:read` |
  | `GET /api/v2/threads/{threadID}/metadata` | https://ampcode.com/api/external#threads-metadata-get | `amp.api:threads.meta:read` |
  | `GET /api/v2/threads/{threadID}/messages` | https://ampcode.com/api/external#threads-messages-list | `amp.api:threads.contents:read` |
  | `POST /api/v2/threads/{threadID}/messages` | https://ampcode.com/api/external#threads-messages-create | `amp.api:threads:write` |

  Thread IDs look like `T-<uuid>` and fit the default `:param` rule.
  `POST /api/v2/threads` returns 201 once the thread is accepted and
  `POST .../messages` returns 202, so neither holds the connection while the
  agent works; the 120-second header deadline is not a concern, and no
  example needs a timeout parameter.
- Writes are forwarded on purpose. Starting a thread and sending a follow-up
  is what this API is for, and the announcement's examples are exactly
  these calls. Both spend the token owner's Amp credits and run the agent
  with the owner's access and credentials, which the docs say is "not
  limited to the token's other scopes". The Billing and Scope notices say so,
  and the setup text tells users to grant `amp.api:threads:write` only when a
  Sprite should start threads. Post Thread Message accepts only the owner's
  own orb threads. `POST /api/v2/threads` also takes `orbSize`,
  `orbProvider` and `agentMode`, which change what a thread costs; the
  gateway cannot restrict body fields, so the Billing notice names them.
  Its `spaceID` field, which puts the thread in a Space and gives it that
  Space's sharing, is accepted as is.
- Errors: documented as `{"error": "..."}` (`v2.ErrorResponse`). A rejected
  token answers 401 `{"status": 401, "message": "Unauthorized"}` instead,
  before routing. Statuses used: 400, 401, 402 (owner out of credits),
  403 (missing scope or a workspace policy), 404 (project or thread not
  found or not reachable by the token), 409 (archived thread, on Post
  Thread Message), 429, 500.
- Rate limits: the docs give 429 after 100 created threads or 100 posted
  messages per token owner per minute. Both 429s carry `Retry-After`
  (seconds until the one-minute window resets), which is forwarded. No
  other rate-limit or request-id response headers are documented.
- Left out on purpose:
  - Operations that do not accept a personal access token (M2M or
    Sign in with Amp only): `GET /api/v2/workspace/threads` and its
    deprecated alias `GET /api/v2/threads`, the thread events stream,
    `GET /api/v2/threads/{threadID}/usage`, workspace projects and
    repository content and search, and inference
    (`/api/v2/inference/*`).
  - Destructive or administrative operations, which also do not accept a
    personal access token: `DELETE /api/v2/threads/{threadID}` (M2M only),
    the experimental thread update and read/unread routes (Sign in with Amp
    only), and workspace members, groups, entitlements, model provider
    (BYOK) keys and analytics (M2M, and Sign in with Amp for members).
  - Git over HTTPS with the same token (Basic auth, a different scheme) and
    the official MCP server.

## Verification

On 2026-12-02 `node scripts/probe.mjs ampcode --key-env BOGUS` with a made-up
key returned HTTP 401 `{"status": 401, "message": "Unauthorized"}` and was
classified `invalid_api_key`. With the same made-up key, curl got 401 from
every allowed route (`GET /api/v2/actor`, `POST /api/v2/threads`,
`GET /api/v2/user/threads`, and `GET .../metadata` and `GET` and
`POST .../messages` for a made-up thread ID). Amp also answers 401 to a
made-up key on a path that does not exist (`/api/v2/nonexistent`), because it
checks the token before routing. So these responses do not prove that the
paths exist. The routes come from the OpenAPI document instead.

**The probe has not been run with a real token**; the assertions follow the
documented `v2.ActorResponse` schema. `node scripts/check-connectors.mjs
ampcode` and the ajv schema check pass.

## Icons

Both icons are the "amp" wordmark from Amp's press kit
(https://ampcode.com/press-kit, "Light Logo",
https://ampcode.com/logo-light.svg). The single path is kept unchanged and the
`viewBox` is cropped from `0 0 281 144` to `0 20 281 124` to remove the
blank top margin. `icon.svg` keeps the original ink `#000000`; `mark.svg` is
the same path in `currentColor`. The logo is Amp's trademark, used here to
identify the service; no licence is claimed.
