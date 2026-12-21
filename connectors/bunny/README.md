# Bunny.net DNS connector

## Docs

- [Authentication](https://bunny.net/docs/api-reference/authentication) uses the `AccessKey` header at `https://api.bunny.net`.
- [`GET /dnszone`](https://bunny.net/docs/api-reference/core/dns-zone/list-dns-zones) checks the key with `?perPage=5&view=1`, the smallest documented page in Lite view. It needs no zone ID. `Items` is nullable, so the probe checks the pagination fields instead.
- [`GET /dnszone/:zone_id`](https://bunny.net/docs/api-reference/core/dns-zone/get-dns-zone) reads one zone.
- [`GET /dnszone/:zone_id/records`](https://bunny.net/docs/api-reference/core/dns-zone/list-dns-zone-records) lists its records.

Create a [scoped key](https://bunny.net/docs/account/scoped-api-keys) with
only `DnsZone.Read`. Bunny warns that list-all calls can refuse keys limited
to selected resources. If the key check rejects a zone-restricted key, use
`All` for DNS only if the Sprite may read every zone. An account key also
works but grants broader access. A [403](https://bunny.net/docs/api-reference/scoped-api-keys)
can mean a missing permission, a zone restriction or an IP restriction.

The endpoint pages use the [current Core API schema](https://core-api-public-docs.b-cdn.net/docs/v3/public.json),
which documents Lite view and `GET` on the records route. The route docs
specify no retry or rate limit headers.
[Bunny DNS pricing](https://bunny.net/pricing/dns/) lists a $1 monthly account
minimum and no per-request charge for these reads.

Numeric IDs keep `/dnszone/resolve` outside the zone detail route. The three
reads cover DNS inspection without exports, scans, DNS changes, certificates
or the separate statistics permission. Other products and key, billing,
member, user and account management are out of scope.

## Verification

On 2026-12-21, `node scripts/check-connectors.mjs bunny` and AJV draft 2020
validation passed. With a made-up key, `scripts/probe.mjs` classified HTTP 401
as `invalid_api_key`. Direct GETs to `/dnszone`, `/dnszone/123` and
`/dnszone/123/records` each returned 401 with
`{"Message":"Authorization has been denied for this request."}`.

**Not run with a real key.** Before merging, check the documented 200 response
with a `DnsZone.Read` key and verify whether the list probe accepts a key limited
to selected DNS zones. No fixture was recorded.

## Icons

Both files use the rabbit from [Bunny.net's site logo](https://bunny.net/static/bunnynet-dark-d6a41260b1e4b665cb2dc413e3eb84ca.svg).
`icon.svg` keeps the original gradients; `mark.svg` uses `currentColor`.
The mark identifies Bunny.net. No public licence for this artwork was found;
Bunny.net's trademark rights still apply.
