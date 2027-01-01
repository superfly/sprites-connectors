# OpenPIT

Vendor submission (`owner: vendor`) by Ridire Research LLC, the creator and operator of OpenPIT.

## Docs

- **Homepage & self-serve 7-day trial signup (no credit card required):** https://openpit.ridireresearch.com/
- **Documentation hub:** https://openpit.ridireresearch.com/docs/
- **Pricing & rate limits:** https://openpit.ridireresearch.com/docs/pricing-and-deployment/
- **Open-source Python SDK documenting the probe and every allowed `/v1/research/*` REST route:** https://github.com/ridireresearch/openpit-client/blob/main/src/openpit_client/client.py

## Routes & Scope

This initial connector forwards strictly the 37 documented, read-only `/v1/research/*` REST routes:

- **Discovery & catalog:** `GET /v1/research/coverage`, `GET /v1/research/datasets`, `GET /v1/research/metrics`, `GET /v1/research/securities`, `POST /v1/research/catalog/dataset-health`.
- **Survivorship-free universes, fundamentals, filings & prices:** `GET /v1/research/universes/:index_code/members`, `GET /v1/research/financial-statements/:cik`, `GET /v1/research/filings/document`, `POST /v1/research/fundamentals`, `POST /v1/research/fundamentals/cost-input-exposure`, `POST /v1/research/prices`, `POST /v1/research/prices/volatility`, `POST /v1/research/returns`, `POST /v1/research/adjustment-factors`.
- **Panels, screens, backtesting & portfolio analytics:** `POST /v1/research/panels`, `POST /v1/research/factor-panel`, `POST /v1/research/screen`, `POST /v1/research/backtest`, `POST /v1/research/multifactor-backtest`, `POST /v1/research/portfolio-exposure`, `POST /v1/research/portfolio-risk`, `POST /v1/research/company-graph`.
- **Macro, earnings, industry KPIs, forensics & alternative datasets:** `GET /v1/research/macro/series`, `GET /v1/research/macro-regime`, `POST /v1/research/macro/vintages`, `POST /v1/research/macro/rates-curve`, `POST /v1/research/analyst-consensus`, `POST /v1/research/earnings-surprises`, `POST /v1/research/earnings/analytics`, `POST /v1/research/industry-kpis`, `POST /v1/research/segments/analytics`, `POST /v1/research/alt/pharma-products`, `POST /v1/research/alt/patents`, `POST /v1/research/alt/theme-triangulation`, `POST /v1/research/forensics/merton-credit`, `POST /v1/research/forensics/dilution-radar`, `POST /v1/research/catalysts/calendar`.

Excluded intentionally: MCP (`/mcp`, deferred to a follow-up PR per review), account management (`/v1/account/*`), Stripe checkout and billing portal (`/v1/billing/*`), trial key issuance (`/v1/trial/*`), and alert/webhook creation (`/v1/alerts/*`).

`www-authenticate` is not forwarded so clients report invalid-key errors directly rather than attempting OAuth discovery.

## SDK Usage Note

`openpit_client.OpenPIT` does not read `OPENPIT_BASE_URL` automatically and requires a non-empty `api_key` string before constructing requests. Pass the Sprites gateway URL explicitly as `base_url` with a placeholder `api_key` (e.g. `OpenPIT(api_key="sprites-gateway", base_url="<gateway_url>")`); the Sprites gateway replaces the `Authorization` header with the stored OpenPIT bearer key.

## Probe

`GET /v1/research/datasets` always requires `Authorization: Bearer <key>` on `https://api.ridireresearch.com`. It performs a read-only catalog lookup with no per-call fee and returns JSON containing `api_version` (non-empty string), `evaluation_lag_days`, and a non-empty `datasets` array where every object carries a non-empty `dataset_id` string. Invalid or expired keys return HTTP `401` (`{"detail": {"error": "invalid_api_key" | "expired_api_key", ...}}`), which the Sprites gateway classifies as `invalid_api_key` automatically.

Reviewers can obtain a free 7-day trial key (no credit card required) at https://openpit.ridireresearch.com/ to test the live probe end-to-end.

## Verification

On 2026-12-30:

- `node scripts/check-connectors.mjs openpit` and `node scripts/check-connectors.mjs` passed.
- `npx --yes ajv-cli@5 validate --spec=draft2020 --strict=false -s v1/schema.json -d connectors/openpit/connector.json` passed (`valid`).
- With a made-up key (`op_invalid_probe_test`), `node scripts/probe.mjs openpit --key-env OPENPIT_TEST_KEY` hit `GET https://api.ridireresearch.com/v1/research/datasets`, received `HTTP 401`, did not echo the key, and classified the response as `invalid_api_key`.
- All five `probe.expect` assertions (`api_version`, `datasets`, `datasets[].dataset_id`, `detail`, `error`) passed against OpenPIT's `/v1/research/datasets` response schema.

## Icons

Both `icon.svg` and `mark.svg` use the exact geometry from OpenPIT's official favicon (https://openpit.ridireresearch.com/favicon.svg), drawn purely as `<path>` elements, with `mark.svg` rendered in single-ink `currentColor`. Both brand marks are original works owned by Ridire Research LLC, which grants Fly.io / Superfly permission to distribute and display them in the Sprites connector catalog and dashboard.
