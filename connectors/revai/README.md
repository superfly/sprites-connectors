# Rev AI

Community submission (`owner: community`), not submitted by Rev AI.

## Docs

- Authentication and base URL:
  https://docs.rev.ai/api/asynchronous/get-started and
  https://docs.rev.ai/api/security#access-token. Base URL
  `https://api.rev.ai` (US deployment), `Authorization: Bearer <token>`.
  Users generate tokens at https://www.rev.ai/access-token; each token is
  shown once and accounts may hold at most two active tokens at a time.
  The overview pages for Language Identification and Forced Alignment
  mistakenly mention a query parameter, while their Get Started guides and
  OpenAPI specs (`Security: AccessToken`, HTTP `bearer`) use
  `Authorization: Bearer <token>`.
- US deployment only: https://docs.rev.ai/api/global-deployments and
  https://docs.rev.ai/resources/tutorials/get-started-api-global-deployment-eu.
  The EU deployment uses a separate host (`https://ec1.api.rev.ai`) and
  separate EU accounts; a connector has one `base_url`, so EU accounts are
  not covered and a notice says so.
- Probe: `GET /speechtotext/v1/account`,
  https://docs.rev.ai/api/asynchronous/reference/accounts/getaccount.
  Read-only, returns account metadata and balances, and costs nothing.
  Documented 200 response:
  `{"email", "free_balance", "purchased_balance", "total_balance", "invoiced_balance", "balance_seconds", "hipaa_enabled"}`.
  Asserts `email` is non-empty text, `total_balance` is a number,
  `hipaa_enabled` is a boolean, and `title` and `error` (Rev AI's error
  fields) are absent. `invoiced_balance` is omitted from assertions because
  the OpenAPI spec documents it as null unless the account has invoicing;
  `balance_seconds` is omitted because it is documented as deprecated. A
  missing, empty or wrong token returns HTTP 401, so no `errors` rule is
  needed.
- Routes, each documented in Rev AI's API reference:
  - Asynchronous Speech-to-Text
    (https://docs.rev.ai/api/asynchronous/reference, base path
    `/speechtotext/v1`):
    - `GET /speechtotext/v1/account`:
      https://docs.rev.ai/api/asynchronous/reference/accounts/getaccount
    - `GET /speechtotext/v1/jobs`:
      https://docs.rev.ai/api/asynchronous/reference/jobs/getlistofjobs
    - `POST /speechtotext/v1/jobs`:
      https://docs.rev.ai/api/asynchronous/reference/jobs/submittranscriptionjob
    - `GET /speechtotext/v1/jobs/:id`:
      https://docs.rev.ai/api/asynchronous/reference/jobs/getjobbyid
    - `GET /speechtotext/v1/jobs/:id/transcript`:
      https://docs.rev.ai/api/asynchronous/reference/transcripts/gettranscriptbyid
    - `GET /speechtotext/v1/jobs/:id/transcript/translation/:language`:
      https://docs.rev.ai/api/asynchronous/reference/transcripts/gettranslatedtranscriptbyid
    - `GET /speechtotext/v1/jobs/:id/transcript/summary`:
      https://docs.rev.ai/api/asynchronous/reference/transcripts/gettranscriptsummarybyid
    - `GET /speechtotext/v1/jobs/:id/captions`:
      https://docs.rev.ai/api/asynchronous/reference/captions/getcaptions
    - `GET /speechtotext/v1/jobs/:id/captions/translation/:language`:
      https://docs.rev.ai/api/asynchronous/reference/captions/gettranslatedcaptions
  - Custom Vocabulary
    (https://docs.rev.ai/api/custom-vocabulary and
    https://docs.rev.ai/api/custom-vocabulary/reference; the overview and
    Get Started pages put these under `/speechtotext/v1`, whereas the
    OpenAPI YAML omits `/speechtotext/v1` from `servers` — live checks
    confirm `/speechtotext/v1/vocabularies` returns 401 and `/vocabularies`
    returns 404):
    - `GET /speechtotext/v1/vocabularies`:
      https://docs.rev.ai/api/custom-vocabulary/reference/vocabularies/getcustomvocabularies
    - `POST /speechtotext/v1/vocabularies`:
      https://docs.rev.ai/api/custom-vocabulary/reference/vocabularies/submitcustomvocabulary
    - `GET /speechtotext/v1/vocabularies/:id`:
      https://docs.rev.ai/api/custom-vocabulary/reference/vocabularies/getcustomvocabulary
  - Language Identification
    (https://docs.rev.ai/api/language-identification/reference):
    - `GET /languageid/v1/jobs`:
      https://docs.rev.ai/api/language-identification/reference/jobs/getlistoflanguageidentificationjobs
    - `POST /languageid/v1/jobs`:
      https://docs.rev.ai/api/language-identification/reference/jobs/submitlanguageidentificationjob
    - `GET /languageid/v1/jobs/:id`:
      https://docs.rev.ai/api/language-identification/reference/jobs/getlanguageidentificationjobbyid
    - `GET /languageid/v1/jobs/:id/result`:
      https://docs.rev.ai/api/language-identification/reference/jobs/getlanguageidentificationresultbyid
  - Sentiment Analysis
    (https://docs.rev.ai/api/sentiment-analysis/reference):
    - `GET /sentiment_analysis/v1/jobs`:
      https://docs.rev.ai/api/sentiment-analysis/reference/jobs/getlistofsentimentanalysisjobs
    - `POST /sentiment_analysis/v1/jobs`:
      https://docs.rev.ai/api/sentiment-analysis/reference/jobs/submitsentimentanalysisjob
    - `GET /sentiment_analysis/v1/jobs/:id`:
      https://docs.rev.ai/api/sentiment-analysis/reference/jobs/getsentimentanalysisjobbyid
    - `GET /sentiment_analysis/v1/jobs/:id/result`:
      https://docs.rev.ai/api/sentiment-analysis/reference/jobs/getsentimentanalysisresultbyid
  - Topic Extraction
    (https://docs.rev.ai/api/topic-extraction/reference):
    - `GET /topic_extraction/v1/jobs`:
      https://docs.rev.ai/api/topic-extraction/reference/jobs/getlistoftopicextractionjobs
    - `POST /topic_extraction/v1/jobs`:
      https://docs.rev.ai/api/topic-extraction/reference/jobs/submittopicextractionjob
    - `GET /topic_extraction/v1/jobs/:id`:
      https://docs.rev.ai/api/topic-extraction/reference/jobs/gettopicextractionjobbyid
    - `GET /topic_extraction/v1/jobs/:id/result`:
      https://docs.rev.ai/api/topic-extraction/reference/jobs/gettopicextractionresultbyid
  - Forced Alignment
    (https://docs.rev.ai/api/alignment/reference):
    - `GET /alignment/v1/jobs`:
      https://docs.rev.ai/api/alignment/reference/jobs/getlistofalignmentjobs
    - `POST /alignment/v1/jobs`:
      https://docs.rev.ai/api/alignment/reference/jobs/submitalignmentjob
    - `GET /alignment/v1/jobs/:id`:
      https://docs.rev.ai/api/alignment/reference/jobs/getalignmentjobbyid
    - `GET /alignment/v1/jobs/:id/transcript`:
      https://docs.rev.ai/api/alignment/reference/jobs/getalignmenttranscriptbyid
  - Job ids (e.g. `Umx5c6F7pH7r`, `cvgnDwmB6iXevn`) and translation target
    language codes (`en`, `en-us`, `pt-br`, `es-la`, etc.) all match the
    default `:param` pattern `[A-Za-z0-9_-]+`.
- Headers: `accept` is in `forward_request_headers` because `/transcript`,
  `/transcript/translation/:language`, `/transcript/summary`, `/captions`,
  `/captions/translation/:language` and `/alignment/v1/jobs/:id/transcript`
  select output format via the `Accept` header (and return 406 on
  unsupported values such as `*/*`), and the Get Started guides / OpenAPI
  specs also send vendor `Accept` media types on `/languageid/v1/jobs/:id/result`
  (`application/vnd.rev.languageid.v1.0+json`),
  `/sentiment_analysis/v1/jobs/:id/result`
  (`application/vnd.rev.sentiment.v1.0+json`) and
  `/topic_extraction/v1/jobs/:id/result`
  (`application/vnd.rev.topic.v1.0+json`). Rev AI documents no custom
  response headers (such as `Retry-After` or a request-id header), and none
  appeared on live 401 responses, so `forward_response_headers` is omitted.
- Pricing and billing: https://www.rev.ai/pricing and
  https://docs.rev.ai/api/asynchronous#billing and
  https://docs.rev.ai/api/asynchronous/billing. New accounts receive free
  credits equivalent to 5 hours of Reverb ASR. Machine transcription
  (`transcriber: "machine"`, the default Reverb model; `low_cost` and
  `fusion` were deprecated in July–August 2026 so the OpenAPI `transcriber`
  enum is only `machine` and `human`) bills per second with a 15-second
  minimum ($0.20/hr English, $0.30/hr foreign languages; multi-channel
  `speaker_channels_count` bills per channel). Rev AI's pricing page also
  lists Whisper Large at $0.005/min. Human transcription
  (`transcriber: "human"`) bills $1.99/min (plus optional `rush` +$1.25/min
  and `verbatim` +$0.50/min add-ons); `docs.rev.ai/api/asynchronous#billing`
  documents a 1-minute minimum for human transcription (while
  `rev.ai/pricing` prints 15 seconds). A human job with `test_mode: true`
  returns a dummy transcript without charge. Translation and summarization bill
  $0.002/min (standard) or $0.025/min (premium); language identification and
  forced alignment bill $0.003/min (15-second minimum); sentiment analysis
  and topic extraction bill $0.0008 per 10 words.
- Timeouts and upload limits: all job submissions are asynchronous and
  return immediately with `status: in_progress`, so no call blocks against
  the gateway's 120-second response header deadline. Direct
  `multipart/form-data` uploads are capped at 8,000,000 bytes (8 MB) by
  the Sprites gateway. For larger files, pass `source_config.url`.
  Rev AI documents 2 GB multipart and 5 TB URL limits for asynchronous
  speech-to-text.
- Rate limits: https://docs.rev.ai/api/asynchronous#api-limits (10,000
  transcription submissions per 10 minutes, 500 processed per 10 minutes,
  maximum 17-hour audio duration (6 hours for Telugu), 5 concurrent multipart uploads) and
  https://docs.rev.ai/api/custom-vocabulary#api-limits (150 custom
  vocabulary submissions per 2 minutes; up to 6,000 phrases for English,
  1,000 for other languages). Sentiment analysis and topic extraction cap
  inputs at 14,000 words.
- Errors: https://docs.rev.ai/api/asynchronous#error-codes. 4xx errors
  return RFC 7807 `application/problem+json` objects with `title`,
  `status`, and optional `type`, `detail`, `parameters`, `current_value`
  and `allowed_values` (one documented HIPAA 403 example returns
  `{"error": "HIPAA user is not allowed to use MediaUrl"}`). 401 is
  authorization denied; 403 is deployment access denied or HIPAA
  restriction; 404 is resource not found; 405 is invalid job properties;
  406 is unsupported `Accept` output format; 409 is invalid job state
  (retryable while a job is still in progress); 413 is payload too large;
  429, 502, 503 and 504 are documented as retryable.
- Left out on purpose:
  - All six `DELETE` routes (`DELETE /speechtotext/v1/jobs/:id`,
    `DELETE /speechtotext/v1/vocabularies/:id`,
    `DELETE /languageid/v1/jobs/:id`,
    `DELETE /sentiment_analysis/v1/jobs/:id`,
    `DELETE /topic_extraction/v1/jobs/:id`,
    `DELETE /alignment/v1/jobs/:id`): destructive permanent deletion of
    jobs, media, transcripts or reusable custom vocabularies anywhere on
    the account. Rev AI auto-deletes jobs after 30 days and supports
    per-job `delete_after_seconds` on submission.
  - Streaming Speech-to-Text API: WebSocket streaming
    (`wss://api.rev.ai/speechtotext/v1/stream`, which uses `access_token`
    query-parameter auth over WebSocket) and RTMP live streaming
    (`POST /speechtotext/v1/live_stream/rtmp`, which uses Bearer auth to
    start a live RTMP ingest stream rather than an asynchronous job).
  - EU deployment (`https://ec1.api.rev.ai`): separate origin and separate
    EU account.
  - Rev AI has no REST endpoints for managing access tokens, billing or
    users.

## Verification

On 2026-12-10 `BOGUS=not-a-real-key node scripts/probe.mjs revai --key-env BOGUS`
returned HTTP 401 `{"title":"Authorization has been denied for this request.","status":401}`
and was classified `invalid_api_key`. Missing `Authorization` and an empty
`Authorization: Bearer ` header returned the same 401. Every allowed route
and method answered HTTP 401 to the made-up key, while unknown paths
(`GET /speechtotext/v1/doesnotexist`, `GET /doesnotexist`, and
`GET /vocabularies`) answered HTTP 404, confirming every forwarded path
exists.

**The probe has not been run with a real key**, and no fixture is recorded;
no Rev AI access token was available. The assertions follow the documented
`GET /speechtotext/v1/account` response. Checked offline with
`scripts/lib/expect.mjs`: the documented account object passes, while a
401 Problem Details object, an `{"error": ...}` object, and a response
missing `email`, `total_balance`, or `hipaa_enabled` fail.

`node scripts/check-connectors.mjs revai` and the ajv schema check pass.

## Icons

Both icons are the spiral logomark from Rev's official black wordmark SVG
served on https://www.rev.com/
(`https://cdn.prod.website-files.com/65dd0e80788a2f545d95cd65/66c50188ae4243df653ebd77_rev-logo-black.svg`,
fourth `<path>`, cropped to `viewBox="0 0.83 22.76 22.76"`; the wordmark
paths are dropped). The same spiral mark appears in the white logo on
https://docs.rev.ai/ and as the black favicon on https://www.rev.ai/ and
https://docs.rev.ai/. `icon.svg` keeps the original black ink (`#000000`);
`mark.svg` uses `currentColor`. The logo is Rev's trademark, used here to
identify the service; no licence is claimed.
