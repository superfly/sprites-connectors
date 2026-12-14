# Calendly

Community submission (`owner: community`), not submitted by Calendly.

## Docs

- [Authentication](https://developer.calendly.com/docs/authentication/overview):
  use one [personal access token](https://developer.calendly.com/docs/authentication/how-to-authenticate-with-personal-access-tokens)
  per private integration, sent as `Authorization: Bearer <token>` to
  `https://api.calendly.com`. Public apps serving multiple accounts require OAuth.
  In [Developer tools](https://calendly.com/app/developer?tab=personal_access_tokens),
  select `users:read` for the probe and only the additional
  [scopes](https://developer.calendly.com/docs/authentication/scopes) below that
  the Sprite needs. Enter the emailed code and copy the token when shown. It
  appears only once. Admin tokens can read organization-wide data.
- Probe: [GET /users/me](https://developer.calendly.com/api-docs/calendly-api/users/get-current-user)
  reads one profile without a lookup, query parameters or side effects. It works
  even with no meetings. The 200 response must have a `resource` object with a
  `uri` starting with `https://api.calendly.com/users/` followed by a user ID,
  and no top-level `title` or `message`.
- Errors carry `title` and `message`, sometimes `details`. Invalid, expired or
  revoked tokens return 401 (`Unauthenticated`), handled by default. A 403 can
  mean insufficient scope, including a missing `users:read`, so it is not
  classified as a bad token.
- [Plan coverage](https://developer.calendly.com/docs/getting-started/frequently-asked-questions)
  and [rate limits](https://developer.calendly.com/api-docs/overview/rate-limits):
  Calendly lists no per-call fee for these routes. The probe and forwarded calls
  share a per-user budget of 50 requests/minute on Free or 500 on paid plans.
  The gateway forwards `X-RateLimit-Limit`, `X-RateLimit-Remaining` and
  `X-RateLimit-Reset` (seconds to wait after 429).

| Route | Calendly reference | Scope |
| --- | --- | --- |
| `GET /users/me` | [Get current user](https://developer.calendly.com/api-docs/calendly-api/users/get-current-user) | `users:read` |
| `GET /scheduled_events` | [List events](https://developer.calendly.com/api-docs/calendly-api/scheduled-events/list-scheduled-events) | `scheduled_events:read` |
| `GET /scheduled_events/:event` | [Get event](https://developer.calendly.com/api-docs/calendly-api/scheduled-events/get-scheduled-event) | `scheduled_events:read` |
| `GET /scheduled_events/:event/invitees` | [List event invitees](https://developer.calendly.com/api-docs/calendly-api/scheduled-events/list-event-invitees) | `scheduled_events:read` |
| `GET /scheduled_events/:event/invitees/:invitee` | [Get event invitee](https://developer.calendly.com/api-docs/calendly-api/scheduled-events/get-event-invitee) | `scheduled_events:read` |
| `GET /event_types` | [List event types](https://developer.calendly.com/api-docs/calendly-api/event-types/list-event-types) | `event_types:read` |
| `GET /event_types/:id` | [Get event type](https://developer.calendly.com/api-docs/calendly-api/event-types/get-event-type) | `event_types:read` |
| `GET /event_type_available_times` | [List available times](https://developer.calendly.com/api-docs/calendly-api/event-types/list-event-type-available-times) | `event_types:read` |
| `GET /event_type_availability_schedules` | [List event type schedules](https://developer.calendly.com/api-docs/calendly-api/availability/get-event-type-availability) | `availability:read` |
| `GET /user_availability_schedules` | [List user schedules](https://developer.calendly.com/api-docs/calendly-api/availability/list-user-availability-schedules) | `availability:read` |
| `GET /user_availability_schedules/:id` | [Get user schedule](https://developer.calendly.com/api-docs/calendly-api/availability/get-user-availability-schedule) | `availability:read` |
| `GET /user_busy_times` | [List busy times](https://developer.calendly.com/api-docs/calendly-api/availability/list-user-busy-times) | `availability:read` |
| `POST /scheduling_links` | [Create single-use scheduling link](https://developer.calendly.com/api-docs/calendly-api/scheduling-links/create-scheduling-link) | `scheduling_links:write` |

The only write creates a link for an existing event type. It does not book a
meeting. Booking, cancellation, no-show changes, event type and schedule edits,
and data deletion would change calendars or records. The gateway excludes them.
Invitee responses can still contain private cancellation and rescheduling URLs.
Webhook subscriptions, contacts, other user profiles, membership, organization,
account, billing and key administration are outside this scheduling workflow.

## Verification

On 2026-12-14 `node scripts/probe.mjs calendly --key-env BOGUS` classified a
made-up token as `invalid_api_key`. Curl with the same token returned HTTP 401
`{"title":"Unauthenticated","message":"The access token is invalid"}` on all
13 routes above, including the POST. No response echoed the token.
`node scripts/check-connectors.mjs calendly` and the ajv draft 2020 schema check
passed. **The probe has not been run with a real token.** No token was available;
the assertions follow the documented 200 response. There is no live fixture.

## Icons

The first inline SVG in the [Calendly homepage](https://calendly.com/) header
is the 32 × 32 symbol. `icon.svg` keeps the blue gradient and white detail.
`mark.svg` uses the same outlines with an even-odd fill so the white detail
becomes transparent against `currentColor`. Calendly's trademark is used to
identify the service; no licence is claimed.
