/**
 * Groups the problems the last e2e run wrote to test-results/problems/: one line per kind of problem (an axe rule
 * or sideways overflow) with how many pages and which, so a long run reads in a minute.
 *   bun tests/e2e/summary.ts [--full]
 */
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";

const DIR = resolve(import.meta.dir, "../../test-results/problems");
const full = process.argv.includes("--full");
if (!existsSync(DIR)) {
  console.log("no problems recorded (or no run yet)");
  process.exit(0);
}

const groups = new Map<string, Set<string>>();
for (const f of readdirSync(DIR).filter((n) => n.endsWith(".json"))) {
  const r = JSON.parse(readFileSync(join(DIR, f), "utf8")) as { theme: string; path: string; problems: string[] };
  for (const p of r.problems) {
    const m = /^(\d+): (?:axe (\S+)|(page is))/.exec(p);
    const kind = m?.[2] ? `axe ${m[2]}` : m?.[3] ? "overflow" : p;
    const set = groups.get(kind) ?? new Set<string>();
    set.add(
      full
        ? `${r.theme} ${p.split(":")[0]} ${r.path} — ${p.slice(p.indexOf(":") + 2)}`
        : `${r.path} (${r.theme} ${m?.[1]})`
    );
    groups.set(kind, set);
  }
}
for (const [kind, where] of [...groups].sort((a, b) => b[1].size - a[1].size)) {
  console.log(`\n${kind}: ${where.size}`);
  for (const w of [...where].sort()) console.log(`  ${w}`);
}
