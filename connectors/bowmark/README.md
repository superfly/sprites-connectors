# Bowmark

Community submission (`owner: community`), not submitted by Bowmark.

## Docs

- [Bearer authentication and base URL](https://bowmark.ai/docs/http-api#base-url-and-auth)
  ([create a key](https://bowmark.ai/dashboard/keys))
- [`GET /v1/library`](https://bowmark.ai/docs/http-api#get-v1library) checks the key
  without visiting a site, spending runs or reading private script source.
- [`GET /v1/scripts`](https://bowmark.ai/docs/http-api#saved-scripts) lists saved
  scripts, including their source.
- [`GET /v1/scripts/:ref`](https://bowmark.ai/docs/http-api#saved-scripts) reads one
  script by name or ID. Use its UUID if the name contains spaces or punctuation
  other than `-` and `_`.

The probe and the library example request JSON with `Accept: application/json`.
Other library requests return Markdown by default. The
[OpenAPI spec](https://api.bowmark.ai/openapi.json) requires a `library` string and
a `queries` array on JSON success. The probe also checks that `error` is absent.

None of the allowed routes starts a [billable run](https://bowmark.ai/docs/pricing).
Runs can act on [signed-in sites](https://bowmark.ai/docs/signed-in-sites), so the
connector excludes execution as well as script writes and account management.

## Verification

Tested directly against `api.bowmark.ai` on 2027-01-01.

- All three allowed routes returned HTTP 401 with a made-up key. The probe
  classified it as `invalid_api_key`.
- The connector check and AJV schema validation passed.
- The probe has not run with a real key. No fixture was recorded.

## Icons

Both files use the inline `logo__mark` from [Bowmark's homepage](https://bowmark.ai/).
`icon.svg` uses the site's `--bm-mark` colour `#6DB300`; `mark.svg` uses `currentColor`.
[Bowmark's terms (§9)](https://bowmark.ai/terms) reserve its trademark rights and
do not grant a logo licence. Confirm permission to distribute the mark before release.
