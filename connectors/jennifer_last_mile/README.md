# Jennifer Last Mile

Vendor submission by Jennifer Technologies, Inc.

[Vendor setup and API reference](https://jennifer-last-mile-sandbox.fly.dev/docs) documents self-service
issuance of an eight-hour sandbox key, the `GET /v1/capabilities` probe,
`POST /v1/sandbox/drafts`, the two fixed quote routes and
`GET /v1/sandbox/jobs/:id`.

The gateway supplies one installation-scoped bearer key and forwards
JSON for draft preparation. The probe reads capabilities. Missing,
invalid or expired keys return 401. A different installation receives
404 for the original job. Fixed quote jobs use 32 lowercase hexadecimal
characters. Draft jobs use a base64url payload of 20 to 350 characters
followed by a dot and a 43-character base64url signature.

Drafts accept the documented synthetic references and buyer-entered
quantity or budget where supported. They return an installation-scoped
receipt indicating whether buyer review or a Concierge quote is next. The fixed Zinc
rehearsal includes a recorded provider Sandbox delivery. The fixed Lyft
rehearsal is simulated. Each route makes zero provider calls. The
allowlist excludes key issuance, payment, retailer orders and dispatch.

The color tile reproduces Jennifer's public favicon. The one-color
mark uses the same letter and dot in `currentColor`.
[Source artwork](https://jenniferhelps.com/favicon.ico)
