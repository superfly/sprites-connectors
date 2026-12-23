# OpenPIT

Vendor submission (`owner: vendor`) by Ridire Research LLC, the creator and operator of OpenPIT.

## Docs

- **Homepage & self-serve 7-day trial signup (no credit card required):** https://openpit.ridireresearch.com/
- **Documentation hub:** https://openpit.ridireresearch.com/docs/
- **MCP Streamable HTTP quickstart (`POST /mcp`, `DELETE /mcp`):** https://openpit.ridireresearch.com/docs/quickstart-mcp/
- **MCP server card (`14` consolidated read-only tools covering `97` quant research operations):** https://openpit.ridireresearch.com/.well-known/mcp/server-card.json
- **Tools reference:** https://openpit.ridireresearch.com/docs/tools-reference/
- **Pricing & rate limits:** https://openpit.ridireresearch.com/docs/pricing-and-deployment/
- **Open-source Python SDK documenting every `/v1/research/*` REST route and method:** https://github.com/ridireresearch/openpit-client/blob/main/src/openpit_client/client.py

## Routes & Scope

Every allowed route is strictly read-only:

- **MCP Streamable HTTP:** `POST /mcp` and `DELETE /mcp` (all 14 consolidated MCP tools are read-only; local disk export is disabled on the remote gateway; `GET /mcp` is not supported and returns HTTP 405).
- **Discovery & catalog:** `GET /v1/research/coverage`, `GET /v1/research/datasets`, `GET /v1/research/metrics`, `GET /v1/research/securities`, `POST /v1/research/catalog/dataset-health`.
- **Survivorship-free universes, fundamentals, filings & prices:** `GET /v1/research/universes/:index_code/members`, `GET /v1/research/financial-statements/:cik`, `GET /v1/research/filings/document`, `POST /v1/research/fundamentals`, `POST /v1/research/fundamentals/cost-input-exposure`, `POST /v1/research/prices`, `POST /v1/research/prices/volatility`, `POST /v1/research/returns`, `POST /v1/research/adjustment-factors`.
- **Panels, screens, backtesting & portfolio analytics:** `POST /v1/research/panels`, `POST /v1/research/factor-panel`, `POST /v1/research/screen`, `POST /v1/research/backtest`, `POST /v1/research/multifactor-backtest`, `POST /v1/research/portfolio-exposure`, `POST /v1/research/portfolio-risk`, `POST /v1/research/company-graph`.
- **Macro, earnings, industry KPIs, forensics & alternative datasets:** `GET /v1/research/macro/series`, `GET /v1/research/macro-regime`, `POST /v1/research/macro/vintages`, `POST /v1/research/macro/rates-curve`, `POST /v1/research/analyst-consensus`, `POST /v1/research/earnings-surprises`, `POST /v1/research/earnings/analytics`, `POST /v1/research/industry-kpis`, `POST /v1/research/segments/analytics`, `POST /v1/research/alt/pharma-products`, `POST /v1/research/alt/patents`, `POST /v1/research/alt/theme-triangulation`, `POST /v1/research/forensics/merton-credit`, `POST /v1/research/forensics/dilution-radar`, `POST /v1/research/catalysts/calendar`.

Excluded intentionally: account management (`/v1/account/*`), Stripe checkout and billing portal (`/v1/billing/*`), trial key issuance (`/v1/trial/*`), and alert/webhook creation (`/v1/alerts/*`).

`www-authenticate` is not forwarded so MCP clients report invalid-key errors directly rather than attempting OAuth discovery.

## Probe

`GET /v1/research/datasets` always requires `Authorization: Bearer <key>` on `https://api.ridireresearch.com` (unlike `POST /mcp` `initialize`, which permits unauthenticated discovery when no credential header is present). It performs a read-only catalog lookup with no per-call fee and returns JSON containing `api_version` (non-empty string), `evaluation_lag_days`, and a non-empty `datasets` array where every object carries a non-empty `dataset_id` string. Invalid or expired keys return HTTP `401` (`{"detail": {"error": "invalid_api_key" | "expired_api_key", ...}}`), which the Sprites gateway classifies as `invalid_api_key` automatically.

Reviewers can obtain a free 7-day trial key (no credit card required) at https://openpit.ridireresearch.com/ to test the live probe end-to-end.

## Verification

On 2026-12-23:

- `node scripts/check-connectors.mjs openpit` and `node scripts/check-connectors.mjs` passed (`91 connector(s) ok`).
- `npx --yes ajv-cli@5 validate --spec=draft2020 --strict=false -s v1/schema.json -d connectors/openpit/connector.json` passed (`valid`).
- With a made-up key (`op_invalid_probe_test`), `node scripts/probe.mjs openpit --key-env OPENPIT_TEST_KEY` hit `GET https://api.ridireresearch.com/v1/research/datasets`, received `HTTP 401`, did not echo the key, and classified the response as `invalid_api_key`.
- All five `probe.expect` assertions (`api_version`, `datasets`, `datasets[].dataset_id`, `detail`, `error`) passed against OpenPIT's `/v1/research/datasets` response schema.

## Icons

Both `icon.svg` and `mark.svg` are original geometric brand marks owned by Ridire Research LLC (derived directly from https://openpit.ridireresearch.com/favicon.svg). Ridire Research LLC grants Fly.io / Superfly permission to distribute and display both SVGs in the Sprites connector catalog and dashboard.
