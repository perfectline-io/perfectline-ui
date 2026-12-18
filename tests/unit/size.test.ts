import { afterAll, beforeAll, describe, expect, test } from "bun:test";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { build } from "../../scripts/build.ts";
import { type Budget, measure } from "../../scripts/size.ts";

const ROOT = join(import.meta.dir, "../..");
const DIST = join(ROOT, "dist");
const budget = JSON.parse(readFileSync(join(ROOT, "size-budget.json"), "utf8")) as Budget;

let tmp = "";

beforeAll(async () => {
  await build();
});

afterAll(() => {
  if (tmp) rmSync(tmp, { recursive: true, force: true });
});

describe("size budget", () => {
  test("every built module is within its gzip budget", () => {
    const over = measure(DIST, budget).filter((r) => !r.ok);
    expect(over.map((r) => `${r.file}: ${r.gzip} gzip, budget ${r.budget}`)).toEqual([]);
  });

  test("a pattern's * matches exactly one path segment", () => {
    tmp = mkdtempSync(join(tmpdir(), "pl-ui-"));
    mkdirSync(join(tmp, "components", "deep"), { recursive: true });
    writeFileSync(join(tmp, "components", "btn.css"), ".btn { color: red; }");
    writeFileSync(join(tmp, "components", "deep", "nested.css"), ".x { color: red; }");
    writeFileSync(join(tmp, "top.css"), ".top { color: red; }");
    const rows = measure(tmp, { gzip: { "components/*.css": 100, "top.css": 100 } });
    // top.css is exact; components/*.css takes btn.css but not components/deep/nested.css.
    expect(rows.map((r) => r.file)).toEqual(["components/btn.css", "top.css"]);
    expect(rows.every((r) => r.ok)).toBe(true);
  });
});
