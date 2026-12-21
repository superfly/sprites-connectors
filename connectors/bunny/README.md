# Bunny.net

## Docs

[Authentication](https://bunny.net/docs/api-reference/authentication) uses one
`AccessKey` header at `https://api.bunny.net`. Create a [scoped API key](https://bunny.net/docs/account/scoped-api-keys)
with `DnsZone.Read` for the zones the Sprite needs. An account key also works
but grants more access than these reads need.

- [`GET /dnszone`](https://bunny.net/docs/api-reference/core/dns-zone/list-dns-zones) lists zones. The probe requests `?perPage=5&view=1`, the smallest page in Lite view. It needs no existing zone ID. `Items` is nullable, so the probe checks the three pagination fields instead.
- [`GET /dnszone/:zone_id`](https://bunny.net/docs/api-reference/core/dns-zone/get-dns-zone) reads one zone.
- [`GET /dnszone/:zone_id/records`](https://bunny.net/docs/api-reference/core/dns-zone/list-dns-zone-records) lists its records.

The endpoint pages document Lite view and record listing, which the older
[Core schema](https://bunny.net/docs/api-reference/core/openapi.json) omits.
Its `ApiErrorData` has `ErrorKey`, `Field` and `Message`. The probe rejects
`ErrorKey` or `Message` on a 200. A 401 means `invalid_api_key`; a
[403](https://bunny.net/docs/api-reference/scoped-api-keys) can instead mean
the key lacks permission, zone access or an allowed source IP.

The route docs specify no request rate limit or retry headers.
[Bunny DNS pricing](https://bunny.net/pricing/dns/) lists a $1 minimum account
fee and no per-request charge for these reads.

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

**Not run with a real key.** The assertions follow the documented 200 response.
No fixture was recorded.

## Icons

Both files use the rabbit from [Bunny.net's site logo](https://bunny.net/static/bunnynet-dark-d6a41260b1e4b665cb2dc413e3eb84ca.svg).
`icon.svg` keeps the original gradients; `mark.svg` uses `currentColor`.
Bunny.net trademark, used to identify the service; no licence claimed.
