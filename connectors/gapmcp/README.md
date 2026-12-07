# GapMCP

Community submission (`owner: community`), not submitted by GapMCP.

## Docs

- Connecting and auth: https://www.gapmcp.com/docs. GapMCP is one remote MCP
  server at `https://gapmcp.com/mcp`. Clients that cannot sign in with MCP
  OAuth either use a key URL from the dashboard (https://www.gapmcp.com/app),
  `https://gapmcp.com/mcp/gap_...`, or send `Authorization: Bearer gap_...`.
  This connector uses the bearer form. The key-in-path URL is not forwarded,
  and OAuth (https://gapmcp.com/.well-known/oauth-protected-resource) is out
  of scope.
- Tools and events: the same docs page lists every tool and the events of the
  MCP events extension (`io.modelcontextprotocol/events`: `events/list`,
  `events/poll`, `events/stream`, `events/subscribe`), plus
  `events_recent` for clients without the extension. The docs page lists
  actions such as `account_status` as if each were a tool, but the server
  card (https://gapmcp.com/.well-known/mcp/server-card.json, checked
  2026-12-07) has 15 tools that each take an `action` argument: `account`
  (`account_status`, `events_recent`), `email`, `sms_fax`, `postal_mail`,
  `web`, `payments` and so on. The examples follow the server card. Without a
  key, `tools/list` itself could not be checked.
- Prices: https://www.gapmcp.com/pricing. 1 credit = 1 US cent. Texts, faxes,
  fax numbers, paper mail and domains spend credits; the rest is free within
  daily limits. The pricing page leaves out `form_from_pdf`, which the docs
  and the server card price at 10 credits.

## Routes

`POST /mcp` and `DELETE /mcp` only: MCP Streamable HTTP requests and ending a
session. Observed on 2026-12-07: `GET /mcp` answers 405 `Use POST for MCP
requests.` with `allow: POST, OPTIONS, DELETE`, even with a made-up key, so
GapMCP offers no standalone GET stream and `GET` is not listed. For the same
reason `last-event-id` (used to resume that GET stream) is not forwarded.

Because the gateway matches paths, not JSON-RPC methods, every MCP tool is
reachable once `POST /mcp` is allowed. The Scope and Shared account notices
say so.

Headers forwarded to GapMCP: `accept` (Streamable HTTP clients must send
`application/json, text/event-stream`), `mcp-session-id`,
`mcp-protocol-version`, `mcp-method` and `mcp-name`. Headers forwarded back:
`mcp-session-id`, `mcp-protocol-version` and `retry-after`.

GapMCP's server card (https://gapmcp.com/.well-known/mcp/server-card.json)
advertises protocol `2026-07-28`. In that revision
(https://modelcontextprotocol.io/specification/2026-07-28/basic/transports/streamable-http)
clients send `Mcp-Method` on every request and `Mcp-Name` on `tools/call`,
`resources/read` and `prompts/get`, and the events extension
(https://modelcontextprotocol.io/seps/3415-events-extension) requires
`Mcp-Name` on `events/poll`, `events/stream` and `events/subscribe`. A server
must answer 400 `HeaderMismatch` (-32020) when they are missing, and a client
that gets that error does not fall back to `initialize`, so both are
forwarded. `Mcp-Param-*` headers are named per tool and cannot be listed;
none of the tools on the server card declares `x-mcp-header`, so none is
needed today. Session ids (`mcp-session-id`, `DELETE /mcp`) are kept for
clients on the `initialize` era (`2025-03-26` to `2025-11-25`).

`www-authenticate` is not forwarded back. GapMCP's 401 carries
`www-authenticate: Bearer resource_metadata=...`, which would send an MCP
client on the Sprite into GapMCP's OAuth flow instead of reporting that the
saved key is wrong.

## Probe

`POST /mcp` with a JSON-RPC `initialize` request. It runs no tool and costs
nothing. It asserts `jsonrpc` is `"2.0"`, `result.protocolVersion` is text,
`result.serverInfo` and `result.capabilities` are objects, and `error` is
absent, so a JSON-RPC error wrapped in a 200 fails.

`test_request_headers` sends `accept: application/json` so that GapMCP
answers with a JSON body rather than a server-sent event stream, which the
probe cannot read.

- A made-up key, no key, and either `accept` value got HTTP 401
  `{"jsonrpc":"2.0","id":null,"error":{"code":-32001,"message":"Missing or wrong GapMCP key. ..."}}`
  with `content-type: application/json` on 2026-12-07.
  `scripts/probe.mjs` classifies it `invalid_api_key`.
- **Not run with a real key.** Open question: whether GapMCP answers
  `initialize` with JSON when `accept` is only `application/json`. Some MCP
  servers refuse that with 406, and others answer with `text/event-stream`
  anyway. If either happens, the probe cannot be expressed in the manifest
  and needs a hook in sprites-api.
