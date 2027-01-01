# Bowmark

Community submission (`owner: community`), not submitted by Bowmark.

## Docs

- [Authentication](https://bowmark.ai/docs/http-api#base-url-and-auth): create a
  [dashboard key](https://bowmark.ai/dashboard/keys). The gateway sends it as
  `Authorization: Bearer <key>` to `https://api.bowmark.ai`.
- [`GET /v1/library`](https://bowmark.ai/docs/http-api#get-v1library) looks up functions
  without visiting sites. The probe uses `?query=example.com` and `Accept: application/json`
  because the default is Markdown. Sprites can forward `Accept` for the same choice.
  The [OpenAPI spec](https://api.bowmark.ai/openapi.json) requires a `library` string
  and a `queries` array on success. The probe also checks that `error` is absent.
- [`GET /v1/scripts`](https://bowmark.ai/docs/http-api#saved-scripts) lists saved scripts.
  The `SavedScript` schema includes source code, so the free library probe avoids
  retrieving private code during setup.
- [`GET /v1/scripts/:ref`](https://bowmark.ai/docs/http-api#saved-scripts) reads one
  script. Use its UUID for names outside the gateway's default identifier alphabet.

[Pricing](https://bowmark.ai/docs/pricing) makes library lookups free and lists no
fee for reading scripts. None of these requests starts a run. Bowmark documents
[no per-minute limit](https://bowmark.ai/docs/http-api#status-codes); the 16 concurrent
run limit (429) applies to execution. Missing or invalid keys return 401, which
Sprites classifies without a custom rule. A 502 can be plain text.

Excluded: usage, billing, keys, users, members, account settings and sign-ins;
script saves (which can overwrite by name) and deletes; files and paid AI calls.
[Runs](https://bowmark.ai/docs/http-api#post-v1run), saved-script execution and direct
site calls can spend money or act on [signed-in sites](https://bowmark.ai/docs/signed-in-sites).
The gateway cannot restrict scripts to reads. Public recipes and OpenAPI specs need
no key. Site and manifest lookups also answered 200 with a bogus key, so are omitted.

## Verification

On 2027-01-01, `node scripts/check-connectors.mjs bowmark` and AJV 5 validation
against `v1/schema.json` (draft 2020) passed. `scripts/probe.mjs` classified a
made-up key as `invalid_api_key`. Direct curl requests with that key to the library
(`example.com` and `flights`), `/v1/scripts` and `/v1/scripts/example` all returned
HTTP 401 with `ok: false`, `status: "needs_user"` and an `error` string. None echoed the key.

No real key was available. The success assertions follow the documented response;
the probe has not run with a real key and there is no fixture.

## Icons

Both files use the inline `logo__mark` from [Bowmark's homepage](https://bowmark.ai/).
`icon.svg` uses the site's `--bm-mark` colour `#6DB300`; `mark.svg` uses `currentColor`.
Bowmark trademark, used to identify the service; no licence claimed.
