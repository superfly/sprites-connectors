// Manifest checks the JSON Schema cannot express, shared by
// scripts/check-connectors.mjs and the unit tests: base_url must name one
// public HTTPS host (the schema's pattern, repeated here), the probe and every
// example must be routes the manifest forwards, expectations must be
// well-formed, path_param must compile and auth must be one of the forms
// the probe runner can send. Returns problems as strings; an empty list
// means the manifest passes.
import { compilePathParam, pathAllowed } from "./routes.mjs";
import { problem as expectationProblem } from "./expect.mjs";
import { authProblem } from "./credential.mjs";

// The gateway matches routes on the path alone; a probe or example may carry
// a query string for the request.
export function stripQuery(path) {
  const at = path.indexOf("?");
  return at === -1 ? path : path.slice(0, at);
}

function expectProblems(at, expectations) {
  if (expectations === undefined) return [];
  if (!Array.isArray(expectations) || expectations.length === 0)
    return [`${at} must be a non-empty list of [path, check, ...]`];
  const out = [];
  expectations.forEach((expectation, i) => {
    const why = expectationProblem(expectation);
    if (why) out.push(`${at}[${i}] ${why}: ${JSON.stringify(expectation)}`);
  });
  return out;
}

const words = (text) => text.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);

// Where every request and its key goes, so it must name one public HTTPS host
// as written: https://host[:port][/path] with a lower-case ASCII DNS name of
// at most 253 characters, two or more labels and an alphabetic top-level
// label, and a port from 1 to 65535. That rules out cleartext, userinfo
// (https://api.vendor.com@evil.io), IP literals, non-ASCII look-alikes and
// their xn-- punycode, single-label and special-use internal names, a query,
// a fragment, a trailing slash (probe and route paths start with one) and .
// or .. segments, which URL parsers resolve differently. The same pattern is
// base_url's in v1/schema.json.
export const BASE_URL =
  /^https:\/\/(?=[a-z0-9.-]{1,253}(?:[:/]|$))(?:(?!xn--)[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+(?!(?:localhost|local|localdomain|internal|intranet|private|corp|home|lan|arpa|flycast)(?:[:/]|$))[a-z]{2,63}(?::(?:6553[0-5]|655[0-2][0-9]|65[0-4][0-9]{2}|6[0-4][0-9]{3}|[1-5][0-9]{4}|[1-9][0-9]{0,3}))?(?:\/(?!\.\.?(?:\/|$))[A-Za-z0-9._~-]+)*$/;

// JSON.stringify, with anything outside printable ASCII escaped so a
// homoglyph shows up in the message.
const visible = (value) => JSON.stringify(value)?.replace(/[^\x20-\x7e]/g, (c) => `\\u${c.charCodeAt(0).toString(16).padStart(4, "0")}`);

// Null when `url` is an acceptable base_url, otherwise why not. Shared by the
// manifest checks and scripts/probe.mjs, which refuses to attach a key
// before this passes.
export function baseUrlProblem(url) {
  return typeof url === "string" && BASE_URL.test(url)
    ? null
    : `base_url must be https://host[:port][/path] with a lower-case ASCII DNS host and no userinfo, IP address, internal name, query, fragment, dot segment or trailing slash, got ${visible(url)}`;
}

// The probe's Host comes from base_url, which is what the checks above
// vetted; a manifest header could route the request to another virtual host
// on a shared endpoint.
export function testHeaderProblem(headers) {
  const host = (Array.isArray(headers) ? headers : []).find((h) => typeof h?.name === "string" && h.name.toLowerCase() === "host");
  return host ? `test_request_headers may not set ${host.name}: the request's host comes from base_url` : null;
}

export function manifestProblems(manifest) {
  const problems = [];
  if (manifest.base_url !== undefined) {
    const why = baseUrlProblem(manifest.base_url);
    if (why) problems.push(why);
  }
  const hostHeader = testHeaderProblem(manifest.test_request_headers);
  if (hostHeader) problems.push(hostHeader);
  if (manifest.auth !== undefined) {
    const why = authProblem(manifest.auth);
    if (why) problems.push(why);
  }
  const routes = Array.isArray(manifest.allowed_paths) ? manifest.allowed_paths : [];
  let pathParam;
  if (manifest.path_param !== undefined) {
    try {
      pathParam = compilePathParam(manifest.path_param);
    } catch (error) {
      problems.push(`path_param does not compile as a JS regex: ${error.message}`);
    }
  }

  const probe = manifest.probe ?? {};
  problems.push(...expectProblems("probe.expect", probe.expect));
  (Array.isArray(probe.errors) ? probe.errors : []).forEach((rule, i) =>
    problems.push(...expectProblems(`probe.errors[${i}].expect`, rule?.expect)),
  );

  // sprites-api's generated probe test answers the probe with a bare 401 and
  // expects invalid_api_key, so an unconditional 401 rule may not say otherwise.
  (Array.isArray(probe.errors) ? probe.errors : []).forEach((rule, i) => {
    if (rule?.status === 401 && rule.expect === undefined && rule.reason !== "invalid_api_key")
      problems.push(`probe.errors[${i}] classifies every 401 as ${rule.reason}; a 401 without an expect list must be invalid_api_key`);
  });

  // The dashboard titles the key form "Add <display_name> <key_label>", so a
  // label whose first word is in the name repeats it ("Add GapMCP GapMCP key").
  // Mirrors sprites-api's "no key label repeats its connector's name" test.
  const label = manifest.presentation?.key_label;
  if (typeof label === "string" && typeof manifest.display_name === "string") {
    const first = words(label)[0];
    if (first !== undefined && words(manifest.display_name).includes(first))
      problems.push(`presentation.key_label ${JSON.stringify(label)} repeats the display name: the dashboard heading reads "Add ${manifest.display_name} ${label}"`);
  }

  const allowed = (method, path) => {
    if (manifest.path_param !== undefined && !pathParam) return true; // reported above
    try {
      return pathAllowed(routes, method, stripQuery(path), { pathParam });
    } catch (error) {
      problems.push(`allowed_paths cannot be matched: ${error.message}`);
      return true;
    }
  };
  if (typeof probe.path === "string" && !allowed(probe.method ?? "GET", probe.path))
    problems.push(`probe ${probe.method ?? "GET"} ${probe.path} is not allowed by allowed_paths`);
  (Array.isArray(manifest.examples) ? manifest.examples : []).forEach((example, i) => {
    const method = example?.method ?? "GET";
    if (typeof example?.path === "string" && !allowed(method, example.path))
      problems.push(`examples[${i}] ${method} ${example.path} is not allowed by allowed_paths`);
  });
  return problems;
}
