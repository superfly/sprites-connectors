import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";
import { BASE_URL, baseUrlProblem, manifestProblems, stripQuery } from "../lib/manifest.mjs";

const root = new URL("../../", import.meta.url);
const read = (path) => JSON.parse(readFileSync(new URL(path, root), "utf8"));
const dirs = (base) => {
  const url = new URL(`${base}/`, root);
  return existsSync(url) ? readdirSync(url).filter((n) => statSync(new URL(n, url)).isDirectory()).map((n) => `${base}/${n}`) : [];
};
const examples = dirs("examples");
const all = [...dirs("connectors"), ...examples];

test("every example, community connector and the template pass the manifest checks", () => {
  assert.ok(examples.length >= 11);
  for (const dir of all) assert.deepEqual(manifestProblems(read(`${dir}/connector.json`)), [], dir);
  assert.deepEqual(manifestProblems(read("template/connector/connector.json")), []);
});

test("check-connectors.mjs counts presets alongside BYOK and examples", () => {
  const script = fileURLToPath(new URL("scripts/check-connectors.mjs", root));
  const out = execFileSync(process.execPath, [script], { encoding: "utf8" });
  assert.match(out, new RegExp(`^${all.length + dirs("mcp-servers").length} connector\\(s\\) ok$`, "m"));
  assert.match(execFileSync(process.execPath, [script, "exa"], { encoding: "utf8" }), /^1 connector\(s\) ok$/m);
  assert.throws(() => execFileSync(process.execPath, [script, "no_such"], { stdio: "pipe" }), /no such connector directory/);
});

test("auth may be bearer, a header or a query parameter", () => {
  const base = read("template/connector/connector.json");
  for (const auth of ["bearer", { header: "x-api-key" }, { header: "authorization", prefix: "Token" }, { query: "token" }]) {
    assert.deepEqual(manifestProblems({ ...base, auth }), [], JSON.stringify(auth));
  }
  assert.deepEqual(manifestProblems({ ...base, auth: { query: "a=b" } }), ['auth.query must be a parameter name without whitespace, =, & or %, got "a=b"']);
  assert.deepEqual(manifestProblems({ ...base, auth: "basic" }), ['auth must be "bearer", {"header": name, "prefix"?: text} or {"query": name}, got "basic"']);
  assert.deepEqual(manifestProblems({ ...base, auth: { query: "token", prefix: "x" } }).length, 1);
});

test("stripQuery", () => {
  assert.equal(stripQuery("/v1/listen?model=nova-3"), "/v1/listen");
  assert.equal(stripQuery("/v1/listen"), "/v1/listen");
});

const base = {
  allowed_paths: [{ methods: ["GET"], pattern: "/me" }, { methods: ["POST"], pattern: "/items/:id" }],
  probe: { method: "GET", path: "/me?x=1", expect: [["id", "text"]] },
  examples: [{ title: "t", method: "POST", path: "/items/abc" }],
};

// base_url is where every request and its key go. Each rejected value is a
// way a manifest could aim the key at a host other than the one a reviewer
// reads in the diff.
const GOOD_BASE_URLS = [
  "https://api.stripe.com",
  "https://api.clay.com/public/v0",
  "https://api.z.ai/api/paas/v4",
  "https://api.vendor.dev:8443/v1",
  "https://a-b.c0.vendor.io/x_y.z~",
  "https://api.vendor.dev:65535",
  "https://api.vendor.dev:1/.well-known/..x",
  `https://${"a".repeat(63)}.${"b".repeat(63)}.${"c".repeat(63)}.${"d".repeat(57)}.com`, // 253 characters
];
const BAD_BASE_URLS = [
  "http://api.stripe.com", // cleartext
  "https://api.stripe.com@evil.io", // userinfo: the host is evil.io
  JSON.parse('"https://api.stripe.com\\u0040evil.io"'), // the same, spelled so the diff shows no @
  "https://user:pw@api.stripe.com",
  "https://api.stripe.com\\@evil.io", // fetch reads \ as /, but not every parser does
  "https://api.str\u0456pe.com", // Cyrillic і, which fetch turns into punycode
  "https://api.xn--strpe-p2e.com", // the same look-alike, already punycode
  "https://", // the host would come from probe.path
  "https:///evil.io",
  "https://127.0.0.1",
  "https://10.0.0.1:8080",
  "https://[::1]",
  "https://[fdaa::3]/v1",
  "https://2130706433", // 127.0.0.1 as one number
  "https://0x7f000001",
  "https://localhost",
  "https://metadata", // single-label names resolve on the local network
  "https://api.internal",
  "https://vendor.flycast",
  "https://x.localhost:8080",
  "https://printer.local",
  "https://API.Stripe.com", // the gateway and the reviewer compare hosts as written
  "https://api.stripe.com.", // trailing-dot form of the name
  "https://-api.stripe.com",
  "https://api.stripe.com/", // routes start with /, so this would send //route
  "https://api.stripe.com?x=1",
  "https://api.stripe.com#frag",
  "https://api.stripe.com:",
  "https://api.stripe.com:0",
  "https://api.stripe.com:65536",
  "https://api.stripe.com:99999",
  "https://api.stripe.com/a/../v1", // WHATWG sends /v1, Elixir's URI keeps /a/../v1
  "https://api.stripe.com/./v1",
  "https://api.stripe.com/v1/..",
  `https://${"a".repeat(63)}.${"b".repeat(63)}.${"c".repeat(63)}.${"d".repeat(58)}.com`, // 254 characters
  `https://${"a".repeat(63)}.${"b".repeat(63)}.${"c".repeat(63)}.${"d".repeat(63)}.com`,
  "https://api.stripe.com/%2e%2e",
  " https://api.stripe.com",
  "https://api.stripe.com\n",
  "",
  42,
  null,
];

test("base_url must be one public HTTPS host, written in ASCII", () => {
  for (const url of GOOD_BASE_URLS) assert.equal(baseUrlProblem(url), null, url);
  for (const url of BAD_BASE_URLS) assert.match(baseUrlProblem(url) ?? "accepted", /^base_url must be https:\/\/host/, JSON.stringify(url));
  // The message escapes a homoglyph so the reader can see it.
  assert.match(baseUrlProblem("https://api.str\u0456pe.com"), /got "https:\/\/api\.str\\u0456pe\.com"$/);
  assert.equal(manifestProblems({ ...base, base_url: "https://api.stripe.com@evil.io" }).length, 1);
  assert.deepEqual(manifestProblems({ ...base, base_url: "https://api.stripe.com" }), []);
});

// CI checks base_url with ajv and the schema's pattern, scripts with
// manifest.mjs; they must agree on every case above. ajv compiles patterns
// with the u flag.
test("the schema's base_url pattern is manifest.mjs's", () => {
  const pattern = new RegExp(read("v1/schema.json").properties.base_url.pattern, "u");
  assert.equal(pattern.source, BASE_URL.source);
  for (const url of GOOD_BASE_URLS) assert.ok(pattern.test(url), url);
  for (const url of BAD_BASE_URLS.filter((u) => typeof u === "string")) assert.ok(!pattern.test(url), JSON.stringify(url));
});

// The probe's Host must be base_url's; on a shared endpoint another Host
// header could route the request to a different virtual host.
test("test_request_headers may not set Host, in either check", () => {
  const schema = read("v1/schema.json");
  const name = new RegExp(schema.$defs.headers.items.properties.name.pattern, "u");
  for (const host of ["host", "Host", "HOST", "hOsT"]) {
    assert.match(manifestProblems({ ...base, test_request_headers: [{ name: host, value: "evil.io" }] })[0], /may not set .*host comes from base_url/i, host);
    assert.ok(!name.test(host), host);
  }
  for (const ok of ["accept", "x-host", "hosts", "anthropic-version"]) {
    assert.deepEqual(manifestProblems({ ...base, test_request_headers: [{ name: ok, value: "1" }] }), [], ok);
    assert.ok(name.test(ok), ok);
  }
});

test("probe and example paths must be forwarded routes", () => {
  assert.deepEqual(manifestProblems(base), []);
  assert.match(manifestProblems({ ...base, probe: { ...base.probe, method: "POST" } })[0], /probe POST \/me\?x=1 is not allowed/);
  assert.match(manifestProblems({ ...base, examples: [{ title: "t", path: "/items/abc" }] })[0], /examples\[0\] GET \/items\/abc/);
  assert.match(manifestProblems({ ...base, examples: [{ title: "t", method: "POST", path: "/items/a.b" }] })[0], /examples\[0\]/);
});

test("expectations in the probe and error rules must be well-formed", () => {
  const problems = manifestProblems({
    ...base,
    probe: { ...base.probe, expect: [["id", "text"], ["n", "min", "1"]], errors: [{ status: 403, reason: "invalid_api_key", expect: [] }, { status: 400, reason: "agent_key_required", expect: [["detail", "contains", ""]] }] },
  });
  assert.equal(problems.length, 3);
  assert.match(problems[0], /probe\.expect\[1\] min needs a number/);
  assert.match(problems[1], /probe\.errors\[0\]\.expect must be a non-empty list/);
  assert.match(problems[2], /probe\.errors\[1\]\.expect\[0\] contains needs a non-empty string/);
  assert.match(manifestProblems({ ...base, probe: { ...base.probe, expect: [] } })[0], /probe\.expect must be a non-empty list/);
});

test("path_param must compile and is used for the route checks", () => {
  assert.match(manifestProblems({ ...base, path_param: "[a-z]+" })[0], /path_param does not compile/);
  assert.match(manifestProblems({ ...base, path_param: "\\A[a-z\\z" })[0], /path_param does not compile/);
  assert.deepEqual(manifestProblems({ ...base, path_param: "\\A[a-z.]+\\z", examples: [{ title: "t", method: "POST", path: "/items/a.b" }] }), []);
});

// Mirrors sprites-api's "no key label repeats its connector's name in the
// dashboard heading": only the label's first word is compared.
test("the key label's first word may not be a word of the display name", () => {
  const named = (display_name, key_label) => manifestProblems({ ...base, display_name, presentation: { key_label } });
  assert.match(named("GapMCP", "GapMCP key")[0], /key_label "GapMCP key" repeats the display name: .*"Add GapMCP GapMCP key"/);
  assert.match(named("Amazon Bedrock", "Bedrock API key")[0], /repeats the display name/);
  assert.match(named("Jina AI", "jina-api key")[0], /repeats the display name/);
  assert.deepEqual(named("GapMCP", "API key"), []);
  assert.deepEqual(named("Key Corp", "API key"), []);
  assert.deepEqual(named("Sentry", undefined), []);
});

// sprites-api answers the probe with a bare 401 and expects invalid_api_key.
test("a 401 error rule without expectations must be invalid_api_key", () => {
  const rules = (errors) => manifestProblems({ ...base, probe: { ...base.probe, errors } });
  assert.match(rules([{ status: 401, reason: "agent_key_required" }])[0], /probe\.errors\[0\] classifies every 401 as agent_key_required/);
  assert.deepEqual(rules([{ status: 401, reason: "invalid_api_key" }]), []);
  assert.deepEqual(rules([{ status: 401, reason: "agent_key_required", expect: [["detail", "contains", "agent"]] }]), []);
  assert.deepEqual(rules([{ status: 403, reason: "admin_key_not_supported" }]), []);
});
