// The repository checks behind scripts/check-connectors.mjs, as a function
// over a repository root so the tests can run them on sandbox layouts.
//
// A connector directory (under connectors/, examples/ or mcp-servers/) holds exactly
// connector.json, icon.svg, mark.svg and optionally README.md; nothing else,
// because a release imports only those files. Probe recordings live at the
// repository root in fixtures/<name>/probe_<status>.json.
import { readdirSync, readFileSync, statSync, lstatSync, existsSync } from "node:fs";
import { join, basename, dirname } from "node:path";
import { BASE_URL, manifestProblems } from "./manifest.mjs";

// Only API key manifests can be looked up by the probe runner.
export const ROOTS = ["connectors", "examples"];
export const CONNECTOR_FILES = new Set(["connector.json", "icon.svg", "mark.svg", "README.md"]);
export const FIXTURE_FILE = /^probe_[1-5][0-9]{2}\.json$/;

const isDir = (p) => existsSync(p) && statSync(p).isDirectory();

// connectors/<name> first, then examples/<name>; null when neither exists.
export function findConnector(root, name) {
  return ROOTS.map((r) => join(root, r, name)).find((d) => existsSync(d)) ?? null;
}

export function listConnectors(root) {
  return [...ROOTS, "mcp-servers"].flatMap((r) => {
    const dir = join(root, r);
    if (!isDir(dir)) return [];
    return readdirSync(dir)
      .filter((n) => isDir(join(dir, n)))
      .map((n) => [n, join(dir, n)]);
  });
}

// Icons ship to every Sprites user and some dashboards inline them, so an
// icon is parsed and every element and attribute must be on these lists.
// Anything else, including script, event handlers, <style>, style=, class=,
// links, animation and foreign content, fails. The parser is deliberately
// stricter than XML or HTML (no comments, entities, CDATA or processing
// instructions; quoted attribute values separated by whitespace) so that a
// browser cannot read the file differently from this check.
const SVG_ELEMENTS = new Set([
  "svg", "g", "defs", "title", "desc", "symbol", "use", "image",
  "path", "rect", "circle", "ellipse", "line", "polyline", "polygon",
  "linearGradient", "radialGradient", "stop", "clipPath", "mask",
  "filter", "feBlend", "feColorMatrix", "feComponentTransfer", "feComposite",
  "feFlood", "feFuncA", "feFuncB", "feFuncG", "feFuncR", "feGaussianBlur",
  "feMerge", "feMergeNode", "feOffset",
]);
const SVG_ATTRIBUTES = new Set([
  "id", "xmlns", "version", "viewBox", "preserveAspectRatio",
  "x", "y", "width", "height", "d", "points", "cx", "cy", "r", "rx", "ry",
  "x1", "y1", "x2", "y2", "fx", "fy", "fr", "transform",
  "fill", "fill-opacity", "fill-rule", "clip-rule", "clip-path", "mask", "filter", "opacity",
  "stroke", "stroke-width", "stroke-linecap", "stroke-linejoin", "stroke-miterlimit",
  "stroke-dasharray", "stroke-dashoffset", "stroke-opacity", "vector-effect",
  "color", "shape-rendering", "offset", "stop-color", "stop-opacity",
  "gradientUnits", "gradientTransform", "spreadMethod",
  "clipPathUnits", "maskUnits", "maskContentUnits", "filterUnits", "primitiveUnits",
  "color-interpolation-filters", "in", "in2", "result", "type", "values", "operator",
  "k1", "k2", "k3", "k4", "mode", "flood-color", "flood-opacity", "stdDeviation", "dx", "dy",
  "slope", "intercept", "amplitude", "exponent", "tableValues",
  "href",
]);
const SVG_NS = "http://www.w3.org/2000/svg";
// Embedded raster images are fine; an embedded SVG could hide markup from these checks.
const RASTER_DATA_URL = /^data:image\/(?:png|jpeg|webp|gif);base64,[A-Za-z0-9+/]+={0,2}$/;

// Parses `text` into {name, attrs: Map, children}; throws a message on
// anything outside the subset described above.
export function parseSvg(text) {
  if (/[^\t\n\r\u0020-\u007e\u00a0-\ufffd]/.test(text)) throw "contains control characters or noncharacters";
  if (text.includes("&")) throw "contains & (entities and character references are not allowed)";
  const ws = /[\t\n\r ]*/y;
  const name = /[A-Za-z][A-Za-z0-9]*/y;
  // Values hold no quotes or backslashes, so CSS read from a presentation
  // attribute has no strings (image-set('...')) or escapes (u\72l(...)).
  const attr = /[\t\n\r ]+([A-Za-z][A-Za-z0-9:-]*)[\t\n\r ]*=[\t\n\r ]*(?:"([^"'<\\]*)"|'([^"'<\\]*)')/y;
  const close = /<\/([A-Za-z][A-Za-z0-9]*)[\t\n\r ]*>/y;
  const textRun = /[^<]*/y;
  const at = (re, pos) => ((re.lastIndex = pos), re.exec(text));
  let pos = at(ws, 0)[0].length;
  const root = { children: [] };
  const stack = [root];
  while (pos < text.length) {
    const parent = stack.at(-1);
    if (text.startsWith("</", pos)) {
      const m = at(close, pos);
      if (!m || stack.length === 1 || m[1] !== parent.name) throw `has a misplaced closing tag at offset ${pos}`;
      stack.pop();
      pos += m[0].length;
    } else if (text[pos] === "<") {
      const m = at(name, pos + 1);
      if (!m) throw `has markup that is not an element at offset ${pos}`;
      if (stack.length === 1 && root.children.length) throw "has more than one top-level element";
      // Inline in HTML, an element inside <title> or <desc> lands in another namespace.
      if (["title", "desc"].includes(parent.name)) throw `<${parent.name}> may hold only text`;
      const node = { name: m[0], attrs: new Map(), children: [] };
      pos += 1 + m[0].length;
      for (let a; (a = at(attr, pos)); pos += a[0].length) {
        if (node.attrs.has(a[1])) throw `<${node.name}> repeats ${a[1]}`;
        node.attrs.set(a[1], a[2] ?? a[3]);
      }
      pos += at(ws, pos)[0].length;
      parent.children.push(node);
      if (text.startsWith("/>", pos)) pos += 2;
      else if (text[pos] === ">") (pos += 1), stack.push(node);
      else throw `<${node.name}> is malformed at offset ${pos}`;
    } else {
      const run = at(textRun, pos)[0];
      // Only XML whitespace: a browser refuses a file with, say, a no-break space outside <svg>.
      if (/[^\t\n\r ]/.test(run) && !["title", "desc"].includes(parent.name))
        throw `has text ${parent.name ? `in <${parent.name}>` : "outside <svg>"}; only <title> and <desc> hold text`;
      pos += run.length;
    }
  }
  if (stack.length > 1) throw `<${stack.at(-1).name}> is not closed`;
  if (root.children.length !== 1 || root.children[0].name !== "svg") throw "must be a single <svg> element";
  // Without the namespace a browser does not decode the file as an image.
  if (root.children[0].attrs.get("xmlns") !== SVG_NS) throw `<svg> xmlns must be ${SVG_NS}`;
  return root.children[0];
}

const walk = (node, visit) => {
  visit(node);
  for (const child of node.children) walk(child, visit);
};

function svgChecks(fail, name, file, svg, { singleInk }) {
  let root;
  try {
    root = parseSvg(svg);
  } catch (message) {
    fail(`${file} ${message}`);
    return;
  }
  const localRef = new RegExp(`^#${name}-[A-Za-z0-9_-]+$`);
  const localUrl = new RegExp(`^url\\(#${name}-[A-Za-z0-9_-]+\\)$`);
  walk(root, ({ name: element, attrs }) => {
    if (!SVG_ELEMENTS.has(element)) {
      fail(`${file} has <${element}>, which is not an allowed SVG element`);
      return;
    }
    for (const [attribute, value] of attrs) {
      if (!SVG_ATTRIBUTES.has(attribute)) {
        fail(`${file} <${element}> has ${attribute}=, which is not an allowed attribute`);
      } else if (attribute === "xmlns") {
        if (value !== SVG_NS) fail(`${file} <${element}> xmlns must be ${SVG_NS}`);
      } else if (attribute === "href") {
        const ok = element === "use" ? localRef.test(value) : element === "image" && RASTER_DATA_URL.test(value);
        if (!ok) fail(`${file} <${element}> ${attribute} must be a #${name}-... reference on <use> or a base64 png, jpeg, webp or gif on <image>`);
      } else if (/url\s*\(/i.test(value) && !localUrl.test(value)) {
        fail(`${file} <${element}> ${attribute}="${value}" may only use url(#${name}-...)`);
      } else if (attribute === "id" && !value.startsWith(`${name}-`)) {
        fail(`${file} id "${value}" must start with "${name}-"`);
      }
    }
  });
  // An art check, not a safety one: sprites-api's port of this file
  // (Sprites.Gateway.Connector.Svg) has no counterpart.
  if (singleInk && svg.includes("currentColor")) {
    const paint = (node) => {
      if (node.name === "mask") return;
      for (const key of ["fill", "stroke", "stop-color", "color", "flood-color"]) {
        const value = node.attrs.get(key);
        if (value !== undefined && value !== "none" && value !== "currentColor")
          fail(`${file} mixes inks: ${value} (a mark uses only currentColor and none)`);
      }
      node.children.forEach(paint);
    };
    paint(root);
  }
}

export function checkConnector(name, dir, fail) {
  if (!existsSync(dir)) {
    fail("no such connector directory");
    return;
  }
  const mcp = basename(dirname(dir)) === "mcp-servers";
  if (mcp && !/^[a-z][a-z0-9_]*$/.test(name)) {
    fail("invalid MCP preset directory name");
    return;
  }
  if (mcp && (!lstatSync(dir).isDirectory() || readdirSync(dir).some((file) => !lstatSync(join(dir, file)).isFile()))) {
    fail("MCP presets require a plain directory and regular files");
    return;
  }
  for (const file of readdirSync(dir)) {
    if (!CONNECTOR_FILES.has(file))
      fail(`unexpected ${isDir(join(dir, file)) ? "directory" : "file"} ${file}: a connector holds only connector.json, icon.svg, mark.svg and README.md (probe recordings go in fixtures/${name}/)`);
  }
  const manifestPath = join(dir, "connector.json");
  if (!existsSync(manifestPath)) {
    fail("connector.json is missing");
    return;
  }
  let manifest;
  try {
    manifest = JSON.parse(readFileSync(manifestPath, "utf8"));
  } catch (error) {
    fail(`connector.json is not valid JSON: ${error.message}`);
    return;
  }
  if (manifest.name !== name) fail(`"name" is ${JSON.stringify(manifest.name)}, directory is ${name}`);
  if (manifest.format_version !== 1) fail(`format_version must be 1`);

  const refs = [
    ["icon_svg", manifest.icon_svg, false],
    ["presentation.mark_svg", manifest.presentation?.mark_svg, true],
  ];
  for (const [field, value, singleInk] of refs) {
    if (mcp && value?.file !== (singleInk ? "mark.svg" : "icon.svg")) {
      fail(`${field} must reference its local SVG file`);
      continue;
    }
    if (value === undefined) continue;
    if (typeof value === "string") {
      svgChecks(fail, name, field, value, { singleInk });
    } else if (value && typeof value.file === "string") {
      if (basename(value.file) !== value.file || !value.file.endsWith(".svg")) {
        fail(`${field} must reference a plain .svg file name`);
        continue;
      }
      const svgPath = join(dir, value.file);
      if (!existsSync(svgPath)) {
        fail(`${field} references ${value.file}, which is missing`);
        continue;
      }
      let text;
      try {
        // Fatal, so malformed UTF-8 fails here as it does in sprites-api; a BOM is dropped there too.
        text = new TextDecoder("utf-8", { fatal: true }).decode(readFileSync(svgPath));
      } catch {
        fail(`${value.file} is not UTF-8`);
        continue;
      }
      if (mcp && singleInk && !text.includes("currentColor")) fail("mark.svg must use currentColor");
      svgChecks(fail, name, value.file, text, { singleInk });
    } else {
      fail(`${field} must be an inline SVG string or {"file": "x.svg"}`);
    }
  }
  if (manifest.presentation && manifest.presentation.mark_svg === undefined && existsSync(join(dir, "mark.svg")))
    fail("mark.svg exists but presentation.mark_svg does not reference it");
  if (mcp) {
    const display = manifest.display_name;
    if (typeof display !== "string" || !display.trim() || [...display].length > 100 || /\p{Cc}/u.test(display))
      fail("display_name must be nonblank and at most 100 characters without control characters");
    for (const field of ["endpoint", "website_url"]) {
      if (typeof manifest[field] !== "string" || !BASE_URL.test(manifest[field]))
        fail(`${field} must be a fixed public HTTPS URL`);
    }
  } else {
    for (const problem of manifestProblems(manifest)) fail(problem);
  }
}

// fixtures/<name>/ must name an existing connector or example and hold only
// probe_<status>.json files that parse as JSON.
export function checkFixtures(root, fail) {
  const dir = join(root, "fixtures");
  if (!isDir(dir)) return;
  for (const entry of readdirSync(dir)) {
    const path = join(dir, entry);
    if (!isDir(path)) {
      fail(`fixtures/${entry} is not a directory: recordings go in fixtures/<name>/probe_<status>.json`);
      continue;
    }
    if (!findConnector(root, entry)) fail(`fixtures/${entry}/ does not name a connector under connectors/ or examples/`);
    for (const file of readdirSync(path)) {
      if (!FIXTURE_FILE.test(file)) {
        fail(`fixtures/${entry}/${file} must be named probe_<status>.json`);
        continue;
      }
      try {
        JSON.parse(readFileSync(join(path, file), "utf8"));
      } catch (error) {
        fail(`fixtures/${entry}/${file} is not valid JSON: ${error.message}`);
      }
    }
  }
}

// Named BYOK checks prefer community connectors over examples. A preset
// must never shadow either. With no names, also check fixtures. Returns
// {names, failures: [[name, message]]}.
export function checkRepository(root, wanted = []) {
  const failures = [];
  const entries = listConnectors(root).filter(([name]) => !wanted.length || wanted.includes(name));
  const seen = new Set();
  for (const [name, dir] of entries) {
    if (seen.has(name)) {
      if (basename(dirname(dir)) === "mcp-servers") failures.push([name, "duplicate connector name across directories"]);
      else if (wanted.length) continue;
    }
    seen.add(name);
    checkConnector(name, dir, (message) => failures.push([name, message]));
  }
  for (const name of wanted) if (!seen.has(name)) failures.push([name, "no such connector directory"]);
  if (!wanted.length) checkFixtures(root, (message) => failures.push(["fixtures", message]));
  return { names: wanted.length ? wanted : entries.map(([name]) => name), failures };
}
