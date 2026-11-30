# Nightmail

Community submission (`owner: community`), not submitted by Nightmail.

## Docs

- API overview and quickstart: https://nightmail.dev/docs.md (OpenAPI 3.1 at
  https://nightmail.dev/openapi.json). Base URL `https://nightmail.dev`, API
  under `/v1`. Authentication is `Authorization: Bearer <key>`: the OpenAPI
  `bearerAuth` scheme is "A Nightmail API key. Credentials never belong in
  URLs." The other schemes are dashboard session cookies, which a connector
  does not use. Keys and where to make them: Quickstart step 2 in
  https://nightmail.dev/docs.md and https://nightmail.dev/docs/tags/api-keys.md
  (API keys → Create key, https://nightmail.dev/api-keys). A key is a
  workspace key with permissions (read, send, manage) optionally limited to
  sender domains, or a key limited to receiving addresses or one agent inbox
  (`nm_mbx_...`), per
  https://nightmail.dev/docs/operations/createApiKey.md. Agents can also get
  a key through a setup token or device flow
  ("Give a coding agent its own key" in https://nightmail.dev/docs.md); the
  result is an ordinary API key with read, send and manage on every domain.
  It works here, but the flow itself is not forwarded.
- Self-hosted Nightmail runs on its own origin, which the format rules out.
  MCP sign-in uses OAuth and is out of scope.
- Probe: `GET /v1/me`, "Get current identity",
  https://nightmail.dev/docs/operations/getCurrentIdentity.md. Permission:
  "Needs any API key, person or agent token of the workspace", so it works
  for domain-limited and inbox keys alike. It reads only the credential's
  identity, sends nothing and is not billed. The documented 200 has required
  `id`, `workspaceId` (strings) and `permissions` (string array); the probe
  asserts those and that `error` is absent. `GET /v1/usage` was not used:
  it needs Sent mail: read on the whole workspace, so a domain-limited or
  send-only key gets 403 there
  (https://nightmail.dev/docs/operations/getUsage.md).
- Errors are `{"error": {"code", "message", "requestId", "retryable", ...}}`
  for every non-2xx status. A missing key is 401 `AUTH_REQUIRED`, a wrong or
  revoked key 401 `AUTH_INVALID` (and `KEY_REVOKED` is documented for agent
  keys). A 403 is a permission refusal with `error.required`, not a bad key,
  so the probe has no `errors` rules.
- Rate limits: the docs mention a per-key per-minute request budget (each
  waited second of `wait` counts as one request) and 429 with `Retry-After`,
  but publish no number for it. `Retry-After` and `X-Request-Id` are
  forwarded. Sending also has daily limits (429 `SEND_LIMIT_REACHED`).
- Pricing: https://nightmail.dev/pricing.md, $0.20 per 1,000 emails sent or
  received after 5,000 sent and 20,000 received free each month, paid from
  prepaid credit. Sent mail is counted per recipient, and SES mailbox
  simulator sends "count like any other send" (the `perThousand` and
  `freeSentEmails` fields in openapi.json), so the Billing notice and the
  example titles say that sending, starting a conversation and replying are
  billed per recipient. Received mail is billed as it arrives, whether or not
  a Sprite reads it.

### Routes

| Route | Docs |
| --- | --- |
| `GET /v1/me` | [getCurrentIdentity](https://nightmail.dev/docs/operations/getCurrentIdentity.md) |
| `POST /v1/emails/send` | [sendEmail](https://nightmail.dev/docs/operations/sendEmail.md) |
| `GET /v1/emails` | [listEmails](https://nightmail.dev/docs/operations/listEmails.md) |
| `GET /v1/emails/:id` | [getEmail](https://nightmail.dev/docs/operations/getEmail.md) |
| `GET /v1/emails/:id/events` | [listEmailEvents](https://nightmail.dev/docs/operations/listEmailEvents.md) |
| `POST /v1/attachments` | [uploadAttachment](https://nightmail.dev/docs/operations/uploadAttachment.md) |
| `GET /v1/domains` | [listDomains](https://nightmail.dev/docs/operations/listDomains.md) |
| `GET /v1/domains/:id` | [getDomain](https://nightmail.dev/docs/operations/getDomain.md) |
| `GET /v1/inboxes` | [listInboxes](https://nightmail.dev/docs/operations/listInboxes.md) |
| `GET /v1/inboxes/:id` | [getInbox](https://nightmail.dev/docs/operations/getInbox.md) |
| `GET /v1/inboxes/:id/messages` | [listInboxMessages](https://nightmail.dev/docs/operations/listInboxMessages.md) |
| `GET /v1/inboxes/:id/messages/:message_id` | [getInboxMessage](https://nightmail.dev/docs/operations/getInboxMessage.md) |
| `GET /v1/inboxes/:id/messages/:message_id/attachments/:attachment_id` | [getInboxAttachment](https://nightmail.dev/docs/operations/getInboxAttachment.md) |
| `GET /v1/inbound/threads` | [listInboundThreads](https://nightmail.dev/docs/operations/listInboundThreads.md) |
| `POST /v1/inbound/threads` | [createInboundThread](https://nightmail.dev/docs/operations/createInboundThread.md) |
| `GET /v1/inbound/threads/:thread_id` | [getInboundThread](https://nightmail.dev/docs/operations/getInboundThread.md) |
| `POST /v1/inbound/threads/:thread_id/reply` | [replyToInboundThread](https://nightmail.dev/docs/operations/replyToInboundThread.md) |
| `GET /v1/inbound/messages` | [listInboundMessages](https://nightmail.dev/docs/operations/listInboundMessages.md) |
| `GET /v1/inbound/messages/:message_id` | [getInboundMessage](https://nightmail.dev/docs/operations/getInboundMessage.md) |
| `GET /v1/inbound/messages/:message_id/attachments/:attachment_id` | [getInboundAttachment](https://nightmail.dev/docs/operations/getInboundAttachment.md) |

Ids are opaque strings such as `msg_...` and `mbx_...` (at most 120
characters per the OpenAPI schemas) and fit the default `:param` rule.
`Idempotency-Key` is a forwarded request header because `sendEmail`
documents it as the way to make retries safe. `GET
/v1/inboxes/:id/messages?wait=` holds at most 30 seconds, well inside the
gateway's 120-second header deadline.

- Idempotency: `sendEmail` keeps a send's key for at least 30 days. The
  same key with the same body returns the first result and sends nothing
  more; with a different body it answers 409 `IDEMPOTENCY_CONFLICT`, and
  while the first request is still running a duplicate answers 409
  `IDEMPOTENCY_IN_PROGRESS`. The send example therefore carries a
  `UNIQUE_KEY` placeholder, not a fixed value, and there is a `409`
  message.
- Attachment size: `POST /v1/attachments` takes base64 in JSON, and
  `AttachmentUpload.content` allows 8 MiB decoded, which is about 11.2 MB
  of JSON. The gateway caps request bodies at 8,000,000 bytes, so through
  a Sprite a file must be under about 5.7 MiB (8,000,000 x 3/4 bytes, less
  the JSON around it). A usage note and the `413` message say so. The raw
  route for files up to 25 MiB, `POST /v1/attachments/upload`, is not
  forwarded.
- Scheduling: `scheduledAt` on `sendEmail` accepts a time up to 30 days
  ahead, but `POST /v1/emails/:id/cancel` and
  `POST /v1/emails/:id/reschedule` are not forwarded, so a Sprite can
  schedule mail it cannot then cancel. A usage note says so; a reviewer
  may prefer to forward the cancel route.
- Reading mail: the received-mail routes need "Received mail: read for the
  address it reached, or a sender domain it was addressed to", so a
  workspace key with Read reaches all mail received on its domains,
  including one-time codes and reset links (`extract=codes,links`). The
  "Reading mail" notice says so and points to inbox keys.

### Left out on purpose

- Keys and credentials: API keys (`/v1/api-keys`), agent tokens, agent
  setup and device flow, inbox connections and app passwords.
- `POST /v1/inboxes`: its `credential` field creates a new API key for the
  inbox, which is key management the gateway cannot filter out of the body.
  A user who wants agent inboxes creates them in the dashboard (or a
  reviewer may decide to allow it). `PATCH`/`DELETE /v1/inboxes/:id`,
  message move, copy, delete and folder changes are writes a Sprite does
  not need for reading mail.
- Domain configuration: create, delete, verify, mail-from and receiving
  host; inbound domains, subdomains and scan policy. Domains are read-only.
- `POST /v1/emails/batch`, cancel and reschedule, campaigns, templates,
  audience, consent, newsletters, routing, rules and endpoints (bulk or
  workspace configuration).
- Webhooks and inbound webhooks (including secret reveal and rotation),
  billing, metrics, usage and sender score, settings, workspaces and
  members, regions, activity and feedback.
- `GET /v1/inbound/messages/:message_id/parts/:attachment_id`: it answers
  307 to a five-minute download link, and the allowed
  `GET /v1/inbound/messages/:message_id/attachments/:attachment_id` returns
  the same link as JSON (`url`, `expiresAt`).

## Verification

On 2026-11-30 `BOGUS=not-a-real-key node scripts/probe.mjs nightmail
--key-env BOGUS` returned HTTP 401 and was classified `invalid_api_key`; by
hand the body is `{"error": {"code": "AUTH_INVALID", "message": "The API key
is invalid or has been revoked.", ...}}`, and with no key 401
`AUTH_REQUIRED`. Every allowed route also answered 401 `AUTH_INVALID` to the
made-up key, but so did a path that does not exist (`GET
/v1/nonexistent-route`): Nightmail checks the key before routing, so the 401s
do not prove the paths exist. Instead every allowed method and pattern was
matched against `openapi.json` and maps to the operation listed above.
The probe has not been run with a real key; the assertions follow the
documented response. `node scripts/check-connectors.mjs nightmail` and the
ajv schema check pass.

## Icons

Both icons are Nightmail's tab icon from its own site,
https://nightmail.dev/favicon.svg (the site's HTML calls it "the stamp's crescent on a
rounded tile"). `icon.svg` keeps the original `#0a0a0a`
tile and `#fafafa` crescent with the `width`, `height`, `role` and
`aria-label` attributes dropped; `mark.svg` is the crescent alone in
`currentColor`. Nightmail publishes no brand page or licence; the logo is
its trademark, used here to identify the service; no licence claimed.
