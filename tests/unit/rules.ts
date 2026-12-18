/**
 * The AGENTS.md rules as pure checkers, so tests/unit/token-rules.test.ts and its self-checks
 * (bad strings, temporary copies) run exactly the same code.
 */
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

/** Replace every /* … *\/ comment with spaces, keeping line breaks, so line numbers stay true. */
export function stripComments(css: string): string {
  let out = "";
  let i = 0;
  while (i < css.length) {
    if (css.startsWith("/*", i)) {
      const end = css.indexOf("*/", i + 2);
      const stop = end === -1 ? css.length : end + 2;
      for (let k = i; k < stop; k++) out += css[k] === "\n" ? "\n" : " ";
      i = stop;
    } else {
      out += css[i];
      i++;
    }
  }
  return out;
}

/** The 148 CSS named colours (CSS Color 4, rebeccapurple included). transparent, currentColor and inherit are not among them. */
export const NAMED_COLORS: ReadonlySet<string> = new Set([
  "aliceblue",
  "antiquewhite",
  "aqua",
  "aquamarine",
  "azure",
  "beige",
  "bisque",
  "black",
  "blanchedalmond",
  "blue",
  "blueviolet",
  "brown",
  "burlywood",
  "cadetblue",
  "chartreuse",
  "chocolate",
  "coral",
  "cornflowerblue",
  "cornsilk",
  "crimson",
  "cyan",
  "darkblue",
  "darkcyan",
  "darkgoldenrod",
  "darkgray",
  "darkgreen",
  "darkgrey",
  "darkkhaki",
  "darkmagenta",
  "darkolivegreen",
  "darkorange",
  "darkorchid",
  "darkred",
  "darksalmon",
  "darkseagreen",
  "darkslateblue",
  "darkslategray",
  "darkslategrey",
  "darkturquoise",
  "darkviolet",
  "deeppink",
  "deepskyblue",
  "dimgray",
  "dimgrey",
  "dodgerblue",
  "firebrick",
  "floralwhite",
  "forestgreen",
  "fuchsia",
  "gainsboro",
  "ghostwhite",
  "gold",
  "goldenrod",
  "gray",
  "green",
  "greenyellow",
  "grey",
  "honeydew",
  "hotpink",
  "indianred",
  "indigo",
  "ivory",
  "khaki",
  "lavender",
  "lavenderblush",
  "lawngreen",
  "lemonchiffon",
  "lightblue",
  "lightcoral",
  "lightcyan",
  "lightgoldenrodyellow",
  "lightgray",
  "lightgreen",
  "lightgrey",
  "lightpink",
  "lightsalmon",
  "lightseagreen",
  "lightskyblue",
  "lightslategray",
  "lightslategrey",
  "lightsteelblue",
  "lightyellow",
  "lime",
  "limegreen",
  "linen",
  "magenta",
  "maroon",
  "mediumaquamarine",
  "mediumblue",
  "mediumorchid",
  "mediumpurple",
  "mediumseagreen",
  "mediumslateblue",
  "mediumspringgreen",
  "mediumturquoise",
  "mediumvioletred",
  "midnightblue",
  "mintcream",
  "mistyrose",
  "moccasin",
  "navajowhite",
  "navy",
  "oldlace",
  "olive",
  "olivedrab",
  "orange",
  "orangered",
  "orchid",
  "palegoldenrod",
  "palegreen",
  "paleturquoise",
  "palevioletred",
  "papayawhip",
  "peachpuff",
  "peru",
  "pink",
  "plum",
  "powderblue",
  "purple",
  "rebeccapurple",
  "red",
  "rosybrown",
  "royalblue",
  "saddlebrown",
  "salmon",
  "sandybrown",
  "seagreen",
  "seashell",
  "sienna",
  "silver",
  "skyblue",
  "slateblue",
  "slategray",
  "slategrey",
  "snow",
  "springgreen",
  "steelblue",
  "tan",
  "teal",
  "thistle",
  "tomato",
  "turquoise",
  "violet",
  "wheat",
  "white",
  "whitesmoke",
  "yellow",
  "yellowgreen",
]);

/** A declaration value: the text after a `:` inside a rule (depth > 0, outside parens), up to the `;`, `}` or `{` that ends it. */
export function declarationValues(css: string): { line: number; value: string }[] {
  const text = stripComments(css);
  const out: { line: number; value: string }[] = [];
  let line = 1;
  let depth = 0;
  let parens = 0;
  let quote: string | null = null;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i]!;
    if (ch === "\n") {
      line++;
      continue;
    }
    if (quote) {
      if (ch === "\\") i++;
      else if (ch === quote) quote = null;
      continue;
    }
    if (ch === '"' || ch === "'") {
      quote = ch;
      continue;
    }
    if (ch === "(") {
      parens++;
      continue;
    }
    if (ch === ")") {
      if (parens > 0) parens--;
      continue;
    }
    if (ch === "{") {
      depth++;
      continue;
    }
    if (ch === "}") {
      if (depth > 0) depth--;
      continue;
    }
    if (ch !== ":" || depth === 0 || parens > 0) continue;
    // Capture the value that follows this colon: up to the first `;`, `}` or `{` outside parens and strings.
    const startLine = line;
    let j = i + 1;
    let jp = 0;
    let jq: string | null = null;
    let value = "";
    while (j < text.length) {
      const c = text[j]!;
      if (c === "\n") {
        value += " ";
        j++;
        continue;
      }
      if (jq) {
        value += c;
        if (c === "\\") {
          j++;
          if (text[j]) value += text[j];
        } else if (c === jq) jq = null;
        j++;
        continue;
      }
      if (c === '"' || c === "'") {
        jq = c;
        value += c;
        j++;
        continue;
      }
      if (c === "(") {
        jp++;
        value += c;
        j++;
        continue;
      }
      if (c === ")") {
        if (jp > 0) jp--;
        value += c;
        j++;
        continue;
      }
      if (jp === 0 && (c === ";" || c === "}" || c === "{")) break;
      value += c;
      j++;
    }
    out.push({ line: startLine, value: value.trim().replace(/\s+/g, " ") });
  }
  return out;
}

/** Rule 1: colour literals in declaration values. Returns one entry per offending value, with the terms it matched. */
export function colorLiteralViolations(css: string): { line: number; value: string; hits: string[] }[] {
  const out: { line: number; value: string; hits: string[] }[] = [];
  for (const { line, value } of declarationValues(css)) {
    const hits: string[] = [];
    for (const m of value.matchAll(/#(?:[0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{4}|[0-9a-fA-F]{3})(?![0-9a-fA-F])/g))
      hits.push(m[0]);
    for (const m of value.matchAll(/\b(?:rgb|rgba|hsl|hsla|hwb|lab|lch|oklab|oklch)\s*\(/gi)) hits.push(m[0]);
    for (const m of value.matchAll(/[a-zA-Z]+/g)) if (NAMED_COLORS.has(m[0]!.toLowerCase())) hits.push(m[0]);
    if (hits.length > 0) out.push({ line, value, hits });
  }
  return out;
}

/** The at-rule keywords allowed at brace depth 0 (AGENTS.md: everything is layered). */
const ALLOWED_TOP_LEVEL = new Set(["layer", "keyframes", "property", "font-face"]);

/** Skip from an `@` to the end of that at-rule: its prelude, then its block if it has one. */
function skipAtRule(text: string, i: number): number {
  let j = i + 1;
  let quote: string | null = null;
  let parens = 0;
  while (j < text.length) {
    const c = text[j]!;
    if (c === "\n") {
      j++;
      continue;
    }
    if (quote) {
      if (c === "\\") j++;
      else if (c === quote) quote = null;
      j++;
      continue;
    }
    if (c === '"' || c === "'") {
      quote = c;
      j++;
      continue;
    }
    if (c === "(") {
      parens++;
      j++;
      continue;
    }
    if (c === ")") {
      if (parens > 0) parens--;
      j++;
      continue;
    }
    if (parens === 0 && (c === "{" || c === ";")) break;
    j++;
  }
  if (j >= text.length) return j;
  return text[j] === ";" ? j + 1 : skipBlock(text, j);
}

/** Skip a balanced { … } block; `i` must point at the `{`. */
function skipBlock(text: string, i: number): number {
  let depth = 0;
  let quote: string | null = null;
  for (let j = i; j < text.length; j++) {
    const c = text[j]!;
    if (quote) {
      if (c === "\\") j++;
      else if (c === quote) quote = null;
      continue;
    }
    if (c === '"' || c === "'") {
      quote = c;
      continue;
    }
    if (c === "{") depth++;
    else if (c === "}") {
      depth--;
      if (depth === 0) return j + 1;
    }
  }
  return text.length;
}

/** Skip whatever construct starts at `i` (a rule's selector and block, or a stray statement). */
function skipConstruct(text: string, i: number): number {
  let quote: string | null = null;
  for (let j = i; j < text.length; j++) {
    const c = text[j]!;
    if (quote) {
      if (c === "\\") j++;
      else if (c === quote) quote = null;
      continue;
    }
    if (c === '"' || c === "'") {
      quote = c;
      continue;
    }
    if (c === "{") return skipBlock(text, j);
    if (c === "}" || c === ";") return j;
  }
  return text.length;
}

/** Rule 2: at brace depth 0 only `@layer`, `@keyframes`, `@property` and `@font-face` may appear. */
export function unlayeredViolations(css: string): { line: number; what: string }[] {
  const text = stripComments(css);
  const out: { line: number; what: string }[] = [];
  let line = 1;
  let i = 0;
  let depth = 0;
  let parens = 0;
  let quote: string | null = null;
  let prelude = false; // inside the prelude of an allowed at-rule at depth 0
  while (i < text.length) {
    const ch = text[i]!;
    if (ch === "\n") {
      line++;
      i++;
      continue;
    }
    if (quote) {
      if (ch === "\\") i += 2;
      else if (ch === quote) quote = null;
      i++;
      continue;
    }
    if (ch === '"' || ch === "'") {
      quote = ch;
      i++;
      continue;
    }
    if (ch === "(") {
      parens++;
      i++;
      continue;
    }
    if (ch === ")") {
      if (parens > 0) parens--;
      i++;
      continue;
    }
    if (ch === "{") {
      depth++;
      prelude = false;
      i++;
      continue;
    }
    if (ch === "}") {
      if (depth > 0) depth--;
      i++;
      continue;
    }
    if (depth > 0) {
      i++;
      continue;
    }
    if (prelude) {
      if (ch === ";") prelude = false;
      i++;
      continue;
    }
    if (parens > 0 || ch === ";" || /\s/.test(ch)) {
      i++;
      continue;
    }
    if (ch === "@") {
      const m = /^@([a-zA-Z][a-zA-Z0-9-]*)/.exec(text.slice(i));
      const kw = (m?.[1] ?? "").toLowerCase();
      if (ALLOWED_TOP_LEVEL.has(kw)) {
        prelude = true;
        i += m?.[0].length ?? 1;
        continue;
      }
      out.push({ line, what: `@${kw} at top level (outside any @layer)` });
      i = skipAtRule(text, i);
      continue;
    }
    out.push({ line, what: "rule or content at top level (outside any @layer)" });
    i = skipConstruct(text, i);
  }
  return out;
}

/** Rule 3: file and folder names. */
const KEBAB = /^[a-z0-9]+(-[a-z0-9]+)*(\.[a-z0-9]+)*$/;
const NAMING_EXEMPT = new Set(["README.md", "SKILL.md"]);

/** Every name under `root` that is not kebab-case, as paths relative to `root`. */
export function namingViolations(root: string): string[] {
  const out: string[] = [];
  const walk = (dir: string, prefix: string) => {
    for (const entry of readdirSync(dir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
      const rel = prefix ? `${prefix}/${entry.name}` : entry.name;
      if (!NAMING_EXEMPT.has(entry.name) && !KEBAB.test(entry.name)) out.push(rel);
      if (entry.isDirectory()) walk(join(dir, entry.name), rel);
    }
  };
  walk(root, "");
  return out;
}

/** Rule 4: every blocks/<group>/<id>/ folder is a complete block. Empty folders are not blocks yet. */
export function blockViolations(blocksDir: string): string[] {
  const out: string[] = [];
  if (!existsSync(blocksDir)) return out;
  for (const group of readdirSync(blocksDir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
    if (!group.isDirectory()) continue;
    for (const id of readdirSync(join(blocksDir, group.name), { withFileTypes: true }).sort((a, b) =>
      a.name.localeCompare(b.name)
    )) {
      if (!id.isDirectory()) continue;
      const dir = join(blocksDir, group.name, id.name);
      const files = readdirSync(dir);
      if (files.length === 0) continue;
      const rel = `${group.name}/${id.name}`;
      if (!files.includes("block.html")) out.push(`${rel}: block.html missing`);
      if (!files.includes("meta.json")) {
        out.push(`${rel}: meta.json missing`);
        continue;
      }
      let meta: Record<string, unknown>;
      try {
        meta = JSON.parse(readFileSync(join(dir, "meta.json"), "utf8")) as Record<string, unknown>;
      } catch (e) {
        out.push(`${rel}: meta.json does not parse (${e instanceof Error ? e.message : String(e)})`);
        continue;
      }
      if (meta["id"] !== id.name) out.push(`${rel}: meta.json id ${JSON.stringify(meta["id"])} != folder "${id.name}"`);
      if (meta["group"] !== group.name)
        out.push(`${rel}: meta.json group ${JSON.stringify(meta["group"])} != folder "${group.name}"`);
      for (const key of ["family", "title", "description"]) {
        if (typeof meta[key] !== "string") out.push(`${rel}: meta.json ${key} must be a string`);
      }
      for (const key of ["uses", "tags"]) {
        const v = meta[key];
        if (!Array.isArray(v) || !v.every((x) => typeof x === "string"))
          out.push(`${rel}: meta.json ${key} must be an array of strings`);
      }
      const htmlPath = join(dir, "block.html");
      if (existsSync(htmlPath)) {
        const m = /<(?:html|head|body|script|style)(?![a-z0-9-])/i.exec(readFileSync(htmlPath, "utf8"));
        if (m) out.push(`${rel}: block.html contains <${m[0].slice(1).toLowerCase()}…`);
      }
    }
  }
  return out;
}
