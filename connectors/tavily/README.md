# Tavily

Community submission (`owner: community`), not submitted by Tavily.

## Docs

- [Headers and authentication](https://docs.tavily.com/documentation/api-headers):
  the gateway sends `Authorization: Bearer tvly-...` to `https://api.tavily.com`.
  Sprites can optionally send `X-Project-ID` to track project usage, reuse
  `X-Session-Id` across calls for one task, and set `X-Human-Id` to an opaque
  user identifier. Keep personal information out of these identifiers.
- Client attribution: the key check and examples send `X-Client-Name: flyio-sprites`
  and `X-Client-Source: flyio-sprites`. For custom requests, the gateway
  forwards these headers only when the caller supplies them.
- Probe: `GET /usage`, https://docs.tavily.com/documentation/api-reference/endpoint/usage.
  Returns `{"key": {"usage", "limit", ...}, "account": {"current_plan", ...}}`
  and is the only documented key-information endpoint. It spends no credits
  (the credits page lists costs for search, extract, crawl, map and research
  only). Tavily limits it to 10 requests per 10 minutes, which is plenty for a
  key check but means a user hammering "Test" will see a 429. Asserts `key`
  and `account` are objects, `key.usage` is an integer, `account.current_plan`
  is a non-empty string and `detail` (the error wrapper) is absent. The
  alternative, a one-result `POST /search`, costs a credit per check.
- Routes, one page per endpoint under
  https://docs.tavily.com/documentation/api-reference/endpoint/: `search`,
  `extract`, `crawl`, `map`, `research` (POST, returns 201 with a
  `request_id`), `research-get` (`GET /research/{request_id}`) and `usage`.
  Research ids are UUIDs and fit the default `:param` rule.
- [Map](https://docs.tavily.com/documentation/api-reference/endpoint/map#body-timeout)
  and [Crawl](https://docs.tavily.com/documentation/api-reference/endpoint/crawl#body-timeout)
  default to 150 seconds. Both examples set `timeout` to 90 seconds to leave
  time for the response headers to reach Sprites within 120 seconds.
- [Credits](https://docs.tavily.com/documentation/api-credits): adding
  `instructions` raises the mapping cost from 1 to 2 credits per 10 successful
  pages. A crawl also incurs extraction charges. To check `usage.credits`,
  set `include_usage` to `true` in the Search, Extract, Map or Crawl body,
  or pass it as a query parameter when polling a research task.
- [Rate limits](https://docs.tavily.com/documentation/rate-limits) are shared
  across keys in an organization or personal account. On HTTP 429, respect
  `Retry-After` when present. Look for `request_id` in the response body.
- Errors are `{"detail": {"error": "..."}}` with 400, 401, 403 (crawl/map
  only), 429, 432 (plan or key limit), 433 (pay-as-you-go limit), 434 (flex
  tier) and 500; a 422 on search lists the invalid fields under `detail` and
  echoes the offending input value. A wrong key is 401, so no `errors` rule
  is needed.
- Left out on purpose: the enterprise key-management endpoints (generate,
  deactivate and inspect keys, organization usage), `POST /logs`,
  `POST /feedback` and keyless access mode (`X-Tavily-Access-Mode: keyless`,
  a different auth scheme for `/search` and `/extract` only).

## Verification

Run `node scripts/probe.mjs tavily --key-env TAVILY_API_KEY` with a valid key.
Expect HTTP 200 and all five checks to pass. An invalid key should return
HTTP 401 and be classified as `invalid_api_key`.

To verify the gateway, run the Search example from a Sprite with access to
the connection. Check that the response includes a `request_id` and that
the results contain URLs and text relevant to the query. This uses one credit.

## Icons

Tavily publishes no brand page in its docs. Both icons are the square mark
from the logo Tavily serves on its documentation site
(https://mintlify.s3.us-west-1.amazonaws.com/tavilyai/logo/light.svg, the
first path of the file, cropped to `viewBox="0 0 110 109"`; the wordmark
paths are dropped). `icon.svg` keeps the original ink `#1F1E1E`; `mark.svg` is
the same path in `currentColor`. The logo is Tavily's trademark, used here to
identify the service; no licence is claimed.
