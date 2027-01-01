# Lunch Money

Community connector (`owner: community`) for [Lunch Money](https://lunchmoney.app/).

## Docs

Select a [test budget](https://developers.lunchmoney.app/getting-started) and
create a personal access token on the [Developers page](https://my.lunchmoney.app/developers).
Sprites sends `Authorization: Bearer <token>` to `https://api.lunchmoney.dev`.
Personal tokens have no granular scopes. Under the [API terms](https://lunchmoney.app/terms-api),
grant access only to Sprites acting on your behalf.

The [`GET /v2/me` probe](https://developers.lunchmoney.app/v2/docs#tag/me/GET/me)
checks for integer `id` and `account_id` values and no `error` or `errors` fields.
Check `budget_name` before writing. Existing Lunch Money rules
can delete transactions when you update them, including in bulk.

The [subscription](https://lunchmoney.app/pricing) includes API access.
The gateway forwards [rate limit headers](https://developers.lunchmoney.app/rate-limits),
including `Retry-After` on 429.

### Coverage

The connector allows 48 of 65 operations in the
[v2.11.4 specification](https://developers.lunchmoney.app/v2/openapi).
It blocks all DELETE requests and the endpoint that issues receipt download links.
The three settings routes under `/me` are read-only to exclude
[user and account management](../../CONTRIBUTING.md#which-requests-are-allowed).
Paths below are relative to `/v2`.

| Resource | Operations |
| --- | --- |
| [User and preferences](https://developers.lunchmoney.app/v2/docs#tag/me) | GET only on `/me`, `/me/account/settings`, `/me/user/settings` and `/me/user/account/settings`. |
| [Categories](https://developers.lunchmoney.app/v2/docs#tag/categories), [tags](https://developers.lunchmoney.app/v2/docs#tag/tags), [manual accounts](https://developers.lunchmoney.app/v2/docs#tag/manual-accounts) | GET and POST on each collection. GET and PUT by ID. |
| [Plaid accounts](https://developers.lunchmoney.app/v2/docs#tag/plaid-accounts) | GET the collection or an account. POST `/plaid_accounts/fetch`. |
| [Manual crypto](https://developers.lunchmoney.app/v2/docs#tag/crypto-manual) | GET and POST on `/cryptocurrencies` and `/crypto/manual`. GET and PUT on `/crypto/manual/:id`. |
| [Synced crypto](https://developers.lunchmoney.app/v2/docs#tag/crypto-synced) | GET the collection, account or symbol. POST a refresh. |
| [Balance history](https://developers.lunchmoney.app/v2/docs#tag/balance-history) | GET the collection. GET and PUT by account or synced symbol. PUT details for a deleted account. |
| [Recurring items](https://developers.lunchmoney.app/v2/docs#tag/recurring-items) | GET the collection or an item. |
| [Transactions](https://developers.lunchmoney.app/v2/docs#tag/transactions), [bulk](https://developers.lunchmoney.app/v2/docs#tag/transactions-bulk) | GET, POST and PUT on `/transactions`. GET and PUT by ID. |
| [Groups](https://developers.lunchmoney.app/v2/docs#tag/transactions-group), [splits](https://developers.lunchmoney.app/v2/docs#tag/transactions-split) | POST to group or split. |
| [Attachments](https://developers.lunchmoney.app/v2/docs#tag/transactions-files) | POST a file to a transaction. Read metadata with `include_files=true` on transaction requests. |
| [Budgets](https://developers.lunchmoney.app/v2/docs#tag/budgets), [summary](https://developers.lunchmoney.app/v2/docs#tag/summary) | GET `/budgets/settings` and `/summary`. PUT on `/budgets`. |

- The manifest lists all four account types explicitly for
  `/balance_history/:account_type/:account_id`. Otherwise the gateway reserves
  `deleted` for the separate details route and blocks deleted-account history.
- For [transaction pagination](https://developers.lunchmoney.app/pagination),
  advance `offset` by the number of results while `has_more` is true.
- A Plaid refresh may import transactions.

### Receipt uploads

Set `LUNCHMONEY_BASE` to the gateway URL without a trailing slash or `/v2`.
Set `TRANSACTION_ID` to a transaction in your test budget. This command
attaches a receipt to it.

```sh
curl --fail-with-body \
  -F 'file=@receipt.png;type=image/png' \
  -F 'notes=Test receipt' \
  "${LUNCHMONEY_BASE}/v2/transactions/${TRANSACTION_ID}/attachments"
```

Let curl set the multipart boundary. The `notes` field is optional.
Lunch Money accepts JPEG, PNG, PDF, HEIC and HEIF files under 10 MB.
The [gateway limit](../revai/README.md) is 8,000,000 bytes including multipart overhead.

The upload returns metadata, including the filename and any notes. These
can contain private information. View or remove the file in Lunch Money.

## Verification

`node scripts/check-connectors.mjs lunchmoney` and the AJV
Draft 2020-12 schema check passed.

- The live probe passed all four assertions with a test-budget token (200).
  An invalid token returned 401 (`invalid_api_key`). No fixture was recorded.
- All 48 allowed operations succeeded against the [mock API](https://developers.lunchmoney.app/introduction).
  The route matcher rejected all DELETE requests in the spec, the receipt
  download route and all three settings writes.
- A temporary Sprite uploaded a multipart receipt to the mock API through
  a Custom API connector. The response matched the file metadata and notes.

## Icons

Both icons use SVG paths. `icon.svg` follows the [color emblem](https://lunchmoney.app/assets/images/media-kit/LunchMoney_Emblem_RGB.png)
from the [Lunch Money media kit](https://lunchmoney.app/media-kit/).
`mark.svg` uses `currentColor` and follows the grayscale emblem that
[Lunch Money supplied and approved](https://discord.com/channels/842337014556262411/1134594318414389258/1587168408301207826).
Lunchbag Labs, Inc. retains all trademark rights.
