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
Check `budget_name` before writing. Bulk deletes and changes to balance history
can be permanent.

The [subscription](https://lunchmoney.app/pricing) includes API access.
The gateway forwards [rate limit headers](https://developers.lunchmoney.app/rate-limits),
including `Retry-After` on 429.

### Coverage

The connector allows 62 of 65 operations in the
[v2.11.4 specification](https://developers.lunchmoney.app/v2/openapi).
The three settings routes under `/me` are read-only to exclude
[user and account management](../../CONTRIBUTING.md#which-requests-are-allowed).
Paths below are relative to `/v2`.

| Resource | Operations |
| --- | --- |
| [User and preferences](https://developers.lunchmoney.app/v2/docs#tag/me) | GET only on `/me`, `/me/account/settings`, `/me/user/settings` and `/me/user/account/settings`. |
| [Categories](https://developers.lunchmoney.app/v2/docs#tag/categories), [tags](https://developers.lunchmoney.app/v2/docs#tag/tags), [manual accounts](https://developers.lunchmoney.app/v2/docs#tag/manual-accounts) | GET and POST on each collection. GET, PUT and DELETE by ID. |
| [Plaid accounts](https://developers.lunchmoney.app/v2/docs#tag/plaid-accounts) | GET the collection or an account. POST `/plaid_accounts/fetch`. |
| [Manual crypto](https://developers.lunchmoney.app/v2/docs#tag/crypto-manual) | GET and POST on `/cryptocurrencies` and `/crypto/manual`. GET, PUT and DELETE on `/crypto/manual/:id`. |
| [Synced crypto](https://developers.lunchmoney.app/v2/docs#tag/crypto-synced) | GET the collection, account or symbol. POST a refresh. |
| [Balance history](https://developers.lunchmoney.app/v2/docs#tag/balance-history) | GET the collection. GET, PUT and DELETE by account or synced symbol. DELETE individual entries. PUT details for a deleted account. |
| [Recurring items](https://developers.lunchmoney.app/v2/docs#tag/recurring-items) | GET the collection or an item. |
| [Transactions](https://developers.lunchmoney.app/v2/docs#tag/transactions), [bulk](https://developers.lunchmoney.app/v2/docs#tag/transactions-bulk) | GET, POST, PUT and DELETE on `/transactions`. GET, PUT and DELETE by ID. Bulk DELETE takes a JSON body with an `ids` array. |
| [Groups](https://developers.lunchmoney.app/v2/docs#tag/transactions-group), [splits](https://developers.lunchmoney.app/v2/docs#tag/transactions-split) | POST to group or split. DELETE to ungroup or unsplit. |
| [Attachments](https://developers.lunchmoney.app/v2/docs#tag/transactions-files) | POST a file to a transaction. GET a signed URL or DELETE by file ID. |
| [Budgets](https://developers.lunchmoney.app/v2/docs#tag/budgets), [summary](https://developers.lunchmoney.app/v2/docs#tag/summary) | GET `/budgets/settings` and `/summary`. PUT and DELETE on `/budgets`. |

- The manifest lists all four account types explicitly for
  `/balance_history/:account_type/:account_id`. Otherwise the gateway reserves
  `deleted` for the separate details route and blocks deleted-account history.
- For [transaction pagination](https://developers.lunchmoney.app/pagination),
  advance `offset` by the number of results while `has_more` is true.
- A Plaid refresh may import transactions. Deleting a manual crypto balance
  with history requires an explicit `keep_history` choice.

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

Use the returned file ID with `GET /v2/transactions/attachments/:file_id`.
Fetch the signed URL without credentials and keep it private.

## Verification

On 2026-12-24, `node scripts/check-connectors.mjs lunchmoney` and the AJV
Draft 2020-12 schema check passed.

- The live probe passed all four assertions with a test-budget token (200).
  An invalid token returned 401 (`invalid_api_key`). No fixture was recorded.
- All 62 allowed operations succeeded against the [mock API](https://developers.lunchmoney.app/introduction).
  The route matcher rejected all three settings writes.
- Multipart upload, signed URL lookup and attachment deletion passed on a
  temporary Sprite using a Custom API connector to the mock API.

## Icons

`icon.svg` uses the [color emblem](https://lunchmoney.app/assets/images/media-kit/LunchMoney_Emblem_RGB.png)
from the [Lunch Money media kit](https://lunchmoney.app/media-kit/).
Lunch Money [provided and approved](https://discord.com/channels/842337014556262411/1134594318414389258/1587168408301207826)
the grayscale emblem for `mark.svg`. Lunchbag Labs, Inc. retains all trademark rights.
