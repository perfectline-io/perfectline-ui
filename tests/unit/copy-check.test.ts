import { describe, expect, test } from "bun:test";
import { existsSync, lstatSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, extname, join, relative } from "node:path";
import {
  buildIndex,
  cacheFile,
  examplesDir,
  extractClassLists,
  type Index,
  normalizeClassList,
  sha256,
} from "../../scripts/copy-index.ts";

const ROOT = join(import.meta.dir, "../..");
const EXAMPLES = examplesDir();
const CACHE = cacheFile();

/** The index, built and written on first use when the examples folder exists; null when neither exists. */
function loadIndex(): Index | null {
  if (existsSync(CACHE)) return JSON.parse(readFileSync(CACHE, "utf8")) as Index;
  if (!existsSync(EXAMPLES)) return null;
  const index = buildIndex(EXAMPLES);
  mkdirSync(dirname(CACHE), { recursive: true });
  writeFileSync(CACHE, `${JSON.stringify(index, null, 2)}\n`);
  return index;
}

describe("normalizeClassList", () => {
  test("splits, drops empties, uniques, sorts and joins", () => {
    expect(normalizeClassList("btn  primary\n large btn flex ")).toBe("btn flex large primary");
  });

  test("fewer than 4 classes is not a fingerprint", () => {
    expect(normalizeClassList("btn btn-sm btn-primary")).toBeNull();
    expect(normalizeClassList("")).toBeNull();
  });

  test("four or more classes survive", () => {
    expect(normalizeClassList("d b a c")).toBe("a b c d");
  });
});

describe("extractClassLists", () => {
  const value = "card body footer meta";
  const forms = [
    `<div class="${value}"></div>`,
    `<span class='${value}'></span>`,
    `<Btn className="${value}" />`,
    `<Btn className='${value}' />`,
    `<Btn className={\`${value}\`} />`,
    `<Btn className={'${value}'} />`,
    `<Btn className={"${value}"} />`,
  ];

  test("finds every attribute form", () => {
    expect(extractClassLists(forms.join("\n"))).toHaveLength(7);
  });

  test("skips template literals with interpolation", () => {
    expect(extractClassLists(`<Btn className={\`card \${size} body footer meta\`} />`)).toEqual([]);
  });

  test("no class attributes, no matches", () => {
    expect(extractClassLists("<p>plain text</p>")).toEqual([]);
  });
});

const index = loadIndex();
if (!index) console.log("copy-check: no .cache index and no examples folder; skipping the repo scan");

const SCAN_DIRS = ["src", "blocks", "site", "skills"];
const CLASS_FILES = new Set([".html", ".css", ".ts", ".tsx", ".md"]);
const IMAGE_EXT = new Set([".png", ".jpg", ".jpeg", ".webp", ".avif", ".gif", ".svg"]);
const SKIP = new Set(["node_modules", "dist", "site-dist"]);

function walk(dir: string, visit: (path: string) => void): void {
  for (const entry of readdirSync(dir).sort()) {
    const p = join(dir, entry);
    const st = lstatSync(p);
    // Links point at generated files (skills/perfectline-ui/references/guide.md -> dist/AGENTS.md), which may not
    // exist yet in a fresh checkout; the files they point to are checked where they live.
    if (st.isSymbolicLink()) continue;
    if (st.isDirectory()) {
      if (!SKIP.has(entry)) walk(p, visit);
    } else visit(p);
  }
}

const repoScan = index ? describe : describe.skip;
repoScan("copy check", () => {
  test("no class list or image from the licensed examples appears in src, blocks, site or skills", () => {
    const idx = index as Index;
    const classHashes = new Set(idx.classLists);
    const imageHashes = new Set(idx.images);
    const found: string[] = [];
    for (const dir of SCAN_DIRS) {
      const root = join(ROOT, dir);
      if (!existsSync(root)) continue;
      walk(root, (p) => {
        const rel = relative(ROOT, p);
        const ext = extname(p).toLowerCase();
        if (CLASS_FILES.has(ext)) {
          const lines = readFileSync(p, "utf8").split("\n");
          lines.forEach((line, i) => {
            for (const list of extractClassLists(line)) {
              const norm = normalizeClassList(list);
              if (norm && classHashes.has(sha256(norm))) found.push(`${rel}:${i + 1}`);
            }
          });
        } else if (IMAGE_EXT.has(ext) && imageHashes.has(sha256(readFileSync(p)))) {
          found.push(rel);
        }
      });
    }
    expect(found).toEqual([]);
  });
});
