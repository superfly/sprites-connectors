# Postmark

Community submission (`owner: community`), not submitted by Postmark.

## Docs

- API overview and authentication:
  https://postmarkapp.com/developer/api/overview. Base URL
  `https://api.postmarkapp.com`. Server-level endpoints authenticate with one
  Server API token in the `X-Postmark-Server-Token` header (`auth: {"header":
  "x-postmark-server-token"}`; the docs state the header name is case
  insensitive). Users copy the token from the API Tokens tab of a Postmark
  server (`https://account.postmarkapp.com/servers`). Account-level endpoints
  use a separate `X-Postmark-Account-Token` header and are out of scope.
- Required `Accept` header: Postmark documents `Accept: application/json` as
  required on every endpoint. Live tests confirm `GET /deliverystats` and
  `GET /bounces` answer HTTP 422 with `ErrorCode: 409` (`Content-Type and
  Accept headers must be set to application/json, text/json, or text/x-json.`)
  when `Accept` is omitted. `test_request_headers` sends
  `accept: application/json` on the probe, `forward_request_headers` forwards
  `accept`, and every curl example passes `-H "Accept: application/json"`.
- Probe: `GET /deliverystats`,
  https://postmarkapp.com/developer/api/bounce-api#delivery-stats. Returns
  `{"InactiveMails": <int>, "Bounces": [...]}` using only the Server API
  token, is read-only, needs no resource id, and carries no secrets. Asserts
  `InactiveMails` is an integer, `Bounces` is a list (empty or populated) and
  `ErrorCode` (Postmark's error field) is absent. `GET /server` was rejected
  as both probe and allowed route because its response body includes
  `ApiTokens`, which would expose the Server API token to the Sprite.
- Errors: https://postmarkapp.com/developer/api/overview#response-codes and
  https://postmarkapp.com/developer/api/overview#error-codes. Bodies are
  `{"ErrorCode": <int>, "Message": "..."}` and echo the numeric code in the
  `X-PM-ApiErrorCode` response header (forwarded). A missing, empty or wrong
  Server token returns HTTP 401 with `ErrorCode: 10`. Postmark's special test
  token `POSTMARK_API_TEST` (documented for `/email` only) returns HTTP 403
  with `ErrorCode: 10` on `/deliverystats`, so `probe.errors` classifies 403
  with `ErrorCode == 10` as `invalid_api_key`.
- IP Allowlisting: https://postmarkapp.com/developer/user-guide/ip-allowlisting.
  Account or server IP allowlists gate email sending endpoints only and return
  HTTP 403 with `ErrorCode: 1480`; `GET /deliverystats` and other read routes
  are unaffected, so an allowlisted server passes the key check and refuses
  sends unless the allowlist is off or covers the gateway IP.
- Pricing and billing: https://postmarkapp.com/pricing,
  https://postmarkapp.com/support/article/1107-how-does-monthly-pricing-work
  and https://postmarkapp.com/developer/user-guide/sandbox-mode. The Free
  developer plan includes 100 emails/month (no overages); paid plans start at
  $15/month for 10,000 emails with overages of $1.20 to $1.80 per 1,000
  depending on tier. Each `To`, `Cc` and `Bcc` recipient counts as one email
  towards monthly volume, including sends on a Sandbox server. Read endpoints
  and `POST /templates/validate` have no per-request charge.
- Rate limits and payload caps: Postmark does not publish fixed numeric API
  rate limits and documents HTTP 429 when requests exceed acceptable use; live
  responses include `RateLimit-Limit`, `RateLimit-Remaining`,
  `RateLimit-Reset`, `X-RateLimit-Limit-Second` and
  `X-RateLimit-Remaining-Second` (all forwarded alongside `Retry-After` and
  `X-PM-ApiErrorCode`). Postmark's payload limits
  (https://postmarkapp.com/support/article/1056-what-are-the-attachment-and-email-size-limits)
  are 10 MB for a single email and 50 MB / 500 messages for batch endpoints,
  while the Sprites gateway caps direct request bodies at 8,000,000 bytes
  (8 MB).
- Path parameters: template aliases allow ASCII letters, digits, `.`, `-` and
  `_` (https://postmarkapp.com/developer/api/templates-api#create-template),
  so `path_param` is `\A[A-Za-z0-9._-]+\z`. Message ids are UUIDs, bounce ids
  are integers, and stream ids are alphanumeric with hyphens and underscores.
  `/templates/validate`, `/messages/outbound/opens` and
  `/messages/outbound/clicks` are literals beside parameterised routes and win
  by the matcher's rules.

## Routes

| Route | Docs |
| --- | --- |
| `POST /email`, `POST /email/batch` | [Email API](https://postmarkapp.com/developer/api/email-api) |
| `POST /email/withTemplate`, `POST /email/batchWithTemplates`, `GET /templates`, `GET /templates/:template_id_or_alias`, `POST /templates/validate` | [Templates API](https://postmarkapp.com/developer/api/templates-api) |
| `GET /deliverystats`, `GET /bounces`, `GET /bounces/:bounce_id`, `GET /bounces/:bounce_id/dump` | [Bounce API](https://postmarkapp.com/developer/api/bounce-api) |
| `GET /messages/outbound`, `GET /messages/outbound/:message_id/details`, `GET /messages/outbound/:message_id/dump`, `GET /messages/outbound/opens`, `GET /messages/outbound/opens/:message_id`, `GET /messages/outbound/clicks`, `GET /messages/outbound/clicks/:message_id`, `GET /messages/inbound`, `GET /messages/inbound/:message_id/details` | [Messages API](https://postmarkapp.com/developer/api/messages-api) |
| `GET /message-streams`, `GET /message-streams/:stream_id` | [Message Streams API](https://postmarkapp.com/developer/api/message-streams-api) |
| `GET /message-streams/:stream_id/suppressions/dump` | [Suppressions API](https://postmarkapp.com/developer/api/suppressions-api) |
| `GET /stats/outbound` and the eleven `GET /stats/outbound/{sends,bounces,spam,tracked,opens,opens/platforms,opens/emailclients,clicks,clicks/browserfamilies,clicks/platforms,clicks/location}` routes | [Stats API](https://postmarkapp.com/developer/api/stats-api) |

Left out on purpose:

- Server API (`GET /server`, `PUT /server`,
  https://postmarkapp.com/developer/api/server-api): both responses include
  `ApiTokens`, which would leak the Server API token to the Sprite, and
  `PUT /server` overwrites server configuration.
- Webhooks API (`/webhooks...`,
  https://postmarkapp.com/developer/api/webhooks-api): integration
  configuration; `GET /webhooks` and `GET /webhooks/:id` also return
  `HttpAuth` passwords and custom `HttpHeaders`.
- Template mutations (`POST /templates`, `PUT /templates/:id`,
  `DELETE /templates/:id`): modifying or deleting production templates can
  break live transactional email.
- Message stream mutations (`POST /message-streams`,
  `PATCH /message-streams/:stream_id`, archive/unarchive): server stream
  configuration, and archiving schedules deletion after 45 days.
- Bulk Email API (`POST /email/bulk`, `GET /email/bulk`,
  `GET /email/bulk/:id`, https://postmarkapp.com/developer/api/bulk-email):
  unbounded broadcast marketing campaigns that require separate Postmark
  support approval; transactional/batch sends up to 500 messages are covered
  by `/email/batch` and `/email/batchWithTemplates`.
- Bounce activation (`PUT /bounces/:bounce_id/activate`) and suppression
  writes (`POST /message-streams/:stream_id/suppressions`,
  `POST /message-streams/:stream_id/suppressions/delete`): mutating
  suppressions can re-enable sending to hard-bounced addresses and harm
  sender reputation.
- Inbound rule triggers (`/triggers/inboundrules...`,
  https://postmarkapp.com/developer/api/inbound-rules-triggers-api) and
  inbound message actions (`PUT /messages/inbound/:message_id/bypass`,
  `PUT /messages/inbound/:message_id/retry`): server moderation/processing
  writes.
- All Account-token (`X-Postmark-Account-Token`) APIs: Servers
  (`/servers...`), Domains (`/domains...`), Sender Signatures (`/senders...`),
  cross-server template push (`PUT /templates/push`) and GDPR Data Removal
  (`/data-removals...`).

## Verification

On 2026-12-10:

- `BOGUS=not-a-real-key node scripts/probe.mjs postmark --key-env BOGUS`
  returned HTTP 401 `{"ErrorCode":10,"Message":"Request does not contain a
  valid Server token."}` and was classified `invalid_api_key`.
- `TESTKEY=POSTMARK_API_TEST node scripts/probe.mjs postmark --key-env
  TESTKEY` returned HTTP 403 `{"ErrorCode":10,"Message":"The Postmark Test API
  Token may only be used on the /email endpoint."}` and was classified
  `invalid_api_key`.
- `GET /deliverystats` with no key or an empty `X-Postmark-Server-Token`
  header returned HTTP 401 `ErrorCode: 10`; omitting `Accept: application/json`
  returned HTTP 422 `ErrorCode: 409`.
- Every one of the 35 allowed routes answered HTTP 401 `ErrorCode: 10` to the
  made-up token (with `Accept: application/json` and minimal valid JSON on
  `POST /email/batch` and `POST /email/withTemplate`, which otherwise return
  422 on `{}` before auth). As controls, `GET /email` answered 405 and
  `GET /nonexistent` answered 404, confirming every allowed path exists.
- **Not run with a real key.** No Postmark Server API token was available in
  the environment, so no fixture is recorded and the probe assertions follow
  the documented `GET /deliverystats` response.
- `node scripts/check-connectors.mjs postmark` and the ajv schema check pass.

## Icons

Both icons are derived from Postmark's official square stamp SVG served on
its website (`https://postmarkapp.com/images/logo-stamp-simple.svg`,
`viewBox="0 0 30 30"`). `icon.svg` keeps the stamp path in `#FFDE00` and the
`P` path in `#000000` (dropping fixed `width`/`height` attributes). `mark.svg`
combines both paths with `fill-rule="evenodd"` in `currentColor` so the `P`
punches through the stamp on both light and dark backgrounds. Postmark's logo
is its trademark, used here to identify the service; no licence is claimed.
