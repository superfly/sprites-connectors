# Tavily

API key validation and web search verified against the live Tavily API.

## Docs

- [Authentication and tracking headers](https://docs.tavily.com/documentation/api-headers)
- [`GET /usage`](https://docs.tavily.com/documentation/api-reference/endpoint/usage) checks the key without spending credits.
  Tavily [limits](https://docs.tavily.com/documentation/rate-limits) this endpoint to 10 requests per 10 minutes.
- [`POST /search`](https://docs.tavily.com/documentation/api-reference/endpoint/search)
- [`POST /extract`](https://docs.tavily.com/documentation/api-reference/endpoint/extract)
- [`POST /map`](https://docs.tavily.com/documentation/api-reference/endpoint/map)
- [`POST /crawl`](https://docs.tavily.com/documentation/api-reference/endpoint/crawl)
- [`POST /research`](https://docs.tavily.com/documentation/api-reference/endpoint/research)
- [`GET /research/:request_id`](https://docs.tavily.com/documentation/api-reference/endpoint/research-get)

The probe and examples set `X-Client-Name` and `X-Client-Source` to
`flyio-sprites`. Custom requests must supply these headers for attribution.

Map and Crawl default to 150 seconds. Both examples use 90 seconds to
stay within the gateway's 120-second deadline.

## Verification

- `GET /usage` passed all five checks with a valid key and returned HTTP 401
  (`invalid_api_key`) with an invalid key.
- `POST /search` returned 10 results for the example query.

## Icons

Both icons use the square mark from [Tavily's logo](https://mintlify.s3.us-west-1.amazonaws.com/tavilyai/logo/light.svg).
`icon.svg` uses the original `#1F1E1E` and `mark.svg` uses `currentColor`.
The logo is Tavily's trademark.
