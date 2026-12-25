# Cloudflare

Manage Cloudflare zones and applications from a Sprite. The connector
covers DNS, cache, TLS settings, rulesets, Workers, Pages, storage, queues,
workflows and observability. The token you choose determines which of
these operations are available. Use separate connections for unrelated
jobs. For example, a DNS inventory tool only needs DNS Read on its zone
if you already know the zone ID.

## Start with one job

1. In Cloudflare, go to **User settings → API credentials → API tokens**.
   Create a custom token with the smallest set of
   [permissions](https://developers.cloudflare.com/fundamentals/api/reference/permissions/)
   for one task. Limit it to specific resources where Cloudflare supports
   that. Grant write access only when the Sprite should make changes.
2. Copy the [zone or account ID](https://developers.cloudflare.com/fundamentals/account/find-account-and-zone-ids/).
   The token check does not discover either. With Zone Read you can also
   list visible zones. Account administration is outside this connector.
3. Save the token in Sprites. Start with a read from the examples and
   confirm the target before writing. A successful check only establishes
   that the token is active. A product can still reject it.

| Task | Starting permissions | What to check |
| --- | --- | --- |
| Inspect a zone | Zone Read, DNS Read or Zone Settings Read as needed | DNS Write changes records. Cache Purge can invalidate an entire zone. Ruleset permissions depend on the phase. |
| Review a Worker | Workers Scripts Read, or metadata access for inventory | Use individual Worker permissions where available. Route changes have separate Workers Routes permissions. |
| Inspect a build or Pages deployment | Workers CI Read or Pages Read | Code, source maps, plain environment values and logs may contain private data. |
| Read stored data | Workers KV Storage Read, Workers R2 Storage Read, D1 Read or Vectorize Read | Prefer bucket-specific item access for R2 objects. Durable Object SQL queries require write permissions even for a SELECT. |
| Inspect background work | Queues Read or Workers Scripts Read for Workflows | Messages and instance inputs or outputs can contain customer data. |
| Analyze events | Workers Observability Read or Account Analytics Read for Analytics Engine | Limit time ranges, rows and exported data. |

### Before granting write access

- **Application access follows deployments.** A Sprite able to deploy code
  can run it with [Worker bindings and secrets](https://developers.cloudflare.com/workers/configuration/secrets/).
  Deployment bodies can configure bindings, variables and external
  destinations. Scope the token to an isolated test environment first.
- **Writes can affect production.** DNS, rulesets and TLS changes affect
  traffic. A deployment or rollback can publish code immediately. R2
  domains can make objects public. SQL, restores, retention rules, queue
  purges and deletes can overwrite or destroy data. A
  [Worker rollback](https://developers.cloudflare.com/workers/versions-and-deployments/)
  does not reverse storage changes.
- **Usage can cost money.** Token checks do not run workloads. Reads,
  writes, storage, builds, logs, execution and increased origin traffic can
  incur costs. See [Workers](https://developers.cloudflare.com/workers/platform/pricing/),
  [Pages](https://developers.cloudflare.com/pages/functions/pricing/),
  [KV](https://developers.cloudflare.com/kv/platform/pricing/),
  [R2](https://developers.cloudflare.com/r2/pricing/),
  [D1](https://developers.cloudflare.com/d1/platform/pricing/),
  [Queues](https://developers.cloudflare.com/queues/platform/pricing/),
  [Workflows](https://developers.cloudflare.com/workflows/reference/pricing/)
  and [Vectorize](https://developers.cloudflare.com/vectorize/platform/pricing/).
  The connector cannot enforce spending caps or inspect request bodies.

## Common workflows

- **DNS and cache.** Start with a filtered list or export. For a change,
  use PATCH on one record or POST a batch. Export uses BIND text and
  import uses multipart form data. For a purge, prefer the `files` array
  in the example. Check `success` and `errors` even on a 2xx response.
- **Workers.** The current API uses `/workers/workers/:worker_id`. Read
  a version with `?include=modules` for code, or `?include=modules,sourcemaps`
  for both. Upload a version with `main_module` and base64-encoded
  `modules`. Then use the script name under `/workers/scripts` to deploy
  version IDs with percentages totaling 100. Inspect the active deployment
  after a timeout before retrying. Preview deployments and builds have
  their own identifiers.
- **Storage.** Use the KV bulk APIs for keys with slashes or special
  characters. For R2, use the REST object API with optional jurisdiction,
  storage class and conditional read headers. Send binary values with the
  correct content type. D1 accepts parameterized SQL at `/query` or
  `/raw`. Use Vectorize queries with the same dimensions as the stored vectors.
- **Queues and Workflows.** Peek before pulling. After a pull, acknowledge
  completed messages with their lease IDs or retry them. For Workflows,
  keep the instance ID to inspect steps, send events and change status.
  Keep pagination cursors opaque and reuse the same filters.

For example, set `GATEWAY` to the connection URL without a final slash
and supply IDs for the resources your token can read. These calls inspect
an existing Worker and read a nested R2 object.

```sh
account="$GATEWAY/accounts/$ACCOUNT_ID"
curl -fsS "$account/workers/workers/$WORKER_ID/versions?per_page=5"
curl -fsS "$account/r2/buckets/$BUCKET_NAME/objects/reports/summary.json"
```

## Route boundaries

Each method is listed below. The only trailing wildcard is **inside one
R2 object key**, after a bucket and first key segment. Cloudflare accepts
literal slashes in [object keys](https://developers.cloudflare.com/api/r2/objects/methods/get/).
Use literal separators. Encoded slashes, dot segments and empty interior
segments fail the gateway's path check. Named parameters accept letters,
digits, underscores, dots, hyphens and colons. Use IDs or slugs for names
with other characters. The connector supports the HTTP API, without S3
signing, WebSocket tails or external upload URLs.

The allowlist omits token and secret management, users, memberships,
account administration, billing, subscriptions, certificate purchases,
signed D1 transfers, asset upload sessions, generic proxies and dedicated
AI inference and Web Search routes. Zone updates that can change plans
are excluded. Read-only Workflow settings and concurrency paths reserve
those names so workflow mutations cannot match them. Separate API paths
do not isolate data or services reachable by code you authorize a Sprite
to run.

Cloudflare's [OpenAPI definition](https://github.com/cloudflare/api-schemas/blob/194ec6f335455631b89ae8d33a1ceb991831076b/openapi.json) documents preview
deletion. The other method links use the rendered reference.

## API references

All paths are relative to `https://api.cloudflare.com/client/v4`. Append the paths below
to the Sprites gateway URL, without adding `/client/v4` again. Each method
links to its Cloudflare documentation.

### Token check

| Path | Methods and API references |
| --- | --- |
| `/user/tokens/verify` | [GET](https://developers.cloudflare.com/api/user/tokens/methods/verify/) |

### Zones and DNS

| Path | Methods and API references |
| --- | --- |
| `/zones` | [GET](https://developers.cloudflare.com/api/zones/methods/list/) |
| `/zones/:zone_id` | [GET](https://developers.cloudflare.com/api/zones/methods/get/) |
| `/zones/:zone_id/activation_check` | [PUT](https://developers.cloudflare.com/api/zones/activation-check/methods/activate/) |
| `/zones/:zone_id/dns_records` | [GET](https://developers.cloudflare.com/api/dns/records/methods/list/) · [POST](https://developers.cloudflare.com/api/dns/records/methods/create/) |
| `/zones/:zone_id/dns_records/batch` | [POST](https://developers.cloudflare.com/api/dns/records/methods/bulk-apply/) |
| `/zones/:zone_id/dns_records/export` | [GET](https://developers.cloudflare.com/api/dns/records/methods/export/) |
| `/zones/:zone_id/dns_records/import` | [POST](https://developers.cloudflare.com/api/dns/records/methods/import/) |
| `/zones/:zone_id/dns_records/scan/review` | [GET](https://developers.cloudflare.com/api/dns/records/methods/scan-list/) · [POST](https://developers.cloudflare.com/api/dns/records/methods/scan-review/) |
| `/zones/:zone_id/dns_records/scan/trigger` | [POST](https://developers.cloudflare.com/api/dns/records/methods/scan-trigger/) |
| `/zones/:zone_id/dns_records/usage` | [GET](https://developers.cloudflare.com/api/dns/usage/account/methods/get/) |
| `/zones/:zone_id/dns_records/:dns_record_id` | [GET](https://developers.cloudflare.com/api/dns/records/methods/get/) · [PUT](https://developers.cloudflare.com/api/dns/records/methods/update/) · [PATCH](https://developers.cloudflare.com/api/dns/records/methods/edit/) · [DELETE](https://developers.cloudflare.com/api/dns/records/methods/delete/) |
| `/zones/:zone_id/dns_settings` | [GET](https://developers.cloudflare.com/api/dns/settings/account/methods/get/) · [PATCH](https://developers.cloudflare.com/api/dns/settings/account/methods/edit/) |
| `/zones/:zone_id/dnssec` | [GET](https://developers.cloudflare.com/api/dns/dnssec/methods/get/) · [PATCH](https://developers.cloudflare.com/api/dns/dnssec/methods/edit/) · [DELETE](https://developers.cloudflare.com/api/dns/dnssec/methods/delete/) |
| `/zones/:zone_id/dnssec/zsk` | [GET](https://developers.cloudflare.com/api/dns/dnssec/zsks/methods/list/) |

### Cache and performance

| Path | Methods and API references |
| --- | --- |
| `/zones/:zone_id/purge_cache` | [POST](https://developers.cloudflare.com/api/cache/methods/purge/) |
| `/zones/:zone_id/cache/regional_tiered_cache` | [GET](https://developers.cloudflare.com/api/cache/settings/regional-tiered-cache/methods/get/) · [PATCH](https://developers.cloudflare.com/api/cache/settings/regional-tiered-cache/methods/edit/) |
| `/zones/:zone_id/cache/tiered_cache_smart_topology_enable` | [GET](https://developers.cloudflare.com/api/cache/settings/smart-tiered-cache/methods/get/) · [POST](https://developers.cloudflare.com/api/cache/settings/smart-tiered-cache/methods/create/) · [PATCH](https://developers.cloudflare.com/api/cache/settings/smart-tiered-cache/methods/edit/) · [DELETE](https://developers.cloudflare.com/api/cache/settings/smart-tiered-cache/methods/delete/) |
| `/zones/:zone_id/cache/variants` | [GET](https://developers.cloudflare.com/api/cache/settings/variants/methods/get/) · [PATCH](https://developers.cloudflare.com/api/cache/settings/variants/methods/edit/) · [DELETE](https://developers.cloudflare.com/api/cache/settings/variants/methods/delete/) |
| `/zones/:zone_id/cache/cache_reserve` | [GET](https://developers.cloudflare.com/api/cache/settings/reserve/methods/get/) |
| `/zones/:zone_id/cache/cache_reserve_clear` | [GET](https://developers.cloudflare.com/api/cache/settings/reserve/methods/status/) |
| `/zones/:zone_id/argo/tiered_caching` | [GET](https://developers.cloudflare.com/api/argo/tiered-caching/methods/get/) · [PATCH](https://developers.cloudflare.com/api/argo/tiered-caching/methods/edit/) |
| `/zones/:zone_id/argo/smart_routing` | [GET](https://developers.cloudflare.com/api/argo/smart-routing/methods/get/) |

### Zone settings and TLS

| Path | Methods and API references |
| --- | --- |
| `/zones/:zone_id/settings/always_use_https` | [GET](https://developers.cloudflare.com/api/zones/settings/methods/get/) · [PATCH](https://developers.cloudflare.com/api/zones/settings/methods/edit/) |
| `/zones/:zone_id/settings/automatic_https_rewrites` | [GET](https://developers.cloudflare.com/api/zones/settings/methods/get/) · [PATCH](https://developers.cloudflare.com/api/zones/settings/methods/edit/) |
| `/zones/:zone_id/settings/brotli` | [GET](https://developers.cloudflare.com/api/zones/settings/methods/get/) · [PATCH](https://developers.cloudflare.com/api/zones/settings/methods/edit/) |
| `/zones/:zone_id/settings/browser_cache_ttl` | [GET](https://developers.cloudflare.com/api/zones/settings/methods/get/) · [PATCH](https://developers.cloudflare.com/api/zones/settings/methods/edit/) |
| `/zones/:zone_id/settings/cache_level` | [GET](https://developers.cloudflare.com/api/zones/settings/methods/get/) · [PATCH](https://developers.cloudflare.com/api/zones/settings/methods/edit/) |
| `/zones/:zone_id/settings/development_mode` | [GET](https://developers.cloudflare.com/api/zones/settings/methods/get/) · [PATCH](https://developers.cloudflare.com/api/zones/settings/methods/edit/) |
| `/zones/:zone_id/settings/early_hints` | [GET](https://developers.cloudflare.com/api/zones/settings/methods/get/) · [PATCH](https://developers.cloudflare.com/api/zones/settings/methods/edit/) |
| `/zones/:zone_id/settings/http2` | [GET](https://developers.cloudflare.com/api/zones/settings/methods/get/) · [PATCH](https://developers.cloudflare.com/api/zones/settings/methods/edit/) |
| `/zones/:zone_id/settings/http3` | [GET](https://developers.cloudflare.com/api/zones/settings/methods/get/) · [PATCH](https://developers.cloudflare.com/api/zones/settings/methods/edit/) |
| `/zones/:zone_id/settings/ipv6` | [GET](https://developers.cloudflare.com/api/zones/settings/methods/get/) · [PATCH](https://developers.cloudflare.com/api/zones/settings/methods/edit/) |
| `/zones/:zone_id/settings/min_tls_version` | [GET](https://developers.cloudflare.com/api/zones/settings/methods/get/) · [PATCH](https://developers.cloudflare.com/api/zones/settings/methods/edit/) |
| `/zones/:zone_id/settings/ssl` | [GET](https://developers.cloudflare.com/api/zones/settings/methods/get/) · [PATCH](https://developers.cloudflare.com/api/zones/settings/methods/edit/) |
| `/zones/:zone_id/settings/tls_1_3` | [GET](https://developers.cloudflare.com/api/zones/settings/methods/get/) · [PATCH](https://developers.cloudflare.com/api/zones/settings/methods/edit/) |
| `/zones/:zone_id/settings/websockets` | [GET](https://developers.cloudflare.com/api/zones/settings/methods/get/) · [PATCH](https://developers.cloudflare.com/api/zones/settings/methods/edit/) |
| `/zones/:zone_id/settings/h2_prioritization` | [GET](https://developers.cloudflare.com/api/zones/h2-prioritization/methods/get/) · [PATCH](https://developers.cloudflare.com/api/zones/h2-prioritization/methods/edit/) |
| `/zones/:zone_id/settings/origin_h2_max_streams` | [GET](https://developers.cloudflare.com/api/zones/origin-h2-max-streams/methods/get/) · [PATCH](https://developers.cloudflare.com/api/zones/origin-h2-max-streams/methods/edit/) |
| `/zones/:zone_id/settings/origin_max_http_version` | [GET](https://developers.cloudflare.com/api/zones/origin-max-http-version/methods/get/) · [PATCH](https://developers.cloudflare.com/api/zones/origin-max-http-version/methods/edit/) |
| `/zones/:zone_id/settings/speed_brain` | [GET](https://developers.cloudflare.com/api/zones/speed-brain/methods/get/) · [PATCH](https://developers.cloudflare.com/api/zones/speed-brain/methods/edit/) |
| `/zones/:zone_id/settings/ssl_automatic_mode` | [GET](https://developers.cloudflare.com/api/ssl/automatic-upgrader/methods/get/) · [PATCH](https://developers.cloudflare.com/api/ssl/automatic-upgrader/methods/patch/) |
| `/zones/:zone_id/ssl/certificate_packs` | [GET](https://developers.cloudflare.com/api/ssl/certificate-packs/methods/list/) |
| `/zones/:zone_id/ssl/certificate_packs/quota` | [GET](https://developers.cloudflare.com/api/ssl/certificate-packs/quota/methods/get/) |
| `/zones/:zone_id/ssl/certificate_packs/:certificate_pack_id` | [GET](https://developers.cloudflare.com/api/ssl/certificate-packs/methods/get/) |
| `/zones/:zone_id/ssl/universal/settings` | [GET](https://developers.cloudflare.com/api/ssl/universal/settings/methods/get/) |
| `/zones/:zone_id/ssl/verification` | [GET](https://developers.cloudflare.com/api/ssl/verification/methods/get/) |

### Zone rulesets

| Path | Methods and API references |
| --- | --- |
| `/zones/:zone_id/rulesets` | [GET](https://developers.cloudflare.com/api/rulesets/methods/list/) · [POST](https://developers.cloudflare.com/api/rulesets/methods/create/) |
| `/zones/:zone_id/rulesets/phases/:ruleset_phase/entrypoint` | [GET](https://developers.cloudflare.com/api/rulesets/entrypoint/methods/get/) · [PUT](https://developers.cloudflare.com/api/rulesets/entrypoint/methods/replace/) |
| `/zones/:zone_id/rulesets/phases/:ruleset_phase/entrypoint/versions` | [GET](https://developers.cloudflare.com/api/rulesets/entrypoint/versions/methods/list/) |
| `/zones/:zone_id/rulesets/phases/:ruleset_phase/entrypoint/versions/:ruleset_version` | [GET](https://developers.cloudflare.com/api/rulesets/entrypoint/versions/methods/get/) |
| `/zones/:zone_id/rulesets/:ruleset_id` | [GET](https://developers.cloudflare.com/api/rulesets/methods/get/) · [PUT](https://developers.cloudflare.com/api/rulesets/methods/replace/) · [DELETE](https://developers.cloudflare.com/api/rulesets/methods/delete/) |
| `/zones/:zone_id/rulesets/:ruleset_id/rules` | [POST](https://developers.cloudflare.com/api/rulesets/rules/methods/create/) |
| `/zones/:zone_id/rulesets/:ruleset_id/rules/:rule_id` | [PATCH](https://developers.cloudflare.com/api/rulesets/rules/methods/update/) · [DELETE](https://developers.cloudflare.com/api/rulesets/rules/methods/delete/) |
| `/zones/:zone_id/rulesets/:ruleset_id/versions` | [GET](https://developers.cloudflare.com/api/rulesets/versions/methods/list/) |
| `/zones/:zone_id/rulesets/:ruleset_id/versions/:ruleset_version` | [GET](https://developers.cloudflare.com/api/rulesets/versions/methods/get/) · [DELETE](https://developers.cloudflare.com/api/rulesets/versions/methods/delete/) |
| `/zones/:zone_id/rulesets/:ruleset_id/versions/:ruleset_version/by_tag/:rule_tag` | [GET](https://developers.cloudflare.com/api/rulesets/versions/by-tag/methods/get/) |

### Workers, versions and previews

| Path | Methods and API references |
| --- | --- |
| `/accounts/:account_id/workers/workers` | [GET](https://developers.cloudflare.com/api/workers/methods/list/) · [POST](https://developers.cloudflare.com/api/workers/methods/create/) |
| `/accounts/:account_id/workers/workers/:worker_id` | [GET](https://developers.cloudflare.com/api/workers/methods/get/) · [PUT](https://developers.cloudflare.com/api/workers/methods/update/) · [PATCH](https://developers.cloudflare.com/api/workers/methods/edit/) · [DELETE](https://developers.cloudflare.com/api/workers/methods/delete/) |
| `/accounts/:account_id/workers/workers/:worker_id/previews` | [GET](https://developers.cloudflare.com/api/workers/previews/methods/list/) · [POST](https://developers.cloudflare.com/api/workers/previews/methods/create/) |
| `/accounts/:account_id/workers/workers/:worker_id/previews/:preview_id` | [GET](https://developers.cloudflare.com/api/workers/previews/methods/get/) · [PUT](https://developers.cloudflare.com/api/workers/previews/methods/update/) · [PATCH](https://developers.cloudflare.com/api/workers/previews/methods/edit/) · [DELETE](https://github.com/cloudflare/api-schemas/blob/194ec6f335455631b89ae8d33a1ceb991831076b/openapi.json#L455732) |
| `/accounts/:account_id/workers/workers/:worker_id/previews/:preview_id/deployments` | [GET](https://developers.cloudflare.com/api/workers/previews/deployments/methods/list/) · [POST](https://developers.cloudflare.com/api/workers/previews/deployments/methods/create/) |
| `/accounts/:account_id/workers/workers/:worker_id/previews/:preview_id/deployments/latest` | [PATCH](https://developers.cloudflare.com/api/workers/previews/deployments/methods/edit/) |
| `/accounts/:account_id/workers/workers/:worker_id/previews/:preview_id/deployments/:deployment_id` | [GET](https://developers.cloudflare.com/api/workers/previews/deployments/methods/get/) · [DELETE](https://developers.cloudflare.com/api/workers/previews/deployments/methods/delete/) |
| `/accounts/:account_id/workers/workers/:worker_id/versions` | [GET](https://developers.cloudflare.com/api/workers/versions/methods/list/) · [POST](https://developers.cloudflare.com/api/workers/versions/methods/create/) |
| `/accounts/:account_id/workers/workers/:worker_id/versions/latest` | [GET](https://developers.cloudflare.com/api/workers/versions/latest/methods/get/) · [PATCH](https://developers.cloudflare.com/api/workers/versions/latest/methods/edit/) |
| `/accounts/:account_id/workers/workers/:worker_id/versions/:version_id` | [GET](https://developers.cloudflare.com/api/workers/versions/methods/get/) · [DELETE](https://developers.cloudflare.com/api/workers/versions/methods/delete/) |
| `/accounts/:account_id/workers/placement/regions` | [GET](https://developers.cloudflare.com/api/workers/placement/regions/methods/list/) |
| `/accounts/:account_id/workers/scripts-search` | [GET](https://developers.cloudflare.com/api/workers/scripts/methods/search/) |

### Deployments, schedules and routing

| Path | Methods and API references |
| --- | --- |
| `/accounts/:account_id/workers/scripts/:script_name/deployments` | [GET](https://developers.cloudflare.com/api/workers/deployments/methods/list/) · [POST](https://developers.cloudflare.com/api/workers/deployments/methods/create/) |
| `/accounts/:account_id/workers/scripts/:script_name/deployments/:deployment_id` | [GET](https://developers.cloudflare.com/api/workers/deployments/methods/get/) · [DELETE](https://developers.cloudflare.com/api/workers/deployments/methods/delete/) |
| `/accounts/:account_id/workers/scripts/:script_name/schedules` | [GET](https://developers.cloudflare.com/api/workers/scripts/schedules/methods/get/) · [PUT](https://developers.cloudflare.com/api/workers/scripts/schedules/methods/update/) |
| `/accounts/:account_id/workers/domains` | [GET](https://developers.cloudflare.com/api/workers/domains/methods/list/) · [PUT](https://developers.cloudflare.com/api/workers/domains/methods/update/) |
| `/accounts/:account_id/workers/domains/:domain_id` | [GET](https://developers.cloudflare.com/api/workers/domains/methods/get/) · [DELETE](https://developers.cloudflare.com/api/workers/domains/methods/delete/) |
| `/zones/:zone_id/workers/routes` | [GET](https://developers.cloudflare.com/api/workers/routes/methods/list/) · [POST](https://developers.cloudflare.com/api/workers/routes/methods/create/) |
| `/zones/:zone_id/workers/routes/:route_id` | [GET](https://developers.cloudflare.com/api/workers/routes/methods/get/) · [PUT](https://developers.cloudflare.com/api/workers/routes/methods/update/) · [DELETE](https://developers.cloudflare.com/api/workers/routes/methods/delete/) |

### Workers for Platforms

| Path | Methods and API references |
| --- | --- |
| `/accounts/:account_id/workers/dispatch/namespaces` | [GET](https://developers.cloudflare.com/api/workers-for-platforms/dispatch-namespaces/methods/list/) · [POST](https://developers.cloudflare.com/api/workers-for-platforms/dispatch-namespaces/methods/create/) |
| `/accounts/:account_id/workers/dispatch/namespaces/:dispatch_namespace` | [GET](https://developers.cloudflare.com/api/workers-for-platforms/dispatch-namespaces/methods/get/) · [PUT](https://developers.cloudflare.com/api/workers-for-platforms/dispatch-namespaces/methods/update/) · [PATCH](https://developers.cloudflare.com/api/workers-for-platforms/dispatch-namespaces/methods/edit/) · [DELETE](https://developers.cloudflare.com/api/workers-for-platforms/dispatch-namespaces/methods/delete/) |
| `/accounts/:account_id/workers/dispatch/namespaces/:dispatch_namespace/scripts` | [GET](https://developers.cloudflare.com/api/workers-for-platforms/dispatch-namespaces/scripts/methods/list/) |
| `/accounts/:account_id/workers/dispatch/namespaces/:dispatch_namespace/scripts/:script_name` | [GET](https://developers.cloudflare.com/api/workers-for-platforms/dispatch-namespaces/scripts/methods/get/) · [PUT](https://developers.cloudflare.com/api/workers-for-platforms/dispatch-namespaces/scripts/methods/update/) · [DELETE](https://developers.cloudflare.com/api/workers-for-platforms/dispatch-namespaces/scripts/methods/delete/) |
| `/accounts/:account_id/workers/dispatch/namespaces/:dispatch_namespace/scripts/:script_name/content` | [GET](https://developers.cloudflare.com/api/workers-for-platforms/dispatch-namespaces/scripts/content/methods/get/) · [PUT](https://developers.cloudflare.com/api/workers-for-platforms/dispatch-namespaces/scripts/content/methods/update/) |
| `/accounts/:account_id/workers/dispatch/namespaces/:dispatch_namespace/scripts/:script_name/tags` | [GET](https://developers.cloudflare.com/api/workers-for-platforms/dispatch-namespaces/scripts/tags/methods/list/) · [PUT](https://developers.cloudflare.com/api/workers-for-platforms/dispatch-namespaces/scripts/tags/methods/update/) |
| `/accounts/:account_id/workers/dispatch/namespaces/:dispatch_namespace/scripts/:script_name/tags/:tag` | [PUT](https://developers.cloudflare.com/api/workers-for-platforms/dispatch-namespaces/scripts/tags/methods/create/) · [PATCH](https://developers.cloudflare.com/api/workers-for-platforms/dispatch-namespaces/scripts/tags/methods/edit/) · [DELETE](https://developers.cloudflare.com/api/workers-for-platforms/dispatch-namespaces/scripts/tags/methods/delete/) |

### Workers Builds

| Path | Methods and API references |
| --- | --- |
| `/accounts/:account_id/builds/builds` | [GET](https://developers.cloudflare.com/api/builds/versions/methods/get/) |
| `/accounts/:account_id/builds/builds/latest` | [GET](https://developers.cloudflare.com/api/builds/latest/methods/get/) |
| `/accounts/:account_id/builds/builds/:build_uuid` | [GET](https://developers.cloudflare.com/api/builds/methods/get/) |
| `/accounts/:account_id/builds/builds/:build_uuid/cancel` | [PUT](https://developers.cloudflare.com/api/builds/methods/cancel/) |
| `/accounts/:account_id/builds/builds/:build_uuid/logs` | [GET](https://developers.cloudflare.com/api/builds/methods/logs/) |
| `/accounts/:account_id/builds/triggers/:trigger_uuid/builds` | [POST](https://developers.cloudflare.com/api/builds/triggers/methods/create-build/) |
| `/accounts/:account_id/builds/triggers/:trigger_uuid/purge_build_cache` | [POST](https://developers.cloudflare.com/api/builds/triggers/cache/methods/purge/) |
| `/accounts/:account_id/builds/workers/:external_script_id/builds` | [GET](https://developers.cloudflare.com/api/builds/methods/list/) · [POST](https://developers.cloudflare.com/api/builds/methods/create/) |
| `/accounts/:account_id/builds/workers/:external_script_id/triggers` | [GET](https://developers.cloudflare.com/api/builds/triggers/methods/list/) |
| `/accounts/:account_id/builds/workers/:script_tag/builds/:build_uuid/retry` | [POST](https://developers.cloudflare.com/api/builds/methods/retry/) |
| `/accounts/:account_id/builds/workers/:script_tag/previews` | [GET](https://developers.cloudflare.com/api/builds/previews/methods/list/) |
| `/accounts/:account_id/builds/workers/:script_tag/previews/:preview_id/builds` | [GET](https://developers.cloudflare.com/api/builds/previews/methods/list-builds/) · [POST](https://developers.cloudflare.com/api/builds/previews/methods/create-build/) |
| `/accounts/:account_id/builds/workers/:script_tag/purge_build_cache` | [POST](https://developers.cloudflare.com/api/builds/workers/methods/purge-cache/) |

### Workers observability

| Path | Methods and API references |
| --- | --- |
| `/accounts/:account_id/workers/observability/issues` | [GET](https://developers.cloudflare.com/api/observability/issues/methods/list/) |
| `/accounts/:account_id/workers/observability/issues/summary` | [GET](https://developers.cloudflare.com/api/observability/issues/methods/summary/) |
| `/accounts/:account_id/workers/observability/issues/:issueId` | [GET](https://developers.cloudflare.com/api/observability/issues/methods/get/) · [PATCH](https://developers.cloudflare.com/api/observability/issues/methods/update/) |
| `/accounts/:account_id/workers/observability/issues/:issueId/occurrences` | [GET](https://developers.cloudflare.com/api/observability/issues/methods/occurrences/) |
| `/accounts/:account_id/workers/observability/queries` | [GET](https://developers.cloudflare.com/api/observability/queries/methods/list/) · [POST](https://developers.cloudflare.com/api/observability/queries/methods/create/) |
| `/accounts/:account_id/workers/observability/queries/:queryId` | [GET](https://developers.cloudflare.com/api/observability/queries/methods/get/) · [PATCH](https://developers.cloudflare.com/api/observability/queries/methods/edit/) · [DELETE](https://developers.cloudflare.com/api/observability/queries/methods/delete/) |
| `/accounts/:account_id/workers/observability/telemetry/keys` | [POST](https://developers.cloudflare.com/api/observability/telemetry/methods/keys/) |
| `/accounts/:account_id/workers/observability/telemetry/query` | [POST](https://developers.cloudflare.com/api/observability/telemetry/methods/query/) |
| `/accounts/:account_id/workers/observability/telemetry/values` | [POST](https://developers.cloudflare.com/api/observability/telemetry/methods/values/) |
| `/accounts/:account_id/workers/observability/usage` | [GET](https://developers.cloudflare.com/api/observability/methods/usage/) |
| `/accounts/:account_id/workers/observability/issues/automations` | [GET](https://developers.cloudflare.com/api/observability/issues/automations/methods/list/) |

### Pages

| Path | Methods and API references |
| --- | --- |
| `/accounts/:account_id/pages/projects` | [GET](https://developers.cloudflare.com/api/pages/methods/list/) · [POST](https://developers.cloudflare.com/api/pages/methods/create/) |
| `/accounts/:account_id/pages/projects/:project_name` | [GET](https://developers.cloudflare.com/api/pages/methods/get/) · [PATCH](https://developers.cloudflare.com/api/pages/methods/edit/) · [DELETE](https://developers.cloudflare.com/api/pages/methods/delete/) |
| `/accounts/:account_id/pages/projects/:project_name/deployments` | [GET](https://developers.cloudflare.com/api/pages/deployments/methods/list/) · [POST](https://developers.cloudflare.com/api/pages/deployments/methods/create/) |
| `/accounts/:account_id/pages/projects/:project_name/deployments/:deployment_id` | [GET](https://developers.cloudflare.com/api/pages/deployments/methods/get/) · [DELETE](https://developers.cloudflare.com/api/pages/deployments/methods/delete/) |
| `/accounts/:account_id/pages/projects/:project_name/deployments/:deployment_id/history/logs` | [GET](https://developers.cloudflare.com/api/pages/deployments/history/logs/methods/get/) |
| `/accounts/:account_id/pages/projects/:project_name/deployments/:deployment_id/retry` | [POST](https://developers.cloudflare.com/api/pages/deployments/methods/retry/) |
| `/accounts/:account_id/pages/projects/:project_name/deployments/:deployment_id/rollback` | [POST](https://developers.cloudflare.com/api/pages/deployments/methods/rollback/) |
| `/accounts/:account_id/pages/projects/:project_name/domains` | [GET](https://developers.cloudflare.com/api/pages/domains/methods/list/) · [POST](https://developers.cloudflare.com/api/pages/domains/methods/create/) |
| `/accounts/:account_id/pages/projects/:project_name/domains/:domain_name` | [GET](https://developers.cloudflare.com/api/pages/domains/methods/get/) · [PATCH](https://developers.cloudflare.com/api/pages/domains/validation/methods/retry/) · [DELETE](https://developers.cloudflare.com/api/pages/domains/methods/delete/) |
| `/accounts/:account_id/pages/projects/:project_name/purge_build_cache` | [POST](https://developers.cloudflare.com/api/pages/build-cache/methods/purge/) |

### Durable Objects

| Path | Methods and API references |
| --- | --- |
| `/accounts/:account_id/workers/durable_objects/namespaces` | [GET](https://developers.cloudflare.com/api/durable-objects/namespaces/methods/list/) |
| `/accounts/:account_id/workers/durable_objects/namespaces/:id/export` | [GET](https://developers.cloudflare.com/api/durable-objects/namespaces/methods/export/) |
| `/accounts/:account_id/workers/durable_objects/namespaces/:id/objects` | [GET](https://developers.cloudflare.com/api/durable-objects/namespaces/objects/methods/list/) |
| `/accounts/:account_id/workers/durable_objects/namespaces/:id/query/v2` | [POST](https://developers.cloudflare.com/api/durable-objects/namespaces/methods/query/) |

### Workers KV

| Path | Methods and API references |
| --- | --- |
| `/accounts/:account_id/storage/kv/namespaces` | [GET](https://developers.cloudflare.com/api/kv/namespaces/methods/list/) · [POST](https://developers.cloudflare.com/api/kv/namespaces/methods/create/) |
| `/accounts/:account_id/storage/kv/namespaces/:namespace_id` | [GET](https://developers.cloudflare.com/api/kv/namespaces/methods/get/) · [PUT](https://developers.cloudflare.com/api/kv/namespaces/methods/update/) · [DELETE](https://developers.cloudflare.com/api/kv/namespaces/methods/delete/) |
| `/accounts/:account_id/storage/kv/namespaces/:namespace_id/bulk` | [PUT](https://developers.cloudflare.com/api/kv/keys/methods/bulk-put/) |
| `/accounts/:account_id/storage/kv/namespaces/:namespace_id/bulk/delete` | [POST](https://developers.cloudflare.com/api/kv/keys/methods/bulk-delete/) |
| `/accounts/:account_id/storage/kv/namespaces/:namespace_id/bulk/get` | [POST](https://developers.cloudflare.com/api/kv/keys/methods/bulk-get/) |
| `/accounts/:account_id/storage/kv/namespaces/:namespace_id/keys` | [GET](https://developers.cloudflare.com/api/kv/keys/methods/list/) |
| `/accounts/:account_id/storage/kv/namespaces/:namespace_id/metadata/:key_name` | [GET](https://developers.cloudflare.com/api/kv/metadata/methods/get/) |
| `/accounts/:account_id/storage/kv/namespaces/:namespace_id/values/:key_name` | [GET](https://developers.cloudflare.com/api/kv/keys/methods/get/) · [PUT](https://developers.cloudflare.com/api/kv/keys/methods/put/) · [DELETE](https://developers.cloudflare.com/api/kv/keys/methods/delete/) |

### R2 storage and event notifications

| Path | Methods and API references |
| --- | --- |
| `/accounts/:account_id/r2/buckets` | [GET](https://developers.cloudflare.com/api/r2/buckets/methods/list/) · [POST](https://developers.cloudflare.com/api/r2/buckets/methods/create/) |
| `/accounts/:account_id/r2/buckets/:bucket_name` | [GET](https://developers.cloudflare.com/api/r2/buckets/methods/get/) · [PUT](https://developers.cloudflare.com/api/r2/buckets/methods/create-by-name/) · [PATCH](https://developers.cloudflare.com/api/r2/buckets/methods/edit/) · [DELETE](https://developers.cloudflare.com/api/r2/buckets/methods/delete/) |
| `/accounts/:account_id/r2/buckets/:bucket_name/cors` | [GET](https://developers.cloudflare.com/api/r2/buckets/cors/methods/get/) · [PUT](https://developers.cloudflare.com/api/r2/buckets/cors/methods/replace/) · [DELETE](https://developers.cloudflare.com/api/r2/buckets/cors/methods/delete/) |
| `/accounts/:account_id/r2/buckets/:bucket_name/domains/custom` | [GET](https://developers.cloudflare.com/api/r2/buckets/domains/custom/methods/list/) · [POST](https://developers.cloudflare.com/api/r2/buckets/domains/custom/methods/create/) |
| `/accounts/:account_id/r2/buckets/:bucket_name/domains/custom/:domain` | [GET](https://developers.cloudflare.com/api/r2/buckets/domains/custom/methods/get/) · [PUT](https://developers.cloudflare.com/api/r2/buckets/domains/custom/methods/edit/) · [DELETE](https://developers.cloudflare.com/api/r2/buckets/domains/custom/methods/delete/) |
| `/accounts/:account_id/r2/buckets/:bucket_name/domains/managed` | [GET](https://developers.cloudflare.com/api/r2/buckets/domains/managed/methods/get/) · [PUT](https://developers.cloudflare.com/api/r2/buckets/domains/managed/methods/replace/) |
| `/accounts/:account_id/r2/buckets/:bucket_name/lifecycle` | [GET](https://developers.cloudflare.com/api/r2/buckets/lifecycle/methods/get/) · [PUT](https://developers.cloudflare.com/api/r2/buckets/lifecycle/methods/replace/) |
| `/accounts/:account_id/r2/buckets/:bucket_name/local-uploads` | [GET](https://developers.cloudflare.com/api/r2/buckets/local-uploads/methods/get/) · [PUT](https://developers.cloudflare.com/api/r2/buckets/local-uploads/methods/replace/) |
| `/accounts/:account_id/r2/buckets/:bucket_name/lock` | [GET](https://developers.cloudflare.com/api/r2/buckets/locks/methods/get/) · [PUT](https://developers.cloudflare.com/api/r2/buckets/locks/methods/replace/) · [DELETE](https://developers.cloudflare.com/api/r2/buckets/locks/methods/delete/) |
| `/accounts/:account_id/r2/buckets/:bucket_name/objects` | [GET](https://developers.cloudflare.com/api/r2/objects/methods/list/) · [DELETE](https://developers.cloudflare.com/api/r2/objects/methods/bulk-delete/) |
| `/accounts/:account_id/r2/buckets/:bucket_name/objects/:object_key` | [GET](https://developers.cloudflare.com/api/r2/objects/methods/get/) · [PUT](https://developers.cloudflare.com/api/r2/objects/methods/put/) · [DELETE](https://developers.cloudflare.com/api/r2/objects/methods/delete/) |
| `/accounts/:account_id/r2/buckets/:bucket_name/objects/:prefix/*` | [GET](https://developers.cloudflare.com/api/r2/objects/methods/get/) · [PUT](https://developers.cloudflare.com/api/r2/objects/methods/put/) · [DELETE](https://developers.cloudflare.com/api/r2/objects/methods/delete/) |
| `/accounts/:account_id/r2/buckets/:bucket_name/jobs` | [GET](https://developers.cloudflare.com/api/r2/buckets/jobs/methods/list/) |
| `/accounts/:account_id/r2/buckets/:bucket_name/jobs/:job_id` | [GET](https://developers.cloudflare.com/api/r2/buckets/jobs/methods/get/) |
| `/accounts/:account_id/r2/metrics` | [GET](https://developers.cloudflare.com/api/r2/buckets/metrics/methods/list/) |
| `/accounts/:account_id/event_notifications/r2/:bucket_name/configuration` | [GET](https://developers.cloudflare.com/api/r2/buckets/event-notifications/methods/list/) |
| `/accounts/:account_id/event_notifications/r2/:bucket_name/configuration/queues/:queue_id` | [GET](https://developers.cloudflare.com/api/r2/buckets/event-notifications/methods/get/) · [PUT](https://developers.cloudflare.com/api/r2/buckets/event-notifications/methods/create/) · [DELETE](https://developers.cloudflare.com/api/r2/buckets/event-notifications/methods/delete/) |

### D1

| Path | Methods and API references |
| --- | --- |
| `/accounts/:account_id/d1/database` | [GET](https://developers.cloudflare.com/api/d1/methods/list/) · [POST](https://developers.cloudflare.com/api/d1/methods/create/) |
| `/accounts/:account_id/d1/database/:database_id` | [GET](https://developers.cloudflare.com/api/d1/methods/get/) · [PUT](https://developers.cloudflare.com/api/d1/methods/update/) · [PATCH](https://developers.cloudflare.com/api/d1/methods/edit/) · [DELETE](https://developers.cloudflare.com/api/d1/methods/delete/) |
| `/accounts/:account_id/d1/database/:database_id/query` | [POST](https://developers.cloudflare.com/api/d1/methods/query/) |
| `/accounts/:account_id/d1/database/:database_id/raw` | [POST](https://developers.cloudflare.com/api/d1/methods/raw/) |
| `/accounts/:account_id/d1/database/:database_id/time_travel/bookmark` | [GET](https://developers.cloudflare.com/api/d1/time-travel/methods/get-bookmark/) |
| `/accounts/:account_id/d1/database/:database_id/time_travel/restore` | [POST](https://developers.cloudflare.com/api/d1/time-travel/methods/restore/) |
| `/accounts/:account_id/d1/database/:database_id/undelete` | [POST](https://developers.cloudflare.com/api/d1/methods/undelete/) |
| `/accounts/:account_id/d1/insights/databases` | [GET](https://developers.cloudflare.com/api/d1/insights/methods/databases/) |
| `/accounts/:account_id/d1/insights/queries` | [GET](https://developers.cloudflare.com/api/d1/insights/methods/queries/) |
| `/accounts/:account_id/d1/insights/recommendations` | [GET](https://developers.cloudflare.com/api/d1/insights/methods/recommendations/) |

### Queues

| Path | Methods and API references |
| --- | --- |
| `/accounts/:account_id/queues` | [GET](https://developers.cloudflare.com/api/queues/methods/list/) · [POST](https://developers.cloudflare.com/api/queues/methods/create/) |
| `/accounts/:account_id/queues/:queue_id` | [GET](https://developers.cloudflare.com/api/queues/methods/get/) · [PUT](https://developers.cloudflare.com/api/queues/methods/update/) · [PATCH](https://developers.cloudflare.com/api/queues/methods/edit/) · [DELETE](https://developers.cloudflare.com/api/queues/methods/delete/) |
| `/accounts/:account_id/queues/:queue_id/consumers` | [GET](https://developers.cloudflare.com/api/queues/consumers/methods/list/) · [POST](https://developers.cloudflare.com/api/queues/consumers/methods/create/) |
| `/accounts/:account_id/queues/:queue_id/consumers/:consumer_id` | [GET](https://developers.cloudflare.com/api/queues/consumers/methods/get/) · [PUT](https://developers.cloudflare.com/api/queues/consumers/methods/replace/) · [DELETE](https://developers.cloudflare.com/api/queues/consumers/methods/delete/) |
| `/accounts/:account_id/queues/:queue_id/messages` | [POST](https://developers.cloudflare.com/api/queues/messages/methods/push/) |
| `/accounts/:account_id/queues/:queue_id/messages/ack` | [POST](https://developers.cloudflare.com/api/queues/messages/methods/ack/) |
| `/accounts/:account_id/queues/:queue_id/messages/batch` | [POST](https://developers.cloudflare.com/api/queues/messages/methods/bulk-push/) |
| `/accounts/:account_id/queues/:queue_id/messages/extend` | [POST](https://developers.cloudflare.com/api/queues/messages/methods/extend-leases/) |
| `/accounts/:account_id/queues/:queue_id/messages/peek` | [POST](https://developers.cloudflare.com/api/queues/messages/methods/peek/) |
| `/accounts/:account_id/queues/:queue_id/messages/pull` | [POST](https://developers.cloudflare.com/api/queues/messages/methods/pull/) |
| `/accounts/:account_id/queues/:queue_id/messages/purge` | [POST](https://developers.cloudflare.com/api/queues/messages/methods/purge/) |
| `/accounts/:account_id/queues/:queue_id/metrics` | [GET](https://developers.cloudflare.com/api/queues/metrics/methods/get/) |
| `/accounts/:account_id/queues/:queue_id/purge` | [GET](https://developers.cloudflare.com/api/queues/purge/methods/status/) · [POST](https://developers.cloudflare.com/api/queues/purge/methods/start/) |

### Workflows

| Path | Methods and API references |
| --- | --- |
| `/accounts/:account_id/workflows` | [GET](https://developers.cloudflare.com/api/workflows/methods/list/) |
| `/accounts/:account_id/workflows/:workflow_name` | [GET](https://developers.cloudflare.com/api/workflows/methods/get/) · [PUT](https://developers.cloudflare.com/api/workflows/methods/update/) · [DELETE](https://developers.cloudflare.com/api/workflows/methods/delete/) |
| `/accounts/:account_id/workflows/:workflow_name/instances` | [GET](https://developers.cloudflare.com/api/workflows/instances/methods/list/) · [POST](https://developers.cloudflare.com/api/workflows/instances/methods/create/) |
| `/accounts/:account_id/workflows/:workflow_name/instances/batch` | [POST](https://developers.cloudflare.com/api/workflows/instances/batch/methods/create/) |
| `/accounts/:account_id/workflows/:workflow_name/instances/batch/delete` | [POST](https://developers.cloudflare.com/api/workflows/instances/batch/methods/delete/) |
| `/accounts/:account_id/workflows/:workflow_name/instances/batch/terminate` | [POST](https://developers.cloudflare.com/api/workflows/instances/batch/methods/terminate/) |
| `/accounts/:account_id/workflows/:workflow_name/instances/terminate` | [GET](https://developers.cloudflare.com/api/workflows/instances/batch/methods/termination-status/) |
| `/accounts/:account_id/workflows/:workflow_name/instances/:instance_id` | [GET](https://developers.cloudflare.com/api/workflows/instances/methods/get/) · [DELETE](https://developers.cloudflare.com/api/workflows/instances/methods/delete/) |
| `/accounts/:account_id/workflows/:workflow_name/instances/:instance_id/events/:event_type` | [POST](https://developers.cloudflare.com/api/workflows/instances/events/methods/send/) |
| `/accounts/:account_id/workflows/:workflow_name/instances/:instance_id/status` | [PATCH](https://developers.cloudflare.com/api/workflows/instances/status/methods/edit/) |
| `/accounts/:account_id/workflows/:workflow_name/instances/:instance_id/step` | [GET](https://developers.cloudflare.com/api/workflows/instances/step/methods/get/) |
| `/accounts/:account_id/workflows/:workflow_name/versions` | [GET](https://developers.cloudflare.com/api/workflows/versions/methods/list/) |
| `/accounts/:account_id/workflows/:workflow_name/versions/:version_id` | [GET](https://developers.cloudflare.com/api/workflows/versions/methods/get/) |
| `/accounts/:account_id/workflows/:workflow_name/versions/:version_id/dag` | [GET](https://developers.cloudflare.com/api/workflows/versions/methods/dag/) |
| `/accounts/:account_id/workflows/:workflow_name/versions/:version_id/graph` | [GET](https://developers.cloudflare.com/api/workflows/versions/methods/graph/) |
| `/accounts/:account_id/workflows/concurrency` | [GET](https://developers.cloudflare.com/api/workflows/concurrency/methods/list/) |
| `/accounts/:account_id/workflows/settings` | [GET](https://developers.cloudflare.com/api/workflows/settings/methods/get/) |

### Vectorize

| Path | Methods and API references |
| --- | --- |
| `/accounts/:account_id/vectorize/v2/indexes` | [GET](https://developers.cloudflare.com/api/vectorize/methods/list/) · [POST](https://developers.cloudflare.com/api/vectorize/methods/create/) |
| `/accounts/:account_id/vectorize/v2/indexes/:index_name` | [GET](https://developers.cloudflare.com/api/vectorize/methods/get/) · [DELETE](https://developers.cloudflare.com/api/vectorize/methods/delete/) |
| `/accounts/:account_id/vectorize/v2/indexes/:index_name/delete_by_ids` | [POST](https://developers.cloudflare.com/api/vectorize/vectors/methods/bulk-delete/) |
| `/accounts/:account_id/vectorize/v2/indexes/:index_name/get_by_ids` | [POST](https://developers.cloudflare.com/api/vectorize/vectors/methods/bulk-get/) |
| `/accounts/:account_id/vectorize/v2/indexes/:index_name/info` | [GET](https://developers.cloudflare.com/api/vectorize/methods/info/) |
| `/accounts/:account_id/vectorize/v2/indexes/:index_name/insert` | [POST](https://developers.cloudflare.com/api/vectorize/vectors/methods/insert/) |
| `/accounts/:account_id/vectorize/v2/indexes/:index_name/list` | [GET](https://developers.cloudflare.com/api/vectorize/vectors/methods/list/) |
| `/accounts/:account_id/vectorize/v2/indexes/:index_name/metadata_index/create` | [POST](https://developers.cloudflare.com/api/vectorize/metadata-indexes/methods/create/) |
| `/accounts/:account_id/vectorize/v2/indexes/:index_name/metadata_index/delete` | [POST](https://developers.cloudflare.com/api/vectorize/metadata-indexes/methods/delete/) |
| `/accounts/:account_id/vectorize/v2/indexes/:index_name/metadata_index/list` | [GET](https://developers.cloudflare.com/api/vectorize/metadata-indexes/methods/list/) |
| `/accounts/:account_id/vectorize/v2/indexes/:index_name/query` | [POST](https://developers.cloudflare.com/api/vectorize/vectors/methods/query/) |
| `/accounts/:account_id/vectorize/v2/indexes/:index_name/upsert` | [POST](https://developers.cloudflare.com/api/vectorize/vectors/methods/upsert/) |

### Analytics Engine

| Path | Methods and API references |
| --- | --- |
| `/accounts/:account_id/analytics_engine/sql` | [GET](https://developers.cloudflare.com/api/analytics-engine/sql/methods/get/) · [POST](https://developers.cloudflare.com/api/analytics-engine/sql/methods/query/) |

## Verification

Use a dedicated [user API token](https://developers.cloudflare.com/fundamentals/api/get-started/create-token/)
restricted to the resources you intend to share. The gateway sends it as a
bearer token. [Account tokens](https://developers.cloudflare.com/fundamentals/api/get-started/account-owned-tokens/)
need an account ID to verify, which the fixed probe cannot supply.

With the secret already in the environment, run

```sh
node scripts/check-connectors.mjs cloudflare
npx --yes ajv-cli@5 validate --spec=draft2020 --strict=false -s v1/schema.json -d connectors/cloudflare/connector.json
node scripts/probe.mjs cloudflare --key-env CLOUDFLARE_API_TOKEN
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

The stack of layers is original artwork for this connector, released under
[CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/). The mark
uses the same geometry in `currentColor`. No vendor logo is included.
[Cloudflare's guidelines](https://www.cloudflare.com/trademark/) require
written permission for logo use. Cloudflare and Cloudflare Workers are
trademarks of Cloudflare, Inc. This community connector is unaffiliated.
