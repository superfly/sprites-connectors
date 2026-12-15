# SavvyCal

Community submission (`owner: community`), not submitted by SavvyCal.

## Why this is a BYOK connector

SavvyCal's Meetings API accepts a [personal access token](https://docs.savvycal.com/developers/authentication)
sent as `Authorization: Bearer <token>`. One user-owned token is the whole
credential, so it fits the Sprites BYOK gateway without a browser flow, client
secret, token refresh, request signing, or a second secret. OAuth is only
needed for an integration acting on behalf of other SavvyCal users.

The token is created at [Settings > Developers](https://savvycal.com/developers).
The API base URL is `https://api.savvycal.com`.

## Probe

[GET /v1/me](https://docs.savvycal.com/developers/v1/api/get-current-user)
returns the token's own [User](https://docs.savvycal.com/developers/v1/api/schemas/user).
It is a safe, repeatable read with no query parameters or side effects, and it
works when the account has no links or events. A 200 must contain non-empty
`id` and `email` strings and no `errors` member. An invalid token returns 401,
which the gateway classifies as `invalid_api_key` by default.

## Routes

| Route | SavvyCal reference | Purpose |
| --- | --- | --- |
| `GET /v1/me` | [Get current user](https://docs.savvycal.com/developers/v1/api/get-current-user) | Probe the token's user. |
| `GET /v1/events` | [List events](https://docs.savvycal.com/developers/v1/api/list-events) | Read upcoming, past, or filtered events. |
| `GET /v1/events/:event_id` | [Get event](https://docs.savvycal.com/developers/v1/api/get-event) | Read one event and its attendees. |
| `POST /v1/events/:event_id/cancel` | [Cancel event](https://docs.savvycal.com/developers/v1/api/cancel-event) | Cancel a real event with an optional reason. |
| `GET /v1/links` | [List scheduling links](https://docs.savvycal.com/developers/v1/api/list-scheduling-links) | Find links and their scope slugs. |
| `POST /v1/links` | [Create personal scheduling link](https://docs.savvycal.com/developers/v1/api/create-personal-scheduling-link) | Create a link in the token user's personal scope. |
| `GET /v1/links/:link_id` | [Get a scheduling link](https://docs.savvycal.com/developers/v1/api/get-scheduling-link) | Read durations, custom fields, and link settings. |
| `GET /v1/links/:link_id/slots` | [Get available time slots](https://docs.savvycal.com/developers/v1/api/get-link-slots) | Read bookable slots, defaulting to the next seven days. |
| `POST /v1/links/:link_id/events` | [Create event](https://docs.savvycal.com/developers/v1/api/create-event) | Book a real event in an available slot. |
| `POST /v1/scopes/:scope_slug/links` | [Create a scheduling link](https://docs.savvycal.com/developers/v1/api/create-scope-scheduling-link) | Create a link in a team scope the user can manage. |
| `GET /v1/time_zones` | [List time zones](https://docs.savvycal.com/developers/v1/api/list-time-zones) | Resolve IANA time-zone IDs and offsets. |
| `GET /v1/workflows` | [List workflows](https://docs.savvycal.com/developers/v1/api/list-workflows) | Read workflows in scopes the user manages. |
| `GET /v1/workflows/:workflow_id/rules` | [List workflow rules](https://docs.savvycal.com/developers/v1/api/list-workflow-rules) | Read triggers and actions for one workflow. |

The connector intentionally leaves out link update, duplicate, toggle, and
delete operations. It also leaves out webhook reads and writes: webhook
responses contain the signing `secret`, and webhook creation would register a
persistent destination for account data. Account, key, billing, and user
administration are outside the connector's scope.

The [time-zone detail route](https://docs.savvycal.com/developers/v1/api/get-time-zone)
is also omitted. Its `time_zone` parameter is an IANA ID such as
`America/Chicago`, sent with the slash as two path segments, while a gateway
`:param` matches exactly one segment. A resource-root wildcard would be too
broad. The list route returns the same time-zone objects and can be filtered by
`id`.

Event creation is limited by SavvyCal to 10 requests per minute per link,
including failed attempts. A 429 is passed back with `Retry-After` when
SavvyCal supplies it. Event and workflow list responses use `entries` plus
`metadata.after` and `metadata.before` cursors.

## Verification

On 2026-12-15:

- `node scripts/check-connectors.mjs savvycal` passed.
- The draft 2020 `ajv-cli` schema check passed.
- The repository script tests passed.
- A synthetic 200 response using SavvyCal's documented User shape passed all
  probe assertions through `runProbe`.
- `node scripts/probe.mjs savvycal --key-env SAVVYCAL_KEY` with an intentionally
  invalid token reached SavvyCal and returned HTTP 401, classified as
  `invalid_api_key`.

No real SavvyCal token was available, so the probe has not yet been run against
a live 200 response. The success assertions follow the documented User schema;
a maintainer or token holder should run the probe before release.

## Icons

The symbol is the mark at the left of the official SavvyCal header wordmark on
[savvycal.com](https://savvycal.com/). `icon.svg` uses SavvyCal's deep green
(`#016630`); the dashboard tile uses the brand sand (`#F4EBDA`). `mark.svg`
uses the same paths with `currentColor`. SavvyCal's
[brand page](https://savvycal.com/brand) explicitly invites integration and
review use of its graphics. The logo remains a SavvyCal trademark; no separate
open-source licence is claimed.