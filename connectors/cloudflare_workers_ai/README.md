# Cloudflare Workers AI

Discover models, inspect input and output schemas and run native Workers AI
models. The only POST route puts the complete `@cf/author/model` ID in the
URL. It accepts the selected model's inputs directly.

## Permissions and costs

1. Create a dedicated user API token for the intended
   [Cloudflare account](https://developers.cloudflare.com/fundamentals/account/find-account-and-zone-ids/).
   The [native inference endpoint](https://developers.cloudflare.com/api/ai/methods/run-model/)
   accepts **Workers AI Read**. This permission can incur charges.
2. For discovery alone, **Workers AI Metadata Read** is sufficient for
   [model search](https://developers.cloudflare.com/api/ai/models/methods/list/)
   and [schema lookup](https://developers.cloudflare.com/api/ai/methods/get-model-schema/).
   Token verification does not test these permissions.
3. Check [Workers AI pricing](https://developers.cloudflare.com/workers-ai/platform/pricing/)
   before inference. Requests consume the account's allocation and can
   incur overages. Some models require a paid billing method. The connector
   cannot enforce a budget or restrict a token to one model.

## Discover and run models

Use `/accounts/ACCOUNT_ID/ai/models/search` for native models. The public
and account catalogs may include other providers and omit some native
models. Only `@cf` model paths are accepted for inference. The catalog links
below refer to the corresponding operations in Cloudflare's
[OpenAPI document](https://github.com/cloudflare/api-schemas/blob/af8642a19274fa0433c04b412c1144eb6d77ba13/openapi.json).

Set `GATEWAY` to the connection URL without a trailing slash and `ACCOUNT_ID`
to the target account. The first request reads the schema. The second
**runs a model and can incur charges**.

```sh
AI="$GATEWAY/accounts/$ACCOUNT_ID/ai"
MODEL='@cf/google/gemma-4-26b-a4b-it'
curl -fsS --get "$AI/models/schema" --data-urlencode "model=$MODEL"
curl -fsS "$AI/run/$MODEL" --json '{"prompt":"What is an ETag?","max_tokens":64}'
```

- Keep slashes literal in a model path. URL-encode the model ID when
  passing it as a query parameter. A model may support native inference
  even if it has no public catalog entry.
- Use the [model's input schema](https://developers.cloudflare.com/workers-ai/models/).
  For example, [Gemma](https://developers.cloudflare.com/workers-ai/models/gemma-4-26b-a4b-it/)
  accepts a prompt or messages. The [embedding model](https://developers.cloudflare.com/workers-ai/models/bge-large-en-v1.5/)
  in the examples accepts `text`. For streaming models use `curl -N`.
- For [asynchronous batches](https://developers.cloudflare.com/workers-ai/features/batch-api/rest-api/),
  submit `requests` with `?queueRequest=true`. Poll the same model URL
  using `request_id`. Avoid resubmitting a job after a timeout.

## Scope

The connector forwards no additional request headers. It excludes the
[shared inference route](https://developers.cloudflare.com/api/ai/methods/run/),
where a body can select a third-party provider and supply provider headers.
Compatibility APIs, other model namespaces, fine-tunes and their assets,
file conversion, Web Search and gateway administration are also excluded.

Cloudflare processes model inputs. Review its
[data usage guidance](https://developers.cloudflare.com/workers-ai/platform/data-usage/)
before sending private content. The connector controls methods and paths.
It does not inspect model inputs or execute functions suggested by a model.

## API references

All paths are relative to `https://api.cloudflare.com/client/v4`. Append them
to the Sprites gateway URL without repeating `/client/v4`.

### Token check

| Path | Method and API reference |
| --- | --- |
| `/user/tokens/verify` | [GET](https://developers.cloudflare.com/api/user/tokens/methods/verify/) |

### Model discovery

| Path | Method and API reference |
| --- | --- |
| `/accounts/:account_id/ai/authors/search` | [GET](https://developers.cloudflare.com/api/ai/authors/methods/list/) |
| `/accounts/:account_id/ai/tasks/search` | [GET](https://developers.cloudflare.com/api/ai/tasks/methods/list/) |
| `/accounts/:account_id/ai/models/search` | [GET](https://developers.cloudflare.com/api/ai/models/methods/list/) |
| `/accounts/:account_id/ai/models/schema` | [GET](https://developers.cloudflare.com/api/ai/methods/get-model-schema/) |

### Account and public catalogs

| Path | Method and API reference |
| --- | --- |
| `/accounts/:account_id/ai/models` | [GET](https://github.com/cloudflare/api-schemas/blob/af8642a19274fa0433c04b412c1144eb6d77ba13/openapi.json#L89249) |
| `/accounts/:account_id/ai/models/@cf/:author/:name` | [GET](https://github.com/cloudflare/api-schemas/blob/af8642a19274fa0433c04b412c1144eb6d77ba13/openapi.json#L89346) |
| `/accounts/:account_id/ai/models/@cf/:author/:name/schema` | [GET](https://github.com/cloudflare/api-schemas/blob/af8642a19274fa0433c04b412c1144eb6d77ba13/openapi.json#L89419) |
| `/ai/catalog/models` | [GET](https://github.com/cloudflare/api-schemas/blob/af8642a19274fa0433c04b412c1144eb6d77ba13/openapi.json#L471902) |
| `/ai/catalog/models/@cf/:author/:name` | [GET](https://github.com/cloudflare/api-schemas/blob/af8642a19274fa0433c04b412c1144eb6d77ba13/openapi.json#L471974) |
| `/ai/catalog/models/@cf/:author/:name/schema` | [GET](https://github.com/cloudflare/api-schemas/blob/af8642a19274fa0433c04b412c1144eb6d77ba13/openapi.json#L472022) |

### Native inference

| Path | Method and API reference |
| --- | --- |
| `/accounts/:account_id/ai/run/@cf/:author/:model` | [POST](https://developers.cloudflare.com/api/ai/methods/run-model/) |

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

The cloud logo comes from the navigation header of the
[Cloudflare press kit](https://www.cloudflare.com/press/press-kit/).
`icon.svg` uses the two original paths and colors. `mark.svg` uses the
same paths in `currentColor`.

The logo belongs to Cloudflare, Inc. This community connector is unaffiliated.
[Cloudflare's trademark guidelines](https://www.cloudflare.com/trademark/)
require written permission for logo use. No separate redistribution
license or written permission has been verified. Confirm permission
before shipping these icons.
