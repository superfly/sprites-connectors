# Writer

Community submission (`owner: community`), not submitted by Writer.

## Docs

- Authentication: https://dev.writer.com/api-reference/api-keys.
  Base URL `https://api.writer.com` (from Writer's OpenAPI spec at
  https://dev.writer.com/api-reference/gateway-api-schema.yaml),
  `Authorization: Bearer <api-key>`. Users create a key in Control Center
  (https://app.writer.com/controlcenter) under Security & compliance > API Keys >
  New, and toggle per-key permission categories (**Models**, **Knowledge graphs
  and files**, **Playbooks**, **Usage and spend**). Keys are shown once. Legacy
  API keys created under the previous API agent model stop working on January 1,
  2027.
- Regions: Writer's OpenAPI spec declares `https://api.writer.com` as the
  default origin. Organizations deployed in the EU use `api.eu2.writer.com`
  (documented on https://dev.writer.com/home/writer-mcp and confirmed live to
  answer 401 on `GET /v1/models`), which is not covered by this connector; a
  "Default region only" notice tells users.
- Probe: `GET /v1/models`,
  https://dev.writer.com/api-reference/completion-api/list-models.
  Returns `models_response` (`{"models": [{"id": "...", "name": "..."}]}`), runs
  no inference and spends no credits. Asserts `models` is a list, every
  `models[].id` and `models[].name` is non-empty text, and Writer's error
  envelope fields `tpe` and `errors` are absent. Missing, empty or invalid keys
  return HTTP 401, so no `errors` rules are needed. A valid key without the
  **Models** permission returns 403 `InsufficientAccessRights`, so 403 is left
  unclassified rather than mapped to `invalid_api_key`, and `setup` tells users
  to enable **Models**.
- Routes, each documented in Writer's API reference:
  - `GET /v1/models`: https://dev.writer.com/api-reference/completion-api/list-models
  - `POST /v1/chat`: https://dev.writer.com/api-reference/completion-api/chat-completion
  - `POST /v1/completions`: https://dev.writer.com/api-reference/completion-api/text-generation
  - `GET /v1/graphs`: https://dev.writer.com/api-reference/kg-api/list-graphs
  - `POST /v1/graphs`: https://dev.writer.com/api-reference/kg-api/create-graph
  - `GET /v1/graphs/:graph_id`: https://dev.writer.com/api-reference/kg-api/retrieve-graph
  - `POST /v1/graphs/question`: https://dev.writer.com/api-reference/kg-api/question
  - `POST /v1/graphs/:graph_id/file`: https://dev.writer.com/api-reference/kg-api/add-file-to-graph
  - `GET /v1/files`: https://dev.writer.com/api-reference/file-api/get-all-files
  - `POST /v1/files`: https://dev.writer.com/api-reference/file-api/upload-files
  - `GET /v1/files/:file_id`: https://dev.writer.com/api-reference/file-api/get-file
  - `GET /v1/files/:file_id/download`: https://dev.writer.com/api-reference/file-api/download-file
  - `POST /v1/files/retry`: https://dev.writer.com/api-reference/file-api/files-retry

  `graph_id` and `file_id` values are UUIDs or hyphenated alphanumeric strings,
  which match the default `:param` segment rule. `POST /v1/files` requires a
  `Content-Disposition` request header (`attachment; filename=example.pdf`), so
  `forward_request_headers` forwards `content-disposition`. Live responses on
  `api.writer.com` return `x-request-id`, and `retry-after` is standard on 429,
  so `forward_response_headers` forwards both.
- Models and pricing: https://dev.writer.com/home/models and
  https://dev.writer.com/home/pricing (1 credit = $1 USD). `palmyra-x6` is
  $2.00 / 1M input tokens and $8.00 / 1M output tokens (1M context window).
  `palmyra-x4` and `palmyra-x5` are deprecated on December 14, 2026, so
  examples use `palmyra-x6`. External BYOM models (AWS Bedrock or OpenRouter,
  Enterprise plans, https://dev.writer.com/home/external-models) are billed
  directly by the provider at its rate card plus a 10% Writer pass-through fee
  paid in credits. Knowledge Graph file processing is $0.00015/page for data
  extraction and $0.055/page for OCR file parsing ($0.12/page web access
  applies to web-type graphs updated via `PUT /v1/graphs/:graph_id` or Control
  Center, which are not forwarded). `POST /v1/graphs/question` spends Writer
  credits, and `POST /v1/chat` notes that `usage` does not include Knowledge
  Graph tool usage. Because `DELETE` routes are not forwarded, uploaded files
  and created Knowledge Graphs persist in the Writer account until deleted
  outside Sprites.
- Timeouts: Sprites waits 120 seconds for response headers and Writer exposes no
  request-timeout parameter, so the examples and usage notes recommend
  `stream: true` and modest `max_tokens` (or lower `query_config.max_subquestions`
  on Knowledge Graph questions).
- Rate limits and pagination: https://dev.writer.com/api-reference/rate-limits
  (default 400 RPM and 25,000 TPM) and
  https://dev.writer.com/api-reference/pagination (`limit` default 50, max 100;
  `order`, `before`, `after`).
- Errors: https://dev.writer.com/api-reference/error-codes. Envelope is
  `{"tpe": "...", "errors": [{"description": "...", "key": "...", "extras": ...}], "extras": ...}`
  with 400 (validation and guardrail blocks), 401 (`BadCredentials`, `BadToken`,
  or gateway `fail.auth`), 403 (`InsufficientAccessRights`), 404, 409, 410 (gone
  file), 413, 422, 429 (`QuotaExceeded`, `CompletionModelQuotaError`), 500, 503
  and 507 (storage quota exceeded).
- Left out on purpose:
  - `PUT /v1/graphs/:graph_id` (Update graph): can replace `team_ids` (making a
    team-scoped graph org-wide with `team_ids: []`) or wipe web connector URLs
    (`urls: []`), which could surprise users.
  - `DELETE /v1/graphs/:graph_id`, `DELETE /v1/graphs/:graph_id/file/:file_id`
    and `DELETE /v1/files/:file_id`: destructive deletions (file deletion is
    permanent).
  - Applications API (`/v1/applications/*`): deprecated on January 1, 2027, and
    only callable by legacy API keys (which stop working on the same date);
    replaced by WRITER MCP playbooks.
  - Tools PDF parser (`POST /v1/tools/pdf-parser/:file_id`): deprecated with
    documented removal date December 22, 2025.
  - Consumption API (`/api/billing/v1/organization/{organizationId}/consumption/...`):
    organization billing and spend reporting.
  - Logs Export and Audit Events Export APIs
    (`/api/observability/v1/organization/{organizationId}/logs/export`,
    `.../agent-feedback/export`, `.../audit/events/export`): organization-wide
    request logs, feedback and audit trails.
  - Legacy API (`/api-reference-legacy/*`): legacy subscription/billing, user
    listing, snippets, styleguide, terminology, cowrite and content endpoints.
  - WRITER MCP (`https://api.writer.com/v1/mcp`): requires browser OAuth sign-in
    with 1-hour refreshing tokens, which a static API-key connector cannot do.

## Verification

On 2026-12-10:

- `BOGUS=not-a-real-key node scripts/probe.mjs writer --key-env BOGUS` returned
  HTTP 401 `{"tpe":"fail.auth","errors":[{"description":"Invalid API key","key":"fail.auth.generic","extras":"status_code_401"}],"extras":null}`
  and was classified `invalid_api_key`. Missing auth and an empty Bearer header
  both returned HTTP 401 with `"No API key passed in"`.
- Sending the same bogus key with `curl` to every allowed route (`GET /v1/models`,
  `POST /v1/chat`, `POST /v1/completions`, `GET /v1/graphs`, `POST /v1/graphs`,
  `GET /v1/graphs/<uuid>`, `POST /v1/graphs/question`,
  `POST /v1/graphs/<uuid>/file`, `GET /v1/files`, `POST /v1/files`,
  `GET /v1/files/<uuid>`, `GET /v1/files/<uuid>/download`,
  `POST /v1/files/retry`) answered HTTP 401 on every path. Unknown top-level
  paths (`GET /v1/nope`) answered HTTP 404, confirming the top-level prefixes
  (`/v1/models`, `/v1/chat`, `/v1/completions`, `/v1/graphs`, `/v1/files`) exist
  on `api.writer.com`; unknown subpaths under `/v1/graphs/*` and `/v1/files/*`
  also answered 401 (auth runs before subpath and method routing), so subpaths
  rely on Writer's OpenAPI spec (`gateway-api-schema.yaml`).
- Offline check with `scripts/lib/expect.mjs`: the documented `models_response`
  example passes all five assertions, an empty `{"models":[]}` list passes, the
  401 error body fails, and a model missing `id` or `name` fails.
- **Not run with a real key**: no Writer API key was available in the
  environment, so no fixture was recorded and the probe assertions follow the
  documented `models_response` schema.
- `node scripts/check-connectors.mjs writer`, `node scripts/check-connectors.mjs`
  and `npx --yes ajv-cli@5 validate --spec=draft2020 --strict=false -s v1/schema.json -d connectors/writer/connector.json`
  all pass.

## Icons

Derived from Writer's official black circle icon on the Writer Newsroom Brand
Assets page (https://writer.com/newsroom, file
https://writer.com/wp-content/uploads/2026/10/Writer_icon_dark.svg). `icon.svg`
keeps the black circle and white `W` paths (`#000000` and `#FFFFFF`), drops the
XML declaration (required by the connector SVG check) and crops `viewBox` to
`0 1 100 100` to remove the 1 px top gap. `mark.svg` combines the circle and
`W` paths into one `fill-rule="evenodd"` cutout path in `currentColor` as
required for connector marks. The logo is a proprietary trademark of WRITER,
Inc., used here to identify the service; no licence is claimed. Writer's Brand
Guidelines on https://writer.com/newsroom reserve all rights and state not to
modify brand assets or colors, which a maintainer should note for the cropped
viewBox and monochrome `mark.svg`.
