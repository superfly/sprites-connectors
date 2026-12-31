// The directory rules of check-connectors.mjs, run on sandbox repositories.
import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, cpSync, rmSync, mkdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { checkRepository, findConnector } from "../lib/check.mjs";
import vectors from "../../mcp/v1/vectors.json" with { type: "json" };
import schema from "../../mcp/v1/schema.json" with { type: "json" };
import preset from "../../template/mcp/connector.json" with { type: "json" };

const repo = fileURLToPath(new URL("../../", import.meta.url));

// A root with examples/exa and an empty connectors/.
function sandbox() {
  const root = mkdtempSync(join(tmpdir(), "check-"));
  mkdirSync(join(root, "connectors"));
  cpSync(join(repo, "examples", "exa"), join(root, "examples", "exa"), { recursive: true });
  return root;
}
const messages = (root, wanted) => checkRepository(root, wanted).failures.map(([name, m]) => `${name}: ${m}`);

test("the real repository passes", () => {
  const { names, failures } = checkRepository(repo);
  assert.deepEqual(failures, []);
  assert.ok(names.includes("exa"));
});

test("MCP uses the same URL rules in schema and offline checks, never the key probe", (t) => {
  const root = sandbox();
  t.after(() => rmSync(root, { recursive: true }));
  const dir = join(root, "mcp-servers", preset.name);
  cpSync(join(repo, "template/mcp"), dir, { recursive: true });
  assert.equal(findConnector(root, preset.name), null);
  for (const [endpoint, valid] of vectors) {
    writeFileSync(join(dir, "connector.json"), JSON.stringify({ ...preset, endpoint }));
    assert.equal(new RegExp(schema.$defs.url.pattern).test(endpoint), valid, endpoint);
    assert.equal(messages(root, [preset.name]).length === 0, valid, endpoint);
  }
  writeFileSync(join(dir, "mark.svg"), "<script/>");
  assert.ok(messages(root).some((m) => m.includes("mark.svg")));
  cpSync(dir, join(root, "connectors", preset.name), { recursive: true });
  assert.ok(messages(root).some((m) => m.includes("duplicate connector name")));
});

test("MCP display names allow up to 100 Unicode characters without controls", (t) => {
  const root = sandbox();
  t.after(() => rmSync(root, { recursive: true }));
  const dir = join(root, "mcp-servers", preset.name);
  cpSync(join(repo, "template/mcp"), dir, { recursive: true });
  for (const [display_name, valid] of [["🌐".repeat(100), true], ["x".repeat(101), false], ["Acme\nMCP", false], ["Acme\x7f", false], [" ", false]]) {
    writeFileSync(join(dir, "connector.json"), JSON.stringify({ ...preset, display_name }));
    assert.equal(messages(root).length === 0, valid, display_name);
  }
});

test("a connector directory may hold only its four files", () => {
  const root = sandbox();
  try {
    assert.deepEqual(messages(root), []);
    writeFileSync(join(root, "examples", "exa", "README.md"), "# Exa\n");
    assert.deepEqual(messages(root), []);
    mkdirSync(join(root, "examples", "exa", "fixtures"));
    writeFileSync(join(root, "examples", "exa", "fixtures", "probe_200.json"), "{}");
    writeFileSync(join(root, "examples", "exa", "notes.txt"), "x");
    const got = messages(root);
    assert.equal(got.length, 2);
    assert.match(got[0], /^exa: unexpected directory fixtures: .*fixtures\/exa\//);
    assert.match(got[1], /^exa: unexpected file notes\.txt: .*fixtures\/exa\//);
  } finally {
    rmSync(root, { recursive: true });
  }
});

test("fixtures/ holds directories named after connectors with probe_<status>.json files", () => {
  const root = sandbox();
  try {
    mkdirSync(join(root, "fixtures", "exa"), { recursive: true });
    writeFileSync(join(root, "fixtures", "exa", "probe_200.json"), '{"status": 200}');
    writeFileSync(join(root, "fixtures", "exa", "probe_401.json"), "{}");
    assert.deepEqual(messages(root), []);

    writeFileSync(join(root, "fixtures", "exa", "probe_20.json"), "{}");
    writeFileSync(join(root, "fixtures", "exa", "notes.md"), "x");
    writeFileSync(join(root, "fixtures", "exa", "probe_500.json"), "{not json");
    mkdirSync(join(root, "fixtures", "nobody"));
    writeFileSync(join(root, "fixtures", "stray.json"), "{}");
    const got = messages(root).sort();
    assert.deepEqual(got.map((m) => m.replace(/: .*$/, "")), ["fixtures", "fixtures", "fixtures", "fixtures", "fixtures"]);
    assert.ok(got.some((m) => /probe_20\.json must be named probe_<status>\.json/.test(m)));
    assert.ok(got.some((m) => /notes\.md must be named/.test(m)));
    assert.ok(got.some((m) => /probe_500\.json is not valid JSON/.test(m)));
    assert.ok(got.some((m) => /fixtures\/nobody\/ does not name a connector/.test(m)));
    assert.ok(got.some((m) => /fixtures\/stray\.json is not a directory/.test(m)));
  } finally {
    rmSync(root, { recursive: true });
  }
});

// Icons are checked against an allowlist on a parsed tree. Each payload
// below passed the regex denylist this replaced (superfly/security-findings
// #39, #40, #41).
test("icons may use only allowed SVG elements, attributes and local references", () => {
  const root = sandbox();
  const icon = (body) =>
    writeFileSync(join(root, "examples", "exa", "icon.svg"), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">${body}</svg>`);
  const png = "data:image/png;base64,iVBORw0KGgo=";
  try {
    for (const body of [
      '<defs><linearGradient id="exa-g"><stop offset="0" stop-color="#fff"/></linearGradient></defs><path d="M0 0h24v24H0z" fill="url(#exa-g)"/>',
      "<g id='exa-a'><rect width=\"24\" height=\"24\" rx=\"4\"/></g><use href=\"#exa-a\"/>",
      `<image width="24" height="24" href="${png}"/>`,
      '<title>Exa</title><circle cx="12" cy="12" r="10"/>',
    ]) {
      icon(body);
      assert.deepEqual(messages(root), [], body);
    }
    const rejected = [
      ['<rect width="24" height="24" onclick ="alert(1)"/>', /<rect> has onclick=/],
      ['<animate attributeName="x" dur="1s" onbegin ="alert(1)"/>', /<animate>, which is not/],
      ['<path d="M0 0" fill="x"onload="alert(1)"/>', /<path> is malformed/],
      ['<script href="https://evil.example/x.js"></script>', /<script>, which is not an allowed SVG element/],
      ['<foreignObject><div/></foreignObject>', /<foreignObject>, which is not/],
      ['<a href="javascript:alert(1)"><rect width="24" height="24"/></a>', /<a>, which is not/],
      ['<use href="data:image/svg+xml;base64,PHN2Zz4=#x"/>', /<use> href must be/],
      ['<image href="data:image/svg+xml;base64,PHN2Zz4="/>', /<image> href must be/],
      ['<image href="https://evil.example/t.png"/>', /<image> href must be/],
      ["<image href=https://evil.example/t.png />", /<image> is malformed/],
      ['<use xlink:href="#exa-x"/>', /<use> has xlink:href=/],
      ['<title>Exa<g/></title>', /<title> may hold only text/],
      ['<a href="java&#115;cript:alert(1)"/>', /contains &/],
      ["<style>@import url(https://evil.example/x.css);</style>", /text in <style>/],
      ['<rect class="fixed inset-0 z-50" width="24" height="24"/>', /<rect> has class=/],
      ['<rect style="position:fixed" width="24" height="24"/>', /<rect> has style=/],
      ['<rect fill="url(https://evil.example/t.gif)" width="24" height="24"/>', /may only use url\(#exa-/],
      ['<rect fill="url(#other-g)" width="24" height="24"/>', /may only use url\(#exa-/],
      ['<rect mask="u\\72l(https://evil.example/m.svg)"/>', /<rect> is malformed/],
      ["<rect mask=\"image-set('https://evil.example/m.png' 1x)\"/>", /<rect> is malformed/],
      ["<g id='anything'/>", /id "anything" must start with "exa-"/],
      ["<!-- hi --><path d=\"M0 0\"/>", /markup that is not an element/],
      ["alert(1)", /has text in <svg>; only <title> and <desc> hold text/],
    ];
    for (const [body, why] of rejected) {
      icon(body);
      assert.match(messages(root).join("\n"), why, body);
    }
    for (const [file, why] of [
      ["<svg/onload=alert(1)></svg>", /<svg> is malformed/],
      ['<svg xmlns="https://evil.example/ns"></svg>', /xmlns must be http:\/\/www\.w3\.org\/2000\/svg/],
      ['<svg viewBox="0 0 1 1"></svg><iframe srcdoc="x"></iframe>', /more than one top-level element/],
      ['<svg viewBox="0 0 1 1"></svg>&lt;script&gt;', /contains &/],
      ['<g><path d="M0 0"/></g>', /must be a single <svg> element/],
      ['<svg viewBox="0 0 1 1"></svg>', /<svg> xmlns must be/],
      ['\u00a0<svg xmlns="http://www.w3.org/2000/svg"></svg>', /has text outside <svg>/],
      ['<svg xmlns="http://www.w3.org/2000/svg"><title>\ufffe</title></svg>', /noncharacters/],
      ['<svg viewBox="0 0 1 1"><g></svg>', /misplaced closing tag/],
    ]) {
      writeFileSync(join(root, "examples", "exa", "icon.svg"), file);
      assert.match(messages(root).join("\n"), why, file);
    }
    writeFileSync(join(root, "examples", "exa", "icon.svg"), Buffer.from([0x3c, 0xff, 0x3e]));
    assert.match(messages(root).join("\n"), /icon\.svg is not UTF-8/);
  } finally {
    rmSync(root, { recursive: true });
  }
});

test("a mark draws only in currentColor outside its masks", () => {
  const root = sandbox();
  const mark = (body) =>
    writeFileSync(join(root, "examples", "exa", "mark.svg"), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">${body}</svg>`);
  try {
    mark('<mask id="exa-m"><rect width="24" height="24" fill="#fff"/></mask><path d="M0 0h9v9z" mask="url(#exa-m)"/>');
    assert.deepEqual(messages(root), []);
    mark('<path d="M0 0h9v9z" stroke="#000"/>');
    assert.match(messages(root)[0], /mark\.svg mixes inks: #000/);
  } finally {
    rmSync(root, { recursive: true });
  }
});

test("a community connector and a fixture for it pass together", () => {
  const root = sandbox();
  try {
    cpSync(join(root, "examples", "exa"), join(root, "connectors", "exa"), { recursive: true });
    mkdirSync(join(root, "fixtures", "exa"), { recursive: true });
    writeFileSync(join(root, "fixtures", "exa", "probe_200.json"), "{}");
    assert.deepEqual(messages(root), []);
    assert.equal(findConnector(root, "exa"), join(root, "connectors", "exa"));
    assert.equal(findConnector(root, "none"), null);
    assert.deepEqual(checkRepository(root, ["exa"]).names, ["exa"]);
    assert.match(messages(root, ["none"])[0], /^none: no such connector directory/);
  } finally {
    rmSync(root, { recursive: true });
  }
});
