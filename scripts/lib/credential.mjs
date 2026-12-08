// Where the key travels, shared by scripts/probe.mjs and the manifest
// checks. A credential is {header: [name, value]} or {query: [name, value]}.
// The manifest's `auth` picks one: "bearer" and {"header": name, "prefix"?:
// text} send a header; {"query": name} puts name=<key> in the query string,
// replacing every parameter of that name the request already carried, so
// the caller can never choose the value the API sees. A query credential
// also appears in the request URL, so anything that prints or records a URL
// must pass it through redactText first.

// A query parameter name that survives the URL unencoded and cannot smuggle
// a second parameter or an escape: no separators, whitespace or percent.
export const PARAM_NAME = /^[^\s=&%]+$/;

export const AUTH_FORMS = 'auth must be "bearer", {"header": name, "prefix"?: text} or {"query": name}';

// Null when `auth` is one of the three forms, otherwise why not. The schema
// says the same; this gives the checks a message in words.
export function authProblem(auth) {
  if (auth === "bearer") return null;
  if (auth && typeof auth === "object" && !Array.isArray(auth)) {
    const keys = Object.keys(auth).sort().join(",");
    const text = (v) => typeof v === "string" && v.length > 0;
    // sprites-api's probe test looks the header up by its manifest name, and
    // HTTP clients send names in lower case, so a mixed-case name never matches.
    if (keys.startsWith("header") && text(auth.header) && auth.header !== auth.header.toLowerCase())
      return `auth.header must be lower case, got ${JSON.stringify(auth.header)}`;
    if (keys === "header" && text(auth.header)) return null;
    if (keys === "header,prefix" && text(auth.header) && text(auth.prefix)) return null;
    if (keys === "query") {
      if (typeof auth.query === "string" && PARAM_NAME.test(auth.query)) return null;
      return `auth.query must be a parameter name without whitespace, =, & or %, got ${JSON.stringify(auth.query)}`;
    }
  }
  return `${AUTH_FORMS}, got ${JSON.stringify(auth)}`;
}

export function credential(auth, key) {
  const why = authProblem(auth);
  if (why) throw new TypeError(why);
  if (auth === "bearer") return { header: ["authorization", `Bearer ${key}`] };
  if (typeof auth.header === "string") return { header: [auth.header, auth.prefix ? `${auth.prefix} ${key}` : key] };
  return { query: [auth.query, key] };
}

// x-www-form-urlencoded: letters, digits, - . _ ~ stay, a space becomes +,
// every other byte is %XX.
export function encodeWwwForm(text) {
  let out = "";
  for (const byte of Buffer.from(String(text), "utf8")) {
    const c = String.fromCharCode(byte);
    if (/[A-Za-z0-9._~-]/.test(c)) out += c;
    else if (c === " ") out += "+";
    else out += "%" + byte.toString(16).toUpperCase().padStart(2, "0");
  }
  return out;
}

function decodeWwwForm(text) {
  try {
    return decodeURIComponent(text.replace(/\+/g, " "));
  } catch {
    return text;
  }
}

// `query` (no leading ?) with every parameter named `name` removed and
// name=value appended, URL-encoded. Other pairs keep the caller's encoding;
// only their keys are decoded for the comparison, so %74oken is token too.
export function queryString(query, name, value) {
  const kept = query.split("&").filter((pair) => pair !== "" && decodeWwwForm(pair.split("=", 1)[0]) !== name);
  return [...kept, `${encodeWwwForm(name)}=${encodeWwwForm(value)}`].join("&");
}

// Places a credential on a request: a header credential goes first in
// `headers`, a query credential replaces its parameter in `url` (a full URL
// or a path, with or without a query string).
export function apply(url, headers, cred) {
  if (cred.header) return { url, headers: [cred.header, ...headers] };
  const [name, value] = cred.query;
  const at = url.indexOf("?");
  const [base, query] = at === -1 ? [url, ""] : [url.slice(0, at), url.slice(at + 1)];
  return { url: `${base}?${queryString(query, name, value)}`, headers };
}

// The key as typed and as it appears URL-encoded in a query string, both
// with + and with %20 for a space.
export function keyForms(key) {
  return [...new Set([key, encodeWwwForm(key), encodeURIComponent(key)])].filter((form) => form !== "");
}

// One case-insensitive pattern over every spelling of the key, so an API
// that echoes the URL with lowercase or mixed-case percent escapes
// (%2b for %2B) still matches. Over-redaction is acceptable; a key that
// survives is not. Null for an empty key, which matches nothing.
export function keyMatcher(key) {
  const forms = keyForms(key).map((form) => form.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  return forms.length ? new RegExp(forms.join("|"), "gi") : null;
}

export function holdsKey(text, key) {
  const matcher = keyMatcher(key);
  return matcher !== null && matcher.test(String(text));
}

// `text` with every spelling of the key replaced, for messages and request
// lines that may quote a URL.
export function redactText(text, key) {
  const matcher = keyMatcher(key);
  return matcher === null ? String(text) : String(text).replace(matcher, "[redacted]");
}
