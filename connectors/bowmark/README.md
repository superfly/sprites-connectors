# Bowmark

Community submission (`owner: community`), not submitted by Bowmark.

## Docs

- [Bearer authentication and base URL](https://bowmark.ai/docs/http-api#base-url-and-auth)
  ([create a key](https://bowmark.ai/dashboard/keys))
- [`GET /v1/library`](https://bowmark.ai/docs/http-api#get-v1library) checks the key
  without visiting a site, spending runs or reading private script source.
  This is the only forwarded route. Query a hostname with `minimal=true` for a
  one-line coverage check or search by task for function arguments and return types.

The probe and the flights example request JSON with `Accept: application/json`.
Other library requests return Markdown by default. The
[OpenAPI spec](https://api.bowmark.ai/openapi.json) requires a `library` string and
a `queries` array on JSON success. The probe also checks that `error` is absent.

Both [saved script reads](https://bowmark.ai/docs/http-api#saved-scripts) can return
source containing secrets, so neither is forwarded. Execution can incur
[charges](https://bowmark.ai/docs/pricing) or act on [signed-in sites](https://bowmark.ai/docs/signed-in-sites).
Script writes, execution, files, sign-ins, usage and account management are excluded.
Bowmark documents [no per-minute limit](https://bowmark.ai/docs/http-api#status-codes);
the concurrency limit applies to runs, not library lookups.

## Verification

Tested directly against `api.bowmark.ai` on 2027-01-01.

- The probe and both examples returned HTTP 401 with a made-up key. The probe
  classified it as `invalid_api_key`. JSON responses included `ok: false`,
  `status: "needs_user"` and an `error` string. The carrier example returned Markdown.
- The connector check and AJV schema validation passed.
- The probe has not run with a real key. No fixture was recorded.

## Icons

Both files use the inline `logo__mark` from [Bowmark's homepage](https://bowmark.ai/).
`icon.svg` uses the site's `--bm-mark` colour `#6DB300`; `mark.svg` uses `currentColor`.
[Bowmark's terms (§9)](https://bowmark.ai/terms) reserve its trademark rights and
do not grant a logo licence. Confirm permission to distribute the mark before release.
