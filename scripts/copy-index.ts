/**
 * Index of the licensed examples in ~/ui-examples, so tests/unit/copy-check.test.ts can fail when a
 * class list or an image from them shows up in this repo. The index stores SHA-256 hashes only,
 * never the examples' text, so it is safe to keep. Run as a script (bun scripts/copy-index.ts)
 * to (re)build .cache/ui-examples-index.json.
 */
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, extname, join } from "node:path";

export interface Index {
  built: string;
  classLists: string[];
  images: string[];
}

const CLASS_EXT = new Set([".jsx", ".tsx", ".js", ".ts", ".vue", ".html"]);
const IMAGE_EXT = new Set([".png", ".jpg", ".jpeg", ".webp", ".avif", ".gif", ".svg"]);
const SKIP_DIRS = new Set(["node_modules", ".next"]);

/** Where the licensed examples live: UI_EXAMPLES when set, else ~/ui-examples. */
export function examplesDir(): string {
  return process.env.UI_EXAMPLES ?? join(homedir(), "ui-examples");
}

export function cacheFile(): string {
  return join(import.meta.dir, "..", ".cache", "ui-examples-index.json");
}

/** Split on whitespace, drop empties, unique, sort, one space. Fewer than 4 classes is not a fingerprint. */
export function normalizeClassList(s: string): string | null {
  const parts = [...new Set(s.split(/\s+/).filter(Boolean))].sort();
  return parts.length < 4 ? null : parts.join(" ");
}

const CLASS_PATTERNS = [
  /\bclass\s*=\s*"([^"]*)"/g,
  /\bclass\s*=\s*'([^']*)'/g,
  /\bclassName\s*=\s*"([^"]*)"/g,
  /\bclassName\s*=\s*'([^']*)'/g,
  /\bclassName\s*=\s*\{`([^`]*)`\}/g,
  /\bclassName\s*=\s*\{'([^']*)'\}/g,
  /\bclassName\s*=\s*\{"([^"]*)"\}/g,
];

/** Every class-list value in text: the class/className attribute forms, plus the JSX ones without interpolation. */
export function extractClassLists(text: string): string[] {
  const out: string[] = [];
  for (const re of CLASS_PATTERNS) {
    for (const m of text.matchAll(re)) {
      const v = m[1];
      if (v !== undefined && !v.includes("${")) out.push(v);
    }
  }
  return out;
}

export function sha256(data: string | Uint8Array): string {
  return createHash("sha256").update(data).digest("hex");
}

function walk(dir: string, visit: (path: string) => void): void {
  for (const entry of readdirSync(dir).sort()) {
    const p = join(dir, entry);
    if (!statSync(p).isDirectory()) {
      visit(p);
      continue;
    }
    if (entry.startsWith(".") || SKIP_DIRS.has(entry)) continue;
    walk(p, visit);
  }
}

export function buildIndex(examplesDir: string): Index {
  const classLists = new Set<string>();
  const images = new Set<string>();
  walk(examplesDir, (p) => {
    const ext = extname(p).toLowerCase();
    if (CLASS_EXT.has(ext)) {
      for (const list of extractClassLists(readFileSync(p, "utf8"))) {
        const norm = normalizeClassList(list);
        if (norm) classLists.add(sha256(norm));
      }
    } else if (IMAGE_EXT.has(ext)) {
      images.add(sha256(readFileSync(p)));
    }
  });
  return { built: new Date().toISOString(), classLists: [...classLists].sort(), images: [...images].sort() };
}

if (import.meta.main) {
  const dir = examplesDir();
  if (!existsSync(dir)) {
    console.error(`no examples folder at ${dir}; set UI_EXAMPLES to build an index`);
    process.exit(1);
  }
  const index = buildIndex(dir);
  const out = cacheFile();
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, `${JSON.stringify(index, null, 2)}\n`);
  console.log(`indexed ${index.classLists.length} class lists and ${index.images.length} images from ${dir}`);
}
