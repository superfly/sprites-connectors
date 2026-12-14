# Discord

Community submission (`owner: community`), not submitted by Discord.

## Docs

- [Authentication](https://docs.discord.com/developers/reference#authentication):
  `Authorization: Bot <token>` on `https://discord.com/api/v10`. Generate the
  token on the application's [Bot page](https://discord.com/developers/applications/select/bot)
  in the [Developer Portal](https://discord.com/developers/applications).
  [Reset Token](https://docs.discord.com/developers/quick-start/getting-started)
  replaces the existing token. Paste only the token into Sprites.
- Discord requires a [User-Agent](https://docs.discord.com/developers/reference#user-agent)
  of the form `DiscordBot (URL, version)`. The manifest allows callers to
  supply it; the example shows the curl flag in notes because example header
  values cannot contain spaces. The probe sends only the gateway's own
  `Sprites-API-Gateway` User-Agent: the gateway adds that header before any
  `test_request_headers`, so setting `user-agent` there would send two
  User-Agent headers. Discord answered 401 rather than a Cloudflare block to
  `Sprites-API-Gateway` alone. Reviewers should check whether the live
  gateway passes a Sprite's `User-Agent` through or adds its own beside it.
- [Rate limits](https://docs.discord.com/developers/topics/rate-limits) apply
  per route and globally. The gateway passes back `Retry-After` and the
  `X-RateLimit-*` limit, remaining, reset, reset-after, bucket, global and
  scope headers. On 429 wait for `Retry-After` or `retry_after` seconds.
  Discord also [restricts an IP address](https://docs.discord.com/developers/topics/rate-limits#invalid-request-limit-aka-cloudflare-bans)
  for a while after 10,000 responses with status 401, 403 or 429 in 10
  minutes. Every user's requests leave from the gateway's IP addresses, so
  bad tokens, failed key checks and missing channel permissions across all
  Sprites users count toward one limit.
- [HTTP errors](https://docs.discord.com/developers/topics/opcodes-and-status-codes#http)
  include 401 for missing or invalid authentication, 403 for insufficient
  permissions and 404 for missing resources. [Error bodies](https://docs.discord.com/developers/reference#error-messages)
  carry `code` and `message`, with nested `errors` for invalid fields.

### Routes

| Route | Docs |
| --- | --- |
| `GET /api/v10/users/@me` | [Get Current User](https://docs.discord.com/developers/resources/user#get-current-user) |
| `GET /api/v10/guilds/:guild_id` | [Get Guild](https://docs.discord.com/developers/resources/guild#get-guild) |
| `GET /api/v10/guilds/:guild_id/channels` | [Get Guild Channels](https://docs.discord.com/developers/resources/guild#get-guild-channels) |
| `GET /api/v10/guilds/:guild_id/threads/active` | [List Active Guild Threads](https://docs.discord.com/developers/resources/guild#list-active-guild-threads) |
| `GET /api/v10/channels/:channel_id` | [Get Channel](https://docs.discord.com/developers/resources/channel#get-channel) |
| `GET /api/v10/channels/:channel_id/threads/archived/public` | [List Public Archived Threads](https://docs.discord.com/developers/resources/channel#list-public-archived-threads) |
| `GET /api/v10/channels/:channel_id/messages` | [Get Channel Messages](https://docs.discord.com/developers/resources/message#get-channel-messages) |
| `POST /api/v10/channels/:channel_id/messages` | [Create Message](https://docs.discord.com/developers/resources/message#create-message) |
| `GET /api/v10/channels/:channel_id/messages/:message_id` | [Get Channel Message](https://docs.discord.com/developers/resources/message#get-channel-message) |

IDs are numeric [snowflakes](https://docs.discord.com/developers/reference#snowflakes).
This keeps literal paths like `messages/pins` out of `:message_id`.
The usage notes give read and send examples with `CHANNEL_ID` to replace;
the runnable example needs no ID. Discord can withhold message fields without
the [Message Content intent](https://docs.discord.com/developers/events/gateway#message-content-intent).

Sending a message is the only write. Channel IDs can also address accessible
threads and existing DMs. The connector cannot open DMs, edit or delete
messages, create threads, change channels, leave servers or manage members,
roles, users, bot settings, applications, webhooks, keys or billing. Those
operations go beyond reading conversations and posting replies. OAuth2 and
client secrets use different authentication; Discord's WebSocket Gateway
is outside this REST origin.

### Probe

`GET /api/v10/users/@me` reads just the bot's own [User object](https://docs.discord.com/developers/resources/user#user-object).
It needs no server membership or channel permissions, has no side effects
and costs one rate-limited request with no per-call fee. The probe requires
non-empty `id` and `username` strings and no `message` error field. Discord
marks `bot` optional. A 401 already means `invalid_api_key`.

## Verification

On 2026-12-14 `BOGUS=not-a-real-key node scripts/probe.mjs discord --key-env BOGUS`
returned HTTP 401, classified `invalid_api_key`. Curl with the same made-up
token returned HTTP 401 `{"message":"401: Unauthorized","code":0}` on all
nine method/path pairs. The probe has not been run with a real bot token;
the assertions follow the documented response. No fixture was recorded.
`node scripts/check-connectors.mjs discord` and the AJV schema check pass.

## Icons

Both files use the [Simple Icons Discord path](https://cdn.jsdelivr.net/npm/simple-icons@v15/icons/discord.svg)
(simple-icons 15.22.0), in Discord blurple `#5865F2` for `icon.svg` and
`currentColor` for `mark.svg`. Simple Icons lists Discord's
[branding page](https://discord.com/branding) as the source and records no
licence for this icon. The Discord logo is a trademark, used to identify the
service; no licence claimed.
