# Bird

Community submission (`owner: community`), not submitted by Bird.

## Scope and region

This connector covers Bird's customer-communications data plane for a
workspace in the **us1** region:

- `GET /v1/workspace` is the key probe.
- Email, SMS and WhatsApp: list, send and read messages and view their event timelines.
- Email only: check delivery status and engagement for each recipient, including Bcc recipients.

A connector has exactly one fixed `base_url`. Bird documents
[regional base URLs](https://bird.com/docs/api/regions): `us1` uses
`https://us1.platform.bird.com`, `eu1` uses
`https://eu1.platform.bird.com`, and there is no global data-plane host.
`platform.bird.com` serves only authentication and account administration,
not these routes. The key prefix selects the region, so this manifest uses
the us1 host and requires a `bk_us1_...` key. A `bk_eu1_...` key needs a
separate connector with the same routes and the eu1 host. Sending a key to
the wrong host returns 421 with a `misdirected_error`.

API-key management, billing, organization and workspace administration,
domains, templates, contacts, webhooks, verification, voice, numbers and all
other routes are deliberately excluded. The three message POST routes send
real messages and can incur charges. Reads and lists can expose recipient
and sender identities, content, metadata and delivery state.

## Documentation

- [Authentication & API keys](https://bird.com/docs/guides/authentication):
  workspace keys are created under Platform tools > Developer tools > API
  keys and carry scoped permissions.
- [Wire authentication](https://bird.com/docs/api/authentication):
  `Authorization: Bearer bk_{region}_...`; 401 means missing, malformed,
  unknown or revoked credentials; 403 means the key lacks a scope; 421 means
  the key reached the wrong region.
- [Base URLs and regions](https://bird.com/docs/api/regions): the us1/eu1
  hosts, key-prefix routing and the absence of a global data-plane URL.
- [Error envelope](https://bird.com/docs/api/errors): failures have a
  top-level `error` object, a stable code and a request id.
- [Idempotency-Key](https://bird.com/docs/api/idempotency): optional on
  mutations, with three-hour replay protection for an identical request.
  The manifest forwards `idempotency-key` on requests and
  `idempotency-replay` on responses.
- [Pagination](https://bird.com/docs/api/pagination): message lists, email events
  and email recipients use cursors. SMS and WhatsApp event timelines do not.
- [Rate limits](https://bird.com/docs/guides/rate-limits): the gateway returns
  `RateLimit` and `RateLimit-Policy` for pacing and `Retry-After` for 429s.

Route references:

| Route | Bird reference |
| --- | --- |
| `GET /v1/workspace` | [Get the current workspace](https://bird.com/docs/api/reference/get-current-workspace) |
| `GET /v1/email/messages` | [List email messages](https://bird.com/docs/api/reference/list-email-messages) |
| `POST /v1/email/messages` | [Create an email message](https://bird.com/docs/api/reference/create-email-message) |
| `GET /v1/email/messages/{message_id}` | [Get an email message](https://bird.com/docs/api/reference/get-email-message) |
| `GET /v1/email/messages/{message_id}/events` | [List email events](https://bird.com/docs/api/reference/list-email-message-events) |
| `GET /v1/email/messages/{message_id}/recipients` | [List email recipients](https://bird.com/docs/api/reference/list-email-message-recipients) |
| `GET /v1/sms/messages` | [List SMS messages](https://bird.com/docs/api/reference/list-sms-messages) |
| `POST /v1/sms/messages` | [Create an SMS message](https://bird.com/docs/api/reference/create-sms-message) |
| `GET /v1/sms/messages/{message_id}` | [Get an SMS message](https://bird.com/docs/api/reference/get-sms-message) |
| `GET /v1/sms/messages/{message_id}/events` | [List SMS events](https://bird.com/docs/api/reference/list-sms-message-events) |
| `GET /v1/whatsapp/messages` | [List WhatsApp messages](https://bird.com/docs/api/reference/list-whatsapp-messages) |
| `POST /v1/whatsapp/messages` | [Send a WhatsApp message](https://bird.com/docs/api/reference/create-whatsapp-message) |
| `GET /v1/whatsapp/messages/{message_id}` | [Get a WhatsApp message](https://bird.com/docs/api/reference/get-whatsapp-message) |
| `GET /v1/whatsapp/messages/{message_id}/events` | [List WhatsApp events](https://bird.com/docs/api/reference/list-whatsapp-message-events) |

The [OpenAPI specification](https://bird.com/openapi.json) was also checked
for methods, parameters and request/response schemas. Message IDs use
single path segments with letters, digits, `-` and `_`, which the default
`path_param` rule accepts.

## Probe

`GET /v1/workspace` is a side-effect-free read of the workspace identified
by the key. It works without any pre-existing messages. The documented 200
body contains `id`, `organization_id` and a non-empty `name`; the probe
asserts those fields and that the top-level `error` member is absent. A
wrong-region key returns 421 rather than a valid workspace.

## Verification

The workspace probe was checked against Bird's documented response, not a
live key.

- `node scripts/check-connectors.mjs bird` passes.
- The manifest passes the repository's ajv schema check.
- The real `runProbe` code passes all four assertions against a synthetic
  200 response copied from Bird's documented workspace example.
- `node scripts/probe.mjs bird --key-env BIRD_BOGUS_KEY` with a made-up
  `bk_us1_` key reached `https://us1.platform.bird.com/v1/workspace` and
  returned HTTP 401, classified as `invalid_api_key` as documented.
- The original ten operations were exercised with that invalid key. Each
  returned 401 `E02072 InvalidAPIKey`. This checks rejection of invalid
  credentials only. The route list was checked against Bird's OpenAPI spec.

## Icons

`icon.svg` and `mark.svg` use the Bird symbol from Bird's official
[brand page](https://bird.com/company/brand) (the "Bird symbol SVG" at
`https://bird.com/images/brand-symbol.svg`). The icon keeps the official
Graphite `#100F0C` artwork; the mark uses the same paths in `currentColor`.
The brand page asks users to use the original artwork, preserve its
proportions and give it clear space; no separate asset licence is stated.
Bird and the Bird symbol are trademarks of their owner, used here only to
identify the service.
