/**
 * The gzip size budget: every built module has a ceiling in size-budget.json.
 * `bun scripts/size.ts` builds, measures dist/ and prints a table, exiting 1 when anything is over.
 */
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

const ROOT = join(import.meta.dir, "..");
const DIST = join(ROOT, "dist");
const BUDGET_FILE = join(ROOT, "size-budget.json");

export interface Budget {
  gzip: Record<string, number>;
}

export interface Row {
  file: string;
  gzip: number;
  budget: number;
  ok: boolean;
}

/** A pattern's `*` matches exactly one path segment; every other character is literal. */
function patternToRegExp(pat: string): RegExp {
  const src = pat
    .split("*")
    .map((s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))
    .join("[^/]+");
  return new RegExp(`^${src}$`);
}

function filesUnder(dir: string): string[] {
  const out: string[] = [];
  const walk = (d: string, rel: string) => {
    for (const entry of readdirSync(d).sort()) {
      const p = join(d, entry);
      const here = rel ? `${rel}/${entry}` : entry;
      if (statSync(p).isDirectory()) walk(p, here);
      else out.push(here);
    }
  };
  walk(dir, "");
  return out;
}

export function measure(distDir: string, budget: Budget): Row[] {
  const patterns = Object.entries(budget.gzip).map(([pat, limit]) => ({ re: patternToRegExp(pat), limit }));
  const rows: Row[] = [];
  for (const file of filesUnder(distDir)) {
    const hit = patterns.find(({ re }) => re.test(file));
    if (!hit) continue;
    const gzip = Bun.gzipSync(readFileSync(join(distDir, file)), { level: 9 }).length;
    rows.push({ file, gzip, budget: hit.limit, ok: gzip <= hit.limit });
  }
  return rows.sort((a, b) => a.file.localeCompare(b.file));
}

if (import.meta.main) {
  const { build } = await import("./build.ts");
  await build();
  const budget = JSON.parse(readFileSync(BUDGET_FILE, "utf8")) as Budget;
  const rows = measure(DIST, budget).sort((a, b) => b.gzip - a.gzip);
  const w = Math.max(...rows.map((r) => r.file.length), 4) + 2;
  console.log(`${"file".padEnd(w)}${"gzip".padStart(8)}${"budget".padStart(9)}  ok`);
  for (const r of rows) {
    console.log(
      `${r.file.padEnd(w)}${String(r.gzip).padStart(8)}${String(r.budget).padStart(9)}  ${r.ok ? "ok" : "OVER"}`
    );
  }
  if (rows.some((r) => !r.ok)) process.exit(1);
}
