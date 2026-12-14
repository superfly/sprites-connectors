# Telnyx

Community submission (`owner: community`), not submitted by Telnyx.

## Docs

Create an API v2 key in [Mission Control](https://portal.telnyx.com/#/app/api-keys).
The gateway sends `Authorization: Bearer <key>` to `https://api.telnyx.com`
per the [authentication guide](https://developers.telnyx.com/docs/development/api-fundamentals/authentication).
The sandbox and regional hosts are separate origins and are excluded.

Only the two production POST routes can initiate contact. Both incur
[charges](https://telnyx.com/pricing.md): messaging rates and carrier fees
for sends, Voice API and trunking rates for calls. The other routes are
read-only. The dial example limits ringing to 30 seconds and the call leg
to 60 seconds. Active call commands, hangup included, are not forwarded,
and Telnyx ends an answered call leg after 14,400 seconds (4 hours) by
default, so the Billing notice tells users to set `time_limit_secs`. The
gateway allows 120 seconds for response headers.

| Route | Telnyx reference |
| --- | --- |
| `GET /v2/phone_numbers` | [List phone numbers](https://developers.telnyx.com/api-reference/phone-number-configurations/list-phone-numbers) |
| `POST /v2/messages` | [Send a message](https://developers.telnyx.com/api-reference/messages/send-a-message) |
| `GET /v2/messages/:id` | [Retrieve a message](https://developers.telnyx.com/api-reference/messages/retrieve-a-message) |
| `POST /v2/calls` | [Dial](https://developers.telnyx.com/api-reference/call-commands/dial) |
| `GET /v2/calls/:call_control_id` | [Retrieve call status](https://developers.telnyx.com/api-reference/call-information/retrieve-a-call-status) |
| `GET /v2/verifications/:verification_id` | [Retrieve verification](https://developers.telnyx.com/api-reference/verify/retrieve-verification) |

`path_param` adds `:` for Telnyx call control IDs such as `v3:…`.
The connector excludes API keys, balance, billing, usage, members, users
and account settings. It excludes
[messaging profiles](https://developers.telnyx.com/api-reference/profiles/list-messaging-profiles)
because each one returns a `v1_secret` for authenticating to API v1.
It also excludes number orders and releases, profile changes, active call
commands and verification sends or code submissions to avoid extra charges
or changes to existing resources and sign-in flows.

[Rate limits](https://developers.telnyx.com/docs/development/api-fundamentals/reliability/rate-limiting)
vary by endpoint and region. The gateway forwards `Retry-After`,
`X-RateLimit-Limit`, `X-RateLimit-Remaining` and `X-RateLimit-Reset` when
present. A 429 means throttling. [API errors](https://developers.telnyx.com/docs/development/api-fundamentals/api-errors)
use an `errors` array with `code`, `title` and `detail`. A bad key returns
401, so the default classification suffices.

Probe: `GET /v2/phone_numbers?page[size]=1` uses the smallest documented
[page](https://developers.telnyx.com/api-reference/phone-number-configurations/list-phone-numbers).
It needs no existing resource ID, incurs no communication charges and reads
no balance. A 200 must contain a `data` array (empty is fine), a `meta`
object and no `errors` field. The schema allows an optional `errors` array;
reviewers should check that successful responses omit it.

## Verification

On 2026-12-14, `BOGUS=not-a-real-key node scripts/probe.mjs telnyx --key-env BOGUS`
returned HTTP 401, classified `invalid_api_key`. Curl with the same made-up
key returned 401 and error `10009` (Authentication failed) on all six
routes, using dummy IDs and empty JSON objects for POSTs.

**Not run with a real key.** None was available. The assertions follow
the documented response; there is no live success fixture.
`node scripts/check-connectors.mjs telnyx` and the AJV schema check passed.

## Icons

Both SVGs use the five paths of the footer mark on [Telnyx's website](https://telnyx.com/)
with its original `0 0 108 96` viewBox. `icon.svg` uses the footer ink
`#FEFDF5` and `mark.svg` uses `currentColor`. Telnyx trademark, used to
identify the service; no licence claimed.
