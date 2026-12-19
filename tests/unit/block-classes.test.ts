/**
 * Every block's CSS ships in one bundle, so a block's rules must only reach its own markup, and two blocks must
 * never style one selector differently (the later one would win on every page). See ./block-classes.ts.
 */
import { describe, expect, test } from "bun:test";
import { existsSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { blockClassReport, classesIn, flatRules } from "./block-classes.ts";

const ROOT = join(import.meta.dir, "../..");

function packageClasses(): Set<string> {
  const out = new Set<string>();
  for (const dir of ["src/base", "src/components", "src/motion", "src/charts"]) {
    for (const f of readdirSync(join(ROOT, dir))) {
      if (f.endsWith(".css")) for (const c of classesIn(readFileSync(join(ROOT, dir, f), "utf8"))) out.add(c);
    }
  }
  return out;
}

function blockCss(): [string, string][] {
  const out: [string, string][] = [];
  for (const g of readdirSync(join(ROOT, "blocks"), { withFileTypes: true })) {
    if (!g.isDirectory()) continue;
    for (const id of readdirSync(join(ROOT, "blocks", g.name)).sort()) {
      const p = join(ROOT, "blocks", g.name, id, "block.css");
      if (existsSync(p)) out.push([`${g.name}/${id}`, p]);
    }
  }
  return out;
}

describe("block CSS in the shared bundle", () => {
  const report = blockClassReport(blockCss(), packageClasses());

  test("every selector holds a class of the block's own (no restyling a component everywhere)", () => {
    expect(report.unscoped).toEqual([]);
  });

  test("no selector is styled differently by two blocks", () => {
    expect(report.conflicts).toEqual([]);
  });
});

describe("the checker itself", () => {
  const tmp = (css: string) => {
    const p = join(import.meta.dir, `.tmp-block-${Math.random().toString(36).slice(2)}.css`);
    writeFileSync(p, css);
    return p;
  };

  test("lowers nesting and keeps the @media context", () => {
    const rules = flatRules(".a { color: red; & .b { gap: 1px } @media (min-width: 40rem) { gap: 2px } }");
    expect(rules.map((r) => `${r.context}|${r.selector}`)).toEqual(["|.a", "|.a .b", "@media (min-width:40rem)|.a"]);
  });

  test("flags a rule that only names package classes, but not one scoped by :has(.own)", () => {
    const a = tmp(".btn { gap: 1px } .card:has(.x-own) { gap: 2px } .card:not(.x-own) { gap: 3px }");
    try {
      const r = blockClassReport([["g/a", a]], new Set(["btn", "card"]));
      expect(r.unscoped).toEqual(["g/a: .btn", "g/a: .card:not(.x-own)"]);
    } finally {
      rmSync(a);
    }
  });

  test("flags one selector styled differently by two blocks, allows identical copies", () => {
    const a = tmp(".x { gap: 1px } .y { gap: 1px }");
    const b = tmp(".x { gap: 2px } .y { gap: 1px }");
    try {
      const r = blockClassReport(
        [
          ["g/a", a],
          ["g/b", b],
        ],
        new Set()
      );
      expect(r.conflicts).toEqual([".x: g/a, g/b"]);
    } finally {
      rmSync(a);
      rmSync(b);
    }
  });
});
