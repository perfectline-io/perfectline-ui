/**
 * The pl-ui commands that help someone (or an agent) build pages from the package without browsing it:
 * show, search, icon and check. They read what scripts/agent-guide.ts writes into dist/: docs/ (the docs pages
 * and index.json), icons/*.json, blocks/ and perfectline-ui.css. Node built-ins only.
 */
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve as resolvePath } from "node:path";

export interface SearchEntry {
  name: string;
  kind: string;
  title: string;
  description: string;
  path: string;
  words: string;
}

const read = (p: string) => readFileSync(p, "utf8");

export function loadSearchIndex(dist: string): SearchEntry[] {
  const p = join(dist, "docs/index.json");
  if (!existsSync(p)) throw new Error(`no docs index at ${p}; is the package built?`);
  return JSON.parse(read(p)) as SearchEntry[];
}

let iconCache: { dist: string; icons: Record<string, string> } | undefined;
export function loadIcons(dist: string): Record<string, string> {
  if (iconCache?.dist === dist) return iconCache.icons;
  const icons: Record<string, string> = {};
  for (const set of ["lucide", "phosphor"]) {
    const p = join(dist, `icons/${set}.json`);
    if (existsSync(p)) Object.assign(icons, JSON.parse(read(p)));
  }
  iconCache = { dist, icons };
  return icons;
}

const LINES =
  'viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"';
const SOLID = 'viewBox="0 0 256 256" fill="currentColor"';

/** The SVG the build inlines for {{icon:NAME CLASSES}}: our wrapper round Lucide's lines, or Phosphor's solid shapes (ph-NAME). */
export function iconSvg(name: string, inner: string, extraClass?: string): string {
  const cls = extraClass ? `icon ${extraClass}` : "icon";
  return `<svg class="${cls}" xmlns="http://www.w3.org/2000/svg" ${name.startsWith("ph-") ? SOLID : LINES} aria-hidden="true" focusable="false">${inner}</svg>`;
}

const PLACEHOLDER = /\{\{icon:([^}]+)\}\}/g;
const INLINED = new RegExp(
  `<svg class="icon(?: ([^"]*))?" xmlns="http://www\\.w3\\.org/2000/svg" (?:${LINES}|${SOLID}) aria-hidden="true" focusable="false">([\\s\\S]*?)</svg>`,
  "g"
);

/** Swaps every {{icon:NAME CLASSES}} for its SVG. Unknown names are left as they are and returned. */
export function inlineIcons(html: string, dist: string): { html: string; count: number; unknown: string[] } {
  const icons = loadIcons(dist);
  let count = 0;
  const unknown: string[] = [];
  const out = html.replace(PLACEHOLDER, (whole, inner: string) => {
    const [name = "", ...rest] = inner.trim().split(/\s+/);
    const svg = icons[name];
    if (svg === undefined) {
      unknown.push(name);
      return whole;
    }
    count++;
    return iconSvg(name, svg, rest.length ? rest.join(" ") : undefined);
  });
  return { html: out, count, unknown };
}

/** The other way: inlined SVGs back to {{icon:NAME CLASSES}}, so printed markup stays short. */
export function collapseIcons(html: string, dist: string): string {
  const icons = loadIcons(dist);
  const byInner = new Map(Object.entries(icons).map(([name, inner]) => [inner, name]));
  return html.replace(INLINED, (whole, extra: string | undefined, inner: string) => {
    const name = byInner.get(inner);
    return name ? `{{icon:${name}${extra ? ` ${extra}` : ""}}}` : whole;
  });
}

/** Item names in the forms people type: `button`, `charts/card` (= chart-card), `motion/reveal`, a block id. */
function normalName(name: string): string {
  const parts = name
    .replace(/\.(md|html)$/, "")
    .split("/")
    .filter(Boolean);
  const last = parts.at(-1) ?? name;
  const kind = parts.at(-2);
  if (kind === "charts" && !last.startsWith("chart-")) return `chart-${last}`;
  if (kind === "motion" && !last.startsWith("motion-")) return `motion-${last}`;
  return last;
}

/** Ranks index entries for some words: every word must appear; name hits count most, then the title. */
export function search(dist: string, query: string): SearchEntry[] {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (!words.length) return [];
  const score = (e: SearchEntry, all: boolean) => {
    let s = 0;
    let hits = 0;
    for (const w of words) {
      const inWords = e.words.includes(w);
      if (inWords) hits++;
      if (e.name.includes(w)) s += 4;
      if (e.title.toLowerCase().includes(w)) s += 2;
      if (inWords) s += 1;
    }
    return all && hits < words.length ? 0 : s;
  };
  const index = loadSearchIndex(dist);
  const rank = (all: boolean) =>
    index
      .map((e) => ({ e, s: score(e, all) }))
      .filter((x) => x.s > 0)
      .sort((a, b) => b.s - a.s || a.e.name.localeCompare(b.e.name))
      .map((x) => x.e);
  const strict = rank(true);
  return strict.length ? strict : rank(false);
}

export interface ShowOptions {
  inline?: boolean | undefined;
}

/** A block's markup with a short header, or a docs page; null when the name is unknown. */
export function show(dist: string, name: string, options: ShowOptions = {}): string | null {
  const wanted = normalName(name);
  const index = loadSearchIndex(dist);
  const entry =
    index.find((e) => e.name === wanted && !e.kind.startsWith("block")) ?? index.find((e) => e.name === wanted);
  if (!entry) return null;
  if (entry.kind.startsWith("block")) {
    const dir = join(dist, entry.path);
    const meta = JSON.parse(read(join(dir, "meta.json"))) as { uses?: string[]; tags?: string[] };
    const html = read(join(dir, "block.html"));
    const body = options.inline ? html : collapseIcons(html, dist);
    const iconNote = options.inline
      ? ""
      : "\n     Icons are written {{icon:NAME}}: after pasting, run `pl-ui icon --inline FILE` (or show it with --inline).";
    return `<!-- ${entry.name} (${entry.kind.replace("block:", "")} block): ${entry.title}
     ${entry.description}
     Uses: ${(meta.uses ?? []).join(", ") || "only base styles"} (all in perfectline-ui.css).${iconNote} -->
${body.trim()}
`;
  }
  const md = read(join(dist, "docs", entry.path));
  return options.inline ? inlineIcons(md, dist).html : md;
}

/** Icon names that contain a word. */
export function findIcons(dist: string, word: string): string[] {
  const w = word.toLowerCase();
  return Object.keys(loadIcons(dist)).filter((n) => n.includes(w));
}

// ---------------------------------------------------------------------------------------------------------------
// check

export interface Problem {
  file: string;
  line: number;
  message: string;
}

/** Class names in a stylesheet (comments, strings and url() left out). */
export function cssClasses(css: string): Set<string> {
  const clean = css
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/url\([^)]*\)/g, "")
    .replace(/"[^"]*"|'[^']*'/g, "");
  return new Set([...clean.matchAll(/\.(-?[a-zA-Z_][\w-]*)/g)].map((m) => m[1] as string));
}

const classAttrs = (html: string) =>
  [...html.matchAll(/\bclass="([^"]*)"/g)].flatMap((m) => (m[1] ?? "").split(/\s+/).filter(Boolean));

let knownCache: { dist: string; css: Set<string>; all: Set<string> } | undefined;
/** Classes the package has: those its CSS styles, plus hook classes its blocks and docs examples use. */
export function knownClasses(dist: string): { css: Set<string>; all: Set<string> } {
  if (knownCache?.dist === dist) return knownCache;
  const css = cssClasses(read(join(dist, "perfectline-ui.css")));
  const all = new Set(css);
  const blocksDir = join(dist, "blocks");
  if (existsSync(blocksDir)) {
    for (const group of readdirSync(blocksDir)) {
      const g = join(blocksDir, group);
      if (!existsSync(g) || group.endsWith(".css")) continue;
      for (const id of readdirSync(g)) {
        const f = join(g, id, "block.html");
        if (existsSync(f)) for (const c of classAttrs(read(f))) all.add(c);
      }
    }
  }
  const docsDir = join(dist, "docs");
  if (existsSync(docsDir)) {
    for (const kind of readdirSync(docsDir)) {
      const k = join(docsDir, kind);
      if (kind.endsWith(".json")) continue;
      for (const f of readdirSync(k)) if (f.endsWith(".md")) for (const c of classAttrs(read(join(k, f)))) all.add(c);
    }
  }
  knownCache = { dist, css, all };
  return knownCache;
}

function distance(a: string, b: string, max: number): number {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    let best = i;
    for (let j = 1; j <= b.length; j++) {
      const v = Math.min(
        (prev[j] ?? 0) + 1,
        (cur[j - 1] ?? 0) + 1,
        (prev[j - 1] ?? 0) + (a[i - 1] === b[j - 1] ? 0 : 1)
      );
      cur.push(v);
      best = Math.min(best, v);
    }
    if (best > max) return max + 1;
    prev = cur;
  }
  return prev[b.length] ?? max + 1;
}

/** The nearest class the package styles, if one is close. */
export function didYouMean(name: string, known: Iterable<string>): string | undefined {
  const max = name.length > 10 ? 3 : 2;
  let best: string | undefined;
  let bestD = max + 1;
  for (const k of known) {
    const d = distance(name, k, max);
    if (d < bestD || (d === bestD && best && k.length < best.length)) {
      best = k;
      bestD = d;
    }
  }
  return bestD <= max ? best : undefined;
}

const NAMED_COLOURS =
  "white|black|red|green|blue|yellow|orange|purple|pink|gray|grey|silver|maroon|navy|teal|olive|lime|aqua|fuchsia|brown|gold|indigo|violet|cyan|magenta|beige|coral|crimson|salmon|tomato|turquoise|khaki|lavender|plum|orchid|tan|chocolate|ivory|snow|azure|slategray|darkgray|lightgray|whitesmoke|gainsboro";
const COLOUR_VALUE = new RegExp(
  `#[0-9a-fA-F]{3,8}\\b|\\b(?:rgba?|hsla?|oklch|oklab|lab|lch|hwb|color)\\(|(?<![-\\w.#$@])(?:${NAMED_COLOURS})(?![-\\w])`,
  "i"
);

/** Colour values in CSS declarations, with the offset of each declaration. */
export function colourLiterals(css: string): { offset: number; text: string }[] {
  const out: { offset: number; text: string }[] = [];
  const clean = css.replace(/\/\*[\s\S]*?\*\//g, (m) => " ".repeat(m.length));
  for (const m of clean.matchAll(/([\w-]+)\s*:\s*([^;{}]+)/g)) {
    const value = (m[2] ?? "").replace(/url\([^)]*\)/g, "");
    const found = COLOUR_VALUE.exec(value);
    if (found) out.push({ offset: m.index ?? 0, text: `${m[1]}: ${value.trim()}` });
  }
  return out;
}

const lineAt = (text: string, offset: number) => text.slice(0, offset).split("\n").length;

function accessibleName(attrs: string, inner: string): boolean {
  if (/\baria-label(?:ledby)?="[^"]*\S[^"]*"|\btitle="[^"]*\S/.test(attrs)) return true;
  if (/<img\b[^>]*\balt="[^"]*\S/.test(inner)) return true;
  const text = inner
    .replace(/<svg\b[\s\S]*?<\/svg>/g, "")
    .replace(/\{\{icon:[^}]*\}\}/g, "")
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/g, " ")
    .trim();
  return text.length > 0;
}

interface CheckOptions {
  /** The pages come out of a bundler (Vite, Astro, Next.js). Their stylesheet is the package's and the app's CSS in
   *  one renamed file, so it is not read: every class has to be the package's (or in a <style> on the page). */
  bundled?: boolean | undefined;
}

/** Problems in one HTML page (or one CSS file: only its colours). */
export function checkFile(dist: string, file: string, options: CheckOptions = {}): Problem[] {
  const path = resolvePath(file);
  const text = read(path);
  const problems: Problem[] = [];
  const at = (offset: number, message: string) => problems.push({ file, line: lineAt(text, offset), message });

  if (path.endsWith(".css")) {
    for (const c of colourLiterals(text))
      at(c.offset, `colour value in your CSS (${c.text}); use a token, var(--color-…)`);
    return problems;
  }

  // The page's own CSS: <style> blocks and linked stylesheets that are not the package's.
  const ownCss: string[] = [];
  for (const m of text.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/g)) {
    const css = m[1] ?? "";
    ownCss.push(css);
    const start = (m.index ?? 0) + m[0].indexOf(css);
    for (const c of colourLiterals(css))
      at(start + c.offset, `colour value in your CSS (${c.text}); use a token, var(--color-…)`);
  }
  const links = [...text.matchAll(/<link\b[^>]*\brel="?stylesheet"?[^>]*>/g)].map(
    (m) => /\bhref="([^"]+)"/.exec(m[0])?.[1] ?? ""
  );
  const ownFiles = options.bundled ? [] : links.filter((h) => h && !/perfectline|^https?:|^\/\//.test(h));
  for (const href of ownFiles) {
    const css = join(dirname(path), href.replace(/[?#].*$/, ""));
    if (!existsSync(css)) continue;
    const t = read(css);
    ownCss.push(t);
    for (const c of colourLiterals(t)) {
      problems.push({
        file: css,
        line: lineAt(t, c.offset),
        message: `colour value in your CSS (${c.text}); use a token, var(--color-…)`,
      });
    }
  }
  for (const m of text.matchAll(/\bstyle="([^"]*)"/g)) {
    for (const c of colourLiterals(m[1] ?? ""))
      at(m.index ?? 0, `colour value in a style attribute (${c.text}); use a token`);
  }

  const linksPackage =
    options.bundled ||
    links.some((h) => /perfectline/.test(h)) ||
    ownCss.some((css) => /@import[^;]*perfectline/.test(css));
  if (!linksPackage) {
    problems.push({
      file,
      line: 1,
      message: "no PerfectLine stylesheet: link node_modules/@perfectline-io/ui/dist/perfectline-ui.css in <head>",
    });
  }

  // Classes neither the package nor the page's own CSS has.
  const known = knownClasses(dist);
  const own = new Set(ownCss.flatMap((css) => [...cssClasses(css)]));
  const reported = new Set<string>();
  for (const m of text.matchAll(/\bclass="([^"]*)"/g)) {
    for (const c of (m[1] ?? "").split(/\s+/).filter(Boolean)) {
      if (known.all.has(c) || own.has(c) || reported.has(c) || c.includes("{{")) continue;
      reported.add(c);
      const near = didYouMean(c, known.css);
      at(m.index ?? 0, `class "${c}" is not in the package or your CSS${near ? `; did you mean "${near}"?` : ""}`);
    }
  }

  // Buttons and links without a name, images without alt, duplicate ids, icons left as placeholders.
  for (const m of text.matchAll(/<(button|a)\b([^>]*)>([\s\S]*?)<\/\1>/g)) {
    if (!accessibleName(m[2] ?? "", m[3] ?? "")) {
      at(
        m.index ?? 0,
        `<${m[1]}> has no accessible name: add text, or aria-label for an icon-only ${m[1] === "a" ? "link" : "button"}`
      );
    }
  }
  for (const m of text.matchAll(/<img\b[^>]*>/g)) {
    if (!/\balt=/.test(m[0])) at(m.index ?? 0, `<img> without alt (alt="" when it is decoration)`);
  }
  const ids = new Map<string, number>();
  for (const m of text.matchAll(/\sid="([^"]+)"/g)) {
    const id = m[1] as string;
    if (ids.has(id)) at(m.index ?? 0, `id "${id}" is used twice (first on line ${ids.get(id)})`);
    else ids.set(id, lineAt(text, m.index ?? 0));
  }
  const placeholder = /\{\{icon:[^}]*\}\}/.exec(text);
  if (placeholder) at(placeholder.index, `icons not inlined (${placeholder[0]}): run pl-ui icon --inline ${file}`);

  return problems.sort((a, b) => (a.file === b.file ? a.line - b.line : a.file.localeCompare(b.file)));
}

export function check(dist: string, files: string[], options: CheckOptions = {}): Problem[] {
  return files.flatMap((f) => checkFile(dist, f, options));
}

/** `pl-ui icon --inline FILE…`: writes the files back with every placeholder swapped. */
export function inlineIconsInFiles(
  dist: string,
  files: string[]
): { file: string; count: number; unknown: string[] }[] {
  return files.map((file) => {
    const before = read(file);
    const r = inlineIcons(before, dist);
    if (r.html !== before) writeFileSync(file, r.html);
    return { file, count: r.count, unknown: r.unknown };
  });
}
