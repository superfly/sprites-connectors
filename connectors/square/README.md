# Square

Community submission (`owner: community`), not submitted by Square.

## Docs

Use a [personal access token](https://developer.squareup.com/docs/build-basics/access-tokens)
for your own seller account. In the [Developer Console](https://developer.squareup.com/apps),
open an application, then Credentials → Production → Show. Sprites sends
`Authorization: Bearer <token>` to `https://connect.squareup.com`. Sandbox
uses a different host. Square grants the token full access, so the gateway
restricts it to the reads below. They can expose customer and sales data.

The probe uses [Retrieve merchant](https://developer.squareup.com/reference/square/merchants-api/retrieve-merchant)
with the literal ID `me`. One free lookup returns the current seller without
listing locations or requiring any sales. A 200 must contain a `merchant`
object with a non-empty string `merchant.id` and no `errors`.

| Route | Square reference |
| --- | --- |
| `GET /v2/merchants/me` | [Retrieve merchant](https://developer.squareup.com/reference/square/merchants-api/retrieve-merchant) |
| `GET /v2/locations` | [List locations](https://developer.squareup.com/reference/square/locations-api/list-locations) |
| `GET /v2/locations/:location_id` | [Retrieve location](https://developer.squareup.com/reference/square/locations-api/retrieve-location) |
| `GET /v2/customers` | [List customers](https://developer.squareup.com/reference/square/customers-api/list-customers) |
| `GET /v2/customers/:customer_id` | [Retrieve customer](https://developer.squareup.com/reference/square/customers-api/retrieve-customer) |
| `GET /v2/catalog/list` | [List catalog](https://developer.squareup.com/reference/square/catalog-api/list-catalog) |
| `GET /v2/catalog/object/:object_id` | [Retrieve catalog object](https://developer.squareup.com/reference/square/catalog-api/retrieve-catalog-object) |
| `POST /v2/orders/search` | [Search orders](https://developer.squareup.com/reference/square/orders-api/search-orders) |
| `GET /v2/orders/:order_id` | [Retrieve order](https://developer.squareup.com/reference/square/orders-api/retrieve-order) |
| `GET /v2/invoices` | [List invoices](https://developer.squareup.com/reference/square/invoices-api/list-invoices) |
| `GET /v2/invoices/:invoice_id` | [Get invoice](https://developer.squareup.com/reference/square/invoices-api/get-invoice) |
| `GET /v2/payments` | [List payments](https://developer.squareup.com/reference/square/payments-api/list-payments) |
| `GET /v2/payments/:payment_id` | [Get payment](https://developer.squareup.com/reference/square/payments-api/get-payment) |

- Invoice IDs such as `inv:0-…` contain `:`, and Square's
  [Get invoice](https://developer.squareup.com/reference/square/invoices-api/get-invoice)
  example percent-encodes it (`inv%3A0-…`), so `path_param` adds `:` and `%`
  to the default set. Encoded separators are still refused by the gateway's
  safe-path rule. List invoices
  takes `location_id` in the query. Order search takes location IDs in a
  JSON body and is the only POST.
- [Square-Version](https://developer.squareup.com/docs/build-basics/versioning)
  passes both ways. The probe omits it, so the application's default applies.
- [API pricing](https://developer.squareup.com/us/en/online-payment-apis):
  the probe, reads and order search are free. None triggers a
  [transaction fee](https://developer.squareup.com/docs/payments-pricing).
- [Errors and rate limits](https://developer.squareup.com/docs/build-basics/general-considerations/handling-errors):
  `errors` is an array of objects with `category`, `code` and optional
  `detail` and `field`. Bad tokens return 401, which Sprites handles without
  a rule. Back off exponentially with jitter on 429 `RATE_LIMITED`.
- No writes: charging, refunding, publishing invoices or editing orders
  could affect real sales. OAuth, keys, billing, team members, account
  settings and webhook subscriptions are outside the reporting scope.

## Verification

On 2026-12-14 both `node scripts/check-connectors.mjs square` and the AJV
draft 2020 schema check passed. With a made-up token,
`node scripts/probe.mjs square --key-env BOGUS` classified HTTP 401 as
`invalid_api_key`. Curl returned 401 `UNAUTHORIZED` for all 13 routes with
the same token. The probe returned `AUTHENTICATION_ERROR` without echoing it.
No real token was available, so the probe has not run with a real key.
The success assertions follow Square's documented response. There is no fixture.

## Icons

The [Square logo from Simple Icons v14](https://cdn.jsdelivr.net/npm/simple-icons@v14/icons/square.svg)
([CC0 1.0](https://cdn.jsdelivr.net/npm/simple-icons@v14/LICENSE.md)) uses
`#3E4348` in `icon.svg` and `currentColor` in `mark.svg`. Square's trademark
identifies the service; no trademark licence is claimed.
