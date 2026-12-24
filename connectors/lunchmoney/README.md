# Lunch Money

Community connector for [Lunch Money](https://lunchmoney.app/). It allows 62 of the 65 operations in the [v2.11.4 OpenAPI specification](https://developers.lunchmoney.app/v2/openapi) using an explicit method and path allowlist.

## Connect a budget

Select a [test budget](https://developers.lunchmoney.app/getting-started) before creating a personal access token on the [Developers page](https://my.lunchmoney.app/developers). Sprites sends the token as a bearer credential to `https://api.lunchmoney.dev`. Saving or testing it calls [GET /v2/me](https://developers.lunchmoney.app/v2/docs#tag/me/GET/me) and checks for integer user and budget IDs and the absence of both `error` and `errors`. An invalid token returns 401. The response also includes the user's name, email and budget name. Keep it private.

Personal tokens have no granular scopes. Grant access only to Sprites acting on your behalf, as required by the [API terms](https://lunchmoney.app/terms-api). The [subscription](https://lunchmoney.app/pricing) includes API access. Lunch Money lists no separate per-request fee.

**Writes and deletes.** Verify `account_id` and `budget_name` before making changes. A Sprite can delete transactions in bulk, erase balance history and change budget amounts. Some changes are irreversible. A Plaid refresh may import transactions. If a manual crypto balance has history, its deletion requires an explicit `keep_history` choice.

## Coverage

All paths below are relative to `/v2`. Links point to the corresponding sections of the [API reference](https://developers.lunchmoney.app/v2/docs).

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

The [contribution guide](../../CONTRIBUTING.md#which-requests-are-allowed) excludes user and account management. The connector therefore omits all three `PUT` operations under `/me`. Those operations can change the budget currency, display preferences across budgets and automatic transaction review defaults. Updating budget amounts through `PUT /budgets` remains available.

The manifest expands `/balance_history/:account_type/:account_id` into the four documented account types. The gateway reserves literal segments such as `deleted` because of the separate `/balance_history/deleted/:account_id/details` route. Listing the types explicitly keeps deleted-account history reachable and rejects unknown types. The shared path parameter rule accommodates IDs and crypto symbols of up to 25 characters, including periods, dollar signs, plus signs and hyphens.

For [pagination](https://developers.lunchmoney.app/pagination), increase `offset` by the number of transactions received while `has_more` is true. The gateway forwards [rate limit headers](https://developers.lunchmoney.app/rate-limits), including `Retry-After` for 429 responses.

## Receipt uploads

Set `LUNCHMONEY_BASE` to the connector URL shown by Sprites, without a trailing slash or `/v2`. Use a transaction ID in a test budget. This example adds a real attachment when connected.

```sh
curl --fail-with-body \
  -F 'file=@receipt.png;type=image/png' \
  -F 'notes=Test receipt' \
  "${LUNCHMONEY_BASE}/v2/transactions/${TRANSACTION_ID}/attachments"
```

Let curl set the multipart boundary. The `file` part is required and `notes` is optional. Lunch Money accepts JPEG, PNG, PDF, HEIC and HEIF files under 10 MB. The [Sprites gateway body limit](../revai/README.md) is 8,000,000 bytes including multipart overhead.

A successful upload returns 201 and a file ID. Request `include_files=true` when listing transactions to see file metadata. Use the file ID with `GET /v2/transactions/attachments/:file_id` and fetch the resulting signed URL directly without credentials. Treat the URL as private. To remove the attachment, send DELETE to that same connector path.

## Verification

```sh
node scripts/check-connectors.mjs lunchmoney
npx --yes ajv-cli@5 validate --spec=draft2020 --strict=false -s v1/schema.json -d connectors/lunchmoney/connector.json
node scripts/probe.mjs lunchmoney --key-env LUNCHMONEY_TOKEN
```

The last command reads a personal token from the environment. With a test-budget token, the live `GET /v2/me` probe returned 200 and passed all four assertions. An invalid token returned 401 (`invalid_api_key`). No live response was saved. The probe also passed against the [mock API](https://developers.lunchmoney.app/introduction) with a dummy token.

All 62 allowed operations returned successful responses across direct mock API tests using example payloads and mock record IDs. The repository’s route matcher rejected all three settings writes.

A separate smoke test ran on a temporary Sprite through the hosted gateway using a Custom API connector pointed at the mock server. The user and transaction reads both returned 200. An upload without a file returned 400 as expected. A multipart PNG upload returned 201 with matching filename, content type, size and notes. The signed URL lookup returned 200 with an HTTPS URL and expiry, and attachment deletion returned 204.

This verifies multipart forwarding through the gateway. The test did not load this community manifest into the hosted gateway, follow the signed URL or verify file persistence.

## Artwork

Both SVGs embed the original [emblem PNG](https://lunchmoney.app/assets/images/media-kit/LunchMoney_Emblem_RGB.png) from the [Lunch Money media kit](https://lunchmoney.app/media-kit/). The mark uses its luminance to mask a single `currentColor` fill. The emblem is a trademark of Lunchbag Labs, Inc. All rights reserved.
