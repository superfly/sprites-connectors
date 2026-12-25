# Cloudflare Workers AI

Discover models, run inference, convert files to Markdown and manage
fine-tuned adapters. Use a separate user API token limited to the intended
Cloudflare account. The only shared operation with other Cloudflare
connectors is verification of the supplied token.

## Choose permissions and billing

- [Workers AI Read](https://developers.cloudflare.com/ai-gateway/usage/rest-api/#authentication)
  can run billable inference. The [Workers AI setup guide](https://developers.cloudflare.com/workers-ai/get-started/rest-api/)
  describes a broader template. Add Workers AI Edit only for operations
  that need it, including creating, uploading and deleting adapters.
  Metadata-only permissions are useful for discovery.
- For gateway-only inference, Cloudflare also documents Individual AI
  Gateway Run with an explicit `cf-aig-gateway-id`. This need not grant
  catalog, fine-tune or conversion access. Find the
  [account ID](https://developers.cloudflare.com/fundamentals/account/find-account-and-zone-ids/)
  and substitute it in the examples. Keep the token outside the Sprite.
- [Workers AI usage](https://developers.cloudflare.com/workers-ai/platform/pricing/)
  consumes the account's allocation and can incur overages. Some models
  require paid access. A gateway can use prepaid credits instead. Most
  [file conversions](https://developers.cloudflare.com/workers-ai/features/markdown-conversion/)
  are free, but a conversion that runs models can consume the allocation.
- The [shared inference endpoints](https://developers.cloudflare.com/ai-gateway/usage/rest-api/)
  can also send data to third-party models and spend AI Gateway credits.
  Messages is for compatible third-party models. A Sprite controls model
  choice, tools, input, provider options (including `extraHeaders`) and
  background callback URLs in the body. Provider tools can include search.
  Gateway logs may retain prompts and outputs. Restrict access accordingly.

## Using the API

The [public catalog](https://developers.cloudflare.com/ai/models/) and
account catalog expose published models, examples and schemas. Their route
links below point to the corresponding paths in Cloudflare's
[OpenAPI document](https://github.com/cloudflare/api-schemas/blob/194ec6f335455631b89ae8d33a1ceb991831076b/openapi.json). A model can support inference without
having a public schema. For native models, also try `/models/search` and
`/models/schema?model=…` under the account's AI path. Check the model's
own input schema before submitting a request. For example, the
[Gemma schema](https://developers.cloudflare.com/workers-ai/models/gemma-4-26b-a4b-it/)
covers tool calls and the
[embedding schema](https://developers.cloudflare.com/workers-ai/models/bge-large-en-v1.5/)
includes a separate batch format.

Use `/accounts/:account_id/ai` as the prefix for this table.

| Task | Request |
| --- | --- |
| Native JSON or binary inference | POST inputs directly to `/run/@cf/AUTHOR/MODEL`. The connector also recognizes the `@hf` form for compatible models. |
| Model in the body | POST `model`, `input` and optional `options` to `/run`. Use this form for provider IDs outside the native namespaces. |
| OpenAI-compatible clients | Use `/v1/chat/completions`, `/v1/embeddings` or `/v1/responses` with a compatible model. |
| Anthropic-compatible clients | Use `/v1/messages` with a supported third-party model. |
| [Asynchronous batches](https://developers.cloudflare.com/workers-ai/features/batch-api/rest-api/) | POST `requests` to the model with `?queueRequest=true`, then POST `request_id` to the same URL. |
| [Markdown](https://developers.cloudflare.com/workers-ai/features/markdown-conversion/usage/rest-api/) | POST multipart `files` and optional `conversionOptions`. |
| [LoRA](https://developers.cloudflare.com/workers-ai/features/fine-tunes/loras/) | Create a record, upload one file per request, then pass `lora` to the matching model. |

### Sending files

Set `GATEWAY` to the connection URL without a final slash. These commands
send local files to Cloudflare. The first two requests convert a document
and [transcribe speech](https://developers.cloudflare.com/workers-ai/models/whisper/),
which can consume usage. The loop uploads both files to an existing
fine-tune. Inspect each conversion result for a `format` of `error`.

```sh
AI="$GATEWAY/accounts/$ACCOUNT_ID/ai"
curl -fS "$AI/tomarkdown" -F 'files=@report.pdf'
curl -fS "$AI/run/@cf/openai/whisper" -H 'cf-aig-gateway-id: default' \
  -H 'Content-Type: application/octet-stream' --data-binary @recording.wav
for file in adapter_config.json adapter_model.safetensors; do
  curl -fS "$AI/finetunes/$FINETUNE_ID/finetune-assets" \
    -F "file_name=$file" -F "file=@$file"
done
```

Cloudflare documents both spellings of the asset upload path, with and
without a final slash. File names and model segments can contain letters,
digits, underscores, dots and hyphens. Larger files must fit both services'
request limits. The model determines whether to expect JSON, binary data
or an event stream. The examples send `cf-aig-gateway-id: default` for
inference. Select an existing gateway allowed by your token.

### Gateway behavior

The optional [request headers](https://developers.cloudflare.com/ai-gateway/usage/rest-api/)
select a gateway, skip cache or set its TTL, control timeouts and retries,
and attach metadata. Increasing retry counts can increase spend. Avoid
private values in metadata. When present, use the
[request, event and log IDs](https://developers.cloudflare.com/changelog/post/2026-10-08-uuidv7-log-ids/)
to correlate errors with gateway logs.

The header list omits custom cache keys, logging overrides and provider
credentials. The connector excludes the generic proxy, gateway settings,
key and log management, WebSockets and the dedicated `/ai/websearch`
operation. It cannot filter provider options, tool calls or model choices
inside JSON.

## API references

All paths are relative to `https://api.cloudflare.com/client/v4`. Append the paths below
to the Sprites gateway URL, without adding `/client/v4` again. Each method
links to its Cloudflare documentation.

### Token check

| Path | Methods and API references |
| --- | --- |
| `/user/tokens/verify` | [GET](https://developers.cloudflare.com/api/user/tokens/methods/verify/) |

### Model discovery

| Path | Methods and API references |
| --- | --- |
| `/accounts/:account_id/ai/authors/search` | [GET](https://developers.cloudflare.com/api/ai/authors/methods/list/) |
| `/accounts/:account_id/ai/tasks/search` | [GET](https://developers.cloudflare.com/api/ai/tasks/methods/list/) |
| `/accounts/:account_id/ai/models/search` | [GET](https://developers.cloudflare.com/api/ai/models/methods/list/) |
| `/accounts/:account_id/ai/models/schema` | [GET](https://developers.cloudflare.com/api/ai/methods/get-model-schema/) |

### Account and public catalogs

| Path | Methods and API references |
| --- | --- |
| `/accounts/:account_id/ai/models` | [GET](https://github.com/cloudflare/api-schemas/blob/194ec6f335455631b89ae8d33a1ceb991831076b/openapi.json#L89249) |
| `/accounts/:account_id/ai/models/@cf/:author/:name` | [GET](https://github.com/cloudflare/api-schemas/blob/194ec6f335455631b89ae8d33a1ceb991831076b/openapi.json#L89346) |
| `/accounts/:account_id/ai/models/@cf/:author/:name/schema` | [GET](https://github.com/cloudflare/api-schemas/blob/194ec6f335455631b89ae8d33a1ceb991831076b/openapi.json#L89419) |
| `/accounts/:account_id/ai/models/:author/:name` | [GET](https://github.com/cloudflare/api-schemas/blob/194ec6f335455631b89ae8d33a1ceb991831076b/openapi.json#L89915) |
| `/accounts/:account_id/ai/models/:author/:name/schema` | [GET](https://github.com/cloudflare/api-schemas/blob/194ec6f335455631b89ae8d33a1ceb991831076b/openapi.json#L89988) |
| `/ai/catalog/models` | [GET](https://github.com/cloudflare/api-schemas/blob/194ec6f335455631b89ae8d33a1ceb991831076b/openapi.json#L471878) |
| `/ai/catalog/models/@cf/:author/:name` | [GET](https://github.com/cloudflare/api-schemas/blob/194ec6f335455631b89ae8d33a1ceb991831076b/openapi.json#L471950) |
| `/ai/catalog/models/@cf/:author/:name/schema` | [GET](https://github.com/cloudflare/api-schemas/blob/194ec6f335455631b89ae8d33a1ceb991831076b/openapi.json#L471998) |
| `/ai/catalog/models/:author/:name` | [GET](https://github.com/cloudflare/api-schemas/blob/194ec6f335455631b89ae8d33a1ceb991831076b/openapi.json#L472046) |
| `/ai/catalog/models/:author/:name/schema` | [GET](https://github.com/cloudflare/api-schemas/blob/194ec6f335455631b89ae8d33a1ceb991831076b/openapi.json#L472094) |

### Inference

| Path | Methods and API references |
| --- | --- |
| `/accounts/:account_id/ai/run` | [POST](https://developers.cloudflare.com/api/ai/methods/run/) |
| `/accounts/:account_id/ai/run/@cf/:author/:model` | [POST](https://developers.cloudflare.com/api/ai/methods/run-model/) |
| `/accounts/:account_id/ai/run/@hf/:author/:model` | [POST](https://developers.cloudflare.com/workers-ai/features/fine-tunes/public-loras/) |
| `/accounts/:account_id/ai/v1/chat/completions` | [POST](https://developers.cloudflare.com/workers-ai/configuration/open-ai-compatibility/) |
| `/accounts/:account_id/ai/v1/embeddings` | [POST](https://developers.cloudflare.com/workers-ai/configuration/open-ai-compatibility/) |
| `/accounts/:account_id/ai/v1/responses` | [POST](https://developers.cloudflare.com/workers-ai/configuration/open-ai-compatibility/) |
| `/accounts/:account_id/ai/v1/messages` | [POST](https://developers.cloudflare.com/ai-gateway/usage/rest-api/) |

### Markdown conversion

| Path | Methods and API references |
| --- | --- |
| `/accounts/:account_id/ai/tomarkdown/supported` | [GET](https://developers.cloudflare.com/api/ai/methods/list-markdown-supported-formats/) |
| `/accounts/:account_id/ai/tomarkdown` | [POST](https://developers.cloudflare.com/api/ai/methods/to-markdown/) |

### Fine-tunes

| Path | Methods and API references |
| --- | --- |
| `/accounts/:account_id/ai/finetunes` | [GET](https://developers.cloudflare.com/api/ai/finetunes/methods/list/) · [POST](https://developers.cloudflare.com/api/ai/finetunes/methods/create/) |
| `/accounts/:account_id/ai/finetunes/public` | [GET](https://developers.cloudflare.com/api/ai/finetunes/public/methods/list/) |
| `/accounts/:account_id/ai/finetunes/:finetune_id` | [DELETE](https://developers.cloudflare.com/api/ai/finetunes/methods/delete/) |
| `/accounts/:account_id/ai/finetunes/:finetune_id/finetune-assets` | [POST](https://developers.cloudflare.com/api/ai/finetunes/assets/methods/create/) |
| `/accounts/:account_id/ai/finetunes/:finetune_id/finetune-assets/:file_name` | [GET](https://developers.cloudflare.com/api/ai/finetunes/assets/methods/download/) |
| `/accounts/:account_id/ai/finetunes/:finetune_id/finetune-assets/` | [POST](https://developers.cloudflare.com/workers-ai/features/fine-tunes/loras/) |

## Verification

Use a dedicated [user API token](https://developers.cloudflare.com/fundamentals/api/get-started/create-token/)
restricted to the resources you intend to share. The gateway sends it as a
bearer token. [Account tokens](https://developers.cloudflare.com/fundamentals/api/get-started/account-owned-tokens/)
need an account ID to verify, which the fixed probe cannot supply.

With the secret already in the environment, run

```sh
node scripts/check-connectors.mjs cloudflare_workers_ai
npx --yes ajv-cli@5 validate --spec=draft2020 --strict=false -s v1/schema.json -d connectors/cloudflare_workers_ai/connector.json
node scripts/probe.mjs cloudflare_workers_ai --key-env CLOUDFLARE_API_TOKEN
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

The processor and sparkle is original artwork for this connector, released under
[CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/). The mark
uses the same geometry in `currentColor`. No vendor logo is included.
[Cloudflare's guidelines](https://www.cloudflare.com/trademark/) require
written permission for logo use. Cloudflare and Cloudflare Workers are
trademarks of Cloudflare, Inc. This community connector is unaffiliated.
