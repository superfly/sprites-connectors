# Treg

## Docs

Use a dedicated [viewer agent](https://treg.to/app#orgs/members) and let
Sprites send its token in [`X-Treg-Token`](https://treg.to/docs).
The [usage probe](https://treg.to/docs/api#/default/my_usage_usage_me_get)
reads the caller's team, daily usage and caps without calling a provider.
It can succeed even when all provider calls are denied.

- [`GET /catalog/search`](https://treg.to/docs/api#/default/catalog_search_catalog_search_get)
- [`GET /catalog/pricing`](https://treg.to/docs/api#/default/catalog_pricing_catalog_pricing_get)
- [`GET /catalog/endpoints/:id`](https://treg.to/docs/api#/default/catalog_endpoint_catalog_endpoints__endpoint_id__get)

Only the catalog detail route takes a dotted ID. Each
[`POST /call/`](https://treg.to/docs/api#/default/call_tool_call__rest__post)
path names one routed operation. Follow the catalog links for inputs,
provider choices and prices.

- [`treg.web.search`](https://treg.to/catalog/endpoints/treg.web.search)
- [`treg.web.search.news`](https://treg.to/catalog/endpoints/treg.web.search.news)
- [`treg.web.extract`](https://treg.to/catalog/endpoints/treg.web.extract)
- [`treg.web.url.metrics`](https://treg.to/catalog/endpoints/treg.web.url.metrics)
- [`treg.web.backlinks.list`](https://treg.to/catalog/endpoints/treg.web.backlinks.list)
- [`treg.google.keywords.volume`](https://treg.to/catalog/endpoints/treg.google.keywords.volume)

## Access and charges

Use **All tools** in a team with no custom tools. An empty selection
blocks the provider calls behind these routes. A
[same-named team tool takes precedence](https://github.com/superdesigndev/treg/blob/c2e9dbcd307190abcc52fd8ec64539d1404d2f88/src/treg/application/call/service.py#L1539-L1552)
and could send a request to a different destination. The gateway restricts
the paths a Sprite can use. It cannot restrict how the team configures Treg.

Treg may [try several providers](https://treg.to/calling.md) and
[store answers](https://treg.to/privacy). Set daily call and spend limits
on the agent. Each example POST sets a per-request ceiling in USD.
[Idempotency keys](https://treg.to/skill.md#retrying-without-paying-twice)
can replay a metered result for 24 hours. Retries on a team's own key can
reach the provider again.

## Icons

Both SVGs redraw [Treg's black mark](https://github.com/superdesigndev/treg/blob/c2e9dbcd307190abcc52fd8ec64539d1404d2f88/assets/brand/twitter/mark-black.svg)
as paths. The icon uses black and the mark uses `currentColor`.
© 2026 Superdesign Dev Pty Ltd. The [tools-registry License](https://github.com/superdesigndev/treg/blob/c2e9dbcd307190abcc52fd8ec64539d1404d2f88/LICENSE)
uses Apache 2.0 with additional terms. No separate logo redistribution
permission has been verified.
