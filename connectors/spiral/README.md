# Spiral

Community submission (`owner: community`), not submitted by Spiral.

## Docs

- Overview and authentication: https://docs.spiral.ad/docs/public/index.
  Base URL `https://public-api.spiral.ad`, `Authorization: Bearer sk_live_...`.
  Keys are minted in the Spiral dashboard (the docs do not name the page, so
  `website_url` is the dashboard root, https://app.spiral.ad). The OpenAPI
  document is https://public-api.spiral.ad/openapi.json; it declares no
  security scheme and puts the bearer instruction in `info.description`.
- Probe: `GET /v1/usage?limit=1`,
  https://docs.spiral.ad/api-reference/usage/usage. Returns
  `{"available_credits": int, "accrued_credits": "decimal string",
  "recent_calls": [...]}`. The plans page
  (https://docs.spiral.ad/docs/public/getting-started/plans-and-credits) lists
  `usage` among the free actions, and it is the only key-information endpoint.
  `limit=1` keeps the body small. Asserts the three fields' types (an empty
  `recent_calls` passes) and that `error`, the error wrapper, is absent. A
  wrong or missing key is 401 `{"error": {"code": "invalid_api_key", ...}}`,
  so no `errors` rule is needed. The docs list 403 for "an active subscription
  is required"; that is a valid key on a lapsed plan, so it is left
  unclassified (`unexpected_response`) rather than called a bad key.
- Routes, each listed by method. Doc pages are under
  https://docs.spiral.ad/api-reference/:
  - Usage: `GET /v1/usage` (`usage/usage`).
  - Brands, all `GET`: `/v1/brands/search` (`brands/brands-search`),
    `/v1/brands/discover` (`brands/brands-discover`), `/v1/brands/:brand_uuid`
    (`brands/brand-detail`) and its `ad-copy`, `top-eu-reach`, `winners`,
    `top-ads`, `eu-reach`, `promoted-links`, `creative-patterns`,
    `creative-patterns/ads`, `review-insights` and
    `review-insights/:insight_uuid/reviews` (`brands/brand-ad-copy`,
    `brands/brand-top-eu-reach`, `brands/brand-winners`, `brands/brand-top-ads`,
    `brands/brand-eu-reach`, `brands/brand-promoted-links`,
    `brands/brand-creative-patterns`, `brands/brand-creative-pattern-ads`,
    `brands/brand-review-insights`, `brands/review-insight-reviews`).
  - Creative maps, `GET`: `/v1/creative-maps/categories`, `/v1/creative-maps`,
    `/v1/creative-maps/ads` (`creative-maps/creative-map-categories`,
    `creative-maps/creative-map`, `creative-maps/creative-map-ads`).
  - Meta ads, `GET`: `/v1/ads/meta/search` (`meta-ads/ads-search`),
    `/v1/ads/meta` (`meta-ads/ads-details`), `/v1/ads/meta/:ad_uuid`
    (`meta-ads/ad-detail`), `/v1/ads/meta/:ad_uuid/eu-reach`
    (`meta-ads/ad-eu-reach`), `/v1/ads/meta/:ad_uuid/similar`
    (`meta-ads/similar-ads`).
  - TikTok, Snapchat and Google ads, `GET`: `/v1/ads/tiktok`,
    `/v1/ads/tiktok/:ad_uuid`, `/v1/pages/tiktok/:page_uuid/ads`
    (`tiktok/tiktok-ads-details`, `tiktok/tiktok-ad-detail`,
    `tiktok/tiktok-page-ads`), and the same three for `snapchat` and `google`
    (`snapchat/...`, `google/...`).
  - Ad analysis, `GET`: `/v1/ads/{platform}/transcripts`
    (`ad-analysis/transcribe-ads`) and
    `/v1/ads/{platform}/{ad_uuid}/creative-analysis`
    (`ad-analysis/ad-creative-analysis`). The vendor path has a `{platform}`
    parameter (`meta`, `tiktok`, `snapchat`, `google`), but a `:platform`
    pattern would never match those words, because `/v1/ads/meta/search` and
    the other per-platform routes use them literally in that position. Each
    platform is therefore listed as its own literal route (eight in all).
  - Meta pages: `GET /v1/pages/meta/:meta_page_uuid/ads`, `.../promoted-links`,
    `.../eu-reach` (`meta-pages/meta-page-ads`,
    `meta-pages/meta-page-promoted-links`, `meta-pages/meta-page-eu-reach`) and
    `POST /v1/pages/meta/find-by-url` (`meta-pages/meta-pages-find-by-url`),
    which is a read-only lookup despite the method.
  - Connected Meta analytics, all `GET`
    (https://docs.spiral.ad/docs/public/api-reference/analytics):
    `/v1/ad-accounts`, `/v1/ad-accounts/:account_id` and its `breakdown` and
    `ads`, `/v1/ad-insights/:meta_ad_insight_uuid` and its
    `creative-analysis`, `daily` and `breakdowns` (`analytics/get-ad-accounts`
    and the other `analytics/get-*` pages). `account_id` is a string of up to
    128 characters; Meta's `act_<digits>` fits the default `:param` rule.
  - Your workspace: `GET /v1/apps` and `/v1/apps/:app_uuid` (`apps/my-apps`,
    `apps/app-detail`); `GET` and `POST /v1/apps/:app_uuid/competitors`
    (`apps/app-competitors`, `apps/add-app-competitor`; adds an existing
    brand, 200 if already listed); `GET` and `POST /v1/collections`
    (`collections/my-collections`, `collections/create-collection`); `GET`
    and `POST /v1/collections/:collection_uuid/ads`
    (`collections/collection-ads`, `collections/save-ads-to-collection`, up
    to 50 ads of one platform). The writes are free
    (https://docs.spiral.ad/docs/public/api-reference/mcp-tools/workspace)
    and attributed to the key's creator in the dashboard.
  - `POST /v1/pages/meta/submit` (`meta-pages/meta-page-submit`): the
    documented next step when `find-by-url` finds no tracked page. Free,
    returns 202 with a workflow run id, capped at 10 an hour per
    organization
    (https://docs.spiral.ad/docs/public/api-reference/mcp-tools/page-tracking).
  - Creative production
    (https://docs.spiral.ad/docs/public/api-reference/mcp-tools/creative-production):
    `GET /v1/concepts` (`concepts/find-concepts`); `POST
    /v1/generations/adapt-to-target`, `/remix`, `/create`
    (`generations/adapt-to-target`, `generations/remix-ad`,
    `generations/create-ad`); `GET /v1/generations/:concept_uuid`
    (`generations/get-generation`); `POST
    /v1/generations/:generation_uuid/resize`, `/translate`, `/ai-edit`,
    `/animate` (`generations/resize-generation`,
    `generations/translate-generation`, `generations/ai-edit-generation`,
    `generations/animate-generation`); `GET /v1/animations/:animation_uuid`
    (`generations/get-animation`). Writes return a UUID immediately; the two
    polling routes are free.
- Credits: https://docs.spiral.ad/docs/public/getting-started/plans-and-credits.
  Most reads are billed per item or report returned (empty results are
  free); usage, ad-account listing, apps, collections list, creative-map
  categories, concepts and polling are free. The creative research page
  (https://docs.spiral.ad/docs/public/api-reference/mcp-tools/research)
  prices the rest per call or per scope: review insights 1 credit per call,
  insight reviews 0.02 per review, creative patterns 2 credits per brand and
  creative maps 2 per brand or 5 per category or subcategory, the last two
  charged once per scope per rolling 7 days. A transcription needs a balance
  of at least 3 credits to start.
  Generation is 3 credits per image (remix, adapt, create), 2 per image for
  resize, translate and AI edit, and 2 per second for animation. Spiral
  refuses a request with 402 up front if the balance cannot cover it.
  `X-Credits-Charged` and `X-Credits-Remaining` are on every response and are
  forwarded with `Retry-After`. The docs mention `X-RateLimit-*` headers
  without naming them, so none are forwarded.
- Rate limits: a per-key limit (no number published), plus plan caps per
  organization per UTC day (e.g. distinct `brand_detail` brands) or rolling
  hour (generation tools), shared across keys and the MCP server. Over a cap
  is 429 with `Retry-After`.
- Timeouts: generation and animation are asynchronous. Transcription and
  creative analysis run inside the request and have no timeout parameter;
  Spiral returns 502 when they fail or time out. Sprites waits 120 seconds for
  response headers, so the transcription example and usage notes say to keep
  batches small (up to 10 UUIDs are accepted).
- Errors are `{"error": {"code": "...", "message": "..."}}` (`invalid_api_key`,
  `not_found`, ...) with 401, 402, 403 (plan, subscription or tool disabled),
  404, 422, 429 and 502, per the analytics page's error table.
- Generated media come back as signed `media_url`, `thumbnail_url` and
  `download_url` links that need no API key; the docs do not name their host.
- Left out on purpose:
  - `PATCH /v1/apps/{app_uuid}`, `POST /v1/apps/{app_uuid}/offers` and
    `PATCH /v1/apps/{app_uuid}/offers/{offer_uuid}`: they rewrite the app
    profiles that drive generation, which a Sprite should not change behind
    the user's back.
  - `POST /v1/pages/meta/track-requests`: it only records a request that
    Spiral approves separately; `submit` covers the agent's use.
  - `/mcp`: the MCP server uses OAuth with sign-in, not the API key.
  - There are no key, billing, member or user endpoints in the API.

## Verification

On 2026-12-03 `node scripts/probe.mjs spiral --key-env BOGUS` with a made-up
key sent `GET /v1/usage?limit=1` and got HTTP 401
`{"error": {"code": "invalid_api_key", "message": "Invalid API key."}}`,
classified `invalid_api_key`. All 66 allowed routes (58 `GET`, 8 `POST`, with
placeholder UUIDs) also answered 401 to the made-up key, while unknown paths
answer 404 (`GET /v1/brands/<uuid>/nope`) or 405 (`POST
/v1/generations/nope-route`), so every listed path exists. The probe has
not been run with a real key; the assertions follow the documented
`PublicApiUsageSummary` schema. `node scripts/check-connectors.mjs spiral` and
the ajv schema check pass.

The four write routes added on 2026-12-03 (`POST /v1/collections`,
`/v1/collections/<uuid>/ads`, `/v1/apps/<uuid>/competitors` and
`/v1/pages/meta/submit`) also answered 401 to a made-up key, while `POST
/v1/pages/meta/nope-route` answered 404, so they exist too. With the earlier
routes that makes 58 `GET` and 12 `POST` method and path pairs.

## Icons

Both icons are the two-path spiral symbol from the logo inline in the header
of https://www.spiral.ad (an SVG with `viewBox="0 0 94 27"`; its first two
paths, which sit in `0 0 24 24`, are the symbol, and the wordmark paths are
dropped). The site's favicon
(https://cdn.prod.website-files.com/69aaae7913a42808a833b67f/69b956f6ab79127404db675b_Favicon%20white%20bg.png)
is the same symbol in black, so `icon.svg` uses `#000000`; `mark.svg` uses
`currentColor`. Spiral publishes no brand page. The logo is Spiral's
trademark, used to identify the service; no licence is claimed.
