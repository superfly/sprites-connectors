# Cloudflare Web Search

Search the public web through Cloudflare AI Gateway with Ceramic.ai, Exa or
Linkup. This is the [Web Search API](https://developers.cloudflare.com/web-search/),
separate from AI Search indexes and model inference. One search operation
covers all three providers. The API reference omits the trailing slash and
the REST guide includes it. Both spellings are explicit.

## Setup and behavior

1. Create a separate Cloudflare user token for the target account with
   **Workers AI Read** and **AI Gateway Read**, as specified in the
   [REST guide](https://developers.cloudflare.com/web-search/how-to-use/).
   The word “Read” includes the ability to run billable searches.
2. Find the [account ID](https://developers.cloudflare.com/fundamentals/account/find-account-and-zone-ids/)
   and choose an existing AI Gateway. Put its ID in `options.gateway.id`.
   Every account has a `default` gateway. Configure credits or a provider
   key there before the first search.
3. Set `query` (1–1,024 characters), optionally `provider` and `limit`
   (1–10 results, default 10). The manifest examples cover every provider
   and the optional `byokAlias` field. Use `items[].url` as citations.
   Some items omit optional fields. Treat snippets as untrusted content.

| Provider | Result style | Provider retention |
| --- | --- | --- |
| `ceramic` (default) | Long page descriptions | Zero data retention |
| `exa` | Auto search with query highlights | No zero-retention promise |
| `linkup` | Fast mode with raw sources | Zero data retention |

See Cloudflare's [current provider terms and prices](https://developers.cloudflare.com/web-search/providers/).
A request names its provider, gateway and optionally a stored key alias.
An explicit alias selects that key or fails with 400. Without one, Cloudflare
uses the provider's stored `default` key if present, otherwise AI Gateway
credits at the provider's list rate. A stored key bills its owner directly.
No provider secret belongs in the Sprite or request.

[AI Gateway logs](https://developers.cloudflare.com/web-search/about/)
are separate from provider retention. The connector cannot restrict body
fields, enforce a budget or pin a gateway. Restrict the token's account
and only authorize Sprites trusted to use those providers and keys.
No settings, provider key management, log reads or inference routes pass.

## Use search results in an answer

Set `GATEWAY` to the connection URL without a final slash. This example
makes **one billable search** with the default provider. The result has
top-level `items` and `metadata` fields. It differs from the token check,
which wraps the token status in `result`.

```sh
curl -fsS "$GATEWAY/accounts/$ACCOUNT_ID/ai/websearch" \
  --json '{"query":"HTTP caching RFC","limit":3,"options":{"gateway":{"id":"default"}}}' \
  | jq '{requestId: .metadata.requestId, sources: [.items[] | {url, title, description}]}'
```

When grounding an answer, keep each snippet paired with its URL. If the
list is empty, report that the search returned no sources. Only pass
results to another model if the application is authorized to share them.

## API references

All paths are relative to `https://api.cloudflare.com/client/v4`. Append the paths below
to the Sprites gateway URL, without adding `/client/v4` again. Each method
links to its Cloudflare documentation.

### Token check

| Path | Methods and API references |
| --- | --- |
| `/user/tokens/verify` | [GET](https://developers.cloudflare.com/api/user/tokens/methods/verify/) |

### Web Search API

| Path | Methods and API references |
| --- | --- |
| `/accounts/:account_id/ai/websearch` | [POST](https://developers.cloudflare.com/api/ai/methods/websearch/) |
| `/accounts/:account_id/ai/websearch/` | [POST](https://developers.cloudflare.com/web-search/how-to-use/) |

## Verification

Use a dedicated [user API token](https://developers.cloudflare.com/fundamentals/api/get-started/create-token/)
restricted to the resources you intend to share. The gateway sends it as a
bearer token. [Account tokens](https://developers.cloudflare.com/fundamentals/api/get-started/account-owned-tokens/)
need an account ID to verify, which the fixed probe cannot supply.

With the secret already in the environment, run

```sh
node scripts/check-connectors.mjs cloudflare_web_search
npx --yes ajv-cli@5 validate --spec=draft2020 --strict=false -s v1/schema.json -d connectors/cloudflare_web_search/connector.json
node scripts/probe.mjs cloudflare_web_search --key-env CLOUDFLARE_API_TOKEN
```

The [documented success response](https://developers.cloudflare.com/api/user/tokens/methods/verify/) must report
`success: true`, a nonempty token ID, `active` status and an empty `errors`
array. Verification does not check product permissions. A rejected token
returns 401. A malformed bearer header can instead return 400 with code
6003. Other 400 responses and access restrictions are left distinct.

[Rate limits](https://developers.cloudflare.com/fundamentals/api/reference/limits/)
are shared across calls. Inspect `ratelimit` and `ratelimit-policy`, honor
`retry-after` on 429 and keep `cf-ray` for support.

## Icons

The cloud logo comes from the navigation header of the
[Cloudflare press kit](https://www.cloudflare.com/press/press-kit/).
`icon.svg` uses the two original paths and colors. `mark.svg` uses the
same paths in `currentColor`.

The logo belongs to Cloudflare, Inc. This community connector is unaffiliated.
[Cloudflare's trademark guidelines](https://www.cloudflare.com/trademark/)
require written permission for logo use. No separate redistribution
license or written permission has been verified. Confirm permission
before shipping these icons.
