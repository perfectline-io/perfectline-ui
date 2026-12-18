/**
 * The AGENTS.md rules, checked mechanically: colour literals outside src/tokens/, layering,
 * kebab-case names and complete block folders. The checkers live in ./rules.ts; the self-checks
 * at the bottom prove each one actually fails on bad input.
 */
import { afterAll, describe, expect, test } from "bun:test";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, relative } from "node:path";
import { blockViolations, colorLiteralViolations, namingViolations, unlayeredViolations } from "./rules.ts";

const ROOT = join(import.meta.dir, "../..");

/** Every CSS file the rules cover: base, component, motion, chart and block styles. Never src/tokens/. */
function coveredCss(): string[] {
  const out: string[] = [];
  for (const dir of ["src/base", "src/components", "src/motion", "src/charts"]) {
    const p = join(ROOT, dir);
    if (!existsSync(p)) continue;
    for (const f of readdirSync(p).sort()) if (f.endsWith(".css")) out.push(join(p, f));
  }
  const blocks = join(ROOT, "blocks");
  if (!existsSync(blocks)) return out;
  for (const g of readdirSync(blocks, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
    if (!g.isDirectory()) continue;
    for (const id of readdirSync(join(blocks, g.name), { withFileTypes: true }).sort((a, b) =>
      a.name.localeCompare(b.name)
    )) {
      if (!id.isDirectory()) continue;
      const css = join(blocks, g.name, id.name, "block.css");
      if (existsSync(css)) out.push(css);
    }
  }
  return out;
}

describe("token rules", () => {
  test("no colour literals in declaration values outside src/tokens/", () => {
    const bad: string[] = [];
    for (const f of coveredCss()) {
      for (const v of colorLiteralViolations(readFileSync(f, "utf8"))) {
        bad.push(`${relative(ROOT, f)}:${v.line}: ${v.value} (matched: ${v.hits.join(", ")})`);
      }
    }
    expect(bad).toEqual([]);
  });

  test("everything is layered", () => {
    const bad: string[] = [];
    for (const f of coveredCss()) {
      for (const v of unlayeredViolations(readFileSync(f, "utf8"))) {
        bad.push(`${relative(ROOT, f)}:${v.line}: ${v.what}`);
      }
    }
    expect(bad).toEqual([]);
  });

  test("file and folder names are kebab-case", () => {
    const bad: string[] = [];
    for (const dir of ["src", "blocks", "scripts", "tests", "site", "skills"]) {
      const p = join(ROOT, dir);
      if (existsSync(p)) for (const v of namingViolations(p)) bad.push(`${dir}/${v}`);
    }
    expect(bad).toEqual([]);
  });

  test("block folders are complete", () => {
    expect(blockViolations(join(ROOT, "blocks"))).toEqual([]);
  });
});

// One temporary folder for all self-checks; /tmp is small, so it goes in afterAll.
const TMP = mkdtempSync(join(tmpdir(), "pl-ui-"));
afterAll(() => rmSync(TMP, { recursive: true, force: true }));

describe("self-checks", () => {
  test("colour literals: hex, colour functions and named colours fail", () => {
    expect(colorLiteralViolations("@layer base { .a { color: #fff; } }")).toHaveLength(1);
    expect(colorLiteralViolations("@layer base { .a { color: #FF00CC; } }")).toHaveLength(1);
    expect(colorLiteralViolations("@layer base { .a { border-color: #ff00ccdd; } }")).toHaveLength(1);
    expect(colorLiteralViolations("@layer base { .a { background: rgb(0 0 0); } }")).toHaveLength(1);
    expect(colorLiteralViolations("@layer base { .a { color: oklch(0.7 0.1 255); } }")).toHaveLength(1);
    expect(colorLiteralViolations("@layer base { .a { color: RED; } }")).toHaveLength(1);
    expect(colorLiteralViolations("@layer base { .a { color: yellowgreen; } }")).toHaveLength(1);
  });

  test("colour literals: tokens, color-mix and the allowed keywords pass", () => {
    expect(colorLiteralViolations("@layer base { .a { color: var(--color-accent); } }")).toEqual([]);
    expect(
      colorLiteralViolations(
        "@layer base { .a { background: color-mix(in oklch, var(--color-accent) 24%, transparent); } }"
      )
    ).toEqual([]);
    expect(
      colorLiteralViolations(
        "@layer base { .a { color: currentColor; border-color: inherit; background: transparent; } }"
      )
    ).toEqual([]);
    expect(colorLiteralViolations('@layer base { .a { content: "see #docs"; } }')).toEqual([]);
  });

  test("layering: plain rules and top-level at-rules fail", () => {
    expect(unlayeredViolations(".card { color: red; }")).toHaveLength(1);
    expect(unlayeredViolations("@media (max-width: 600px) { .a { color: red; } }")).toHaveLength(1);
    expect(unlayeredViolations('@import "x.css";')).toHaveLength(1);
    expect(unlayeredViolations("@supports (display: grid) { .a { color: red; } }")).toHaveLength(1);
  });

  test("layering: the allowed constructs pass", () => {
    expect(unlayeredViolations("@layer theme, base, components, utilities;")).toEqual([]);
    expect(unlayeredViolations("@layer base { .card { color: red; } }")).toEqual([]);
    expect(unlayeredViolations("@keyframes spin { from { opacity: 0; } to { opacity: 1; } }")).toEqual([]);
    expect(unlayeredViolations('@property --radius { syntax: "<length>"; initial-value: 4px; }')).toEqual([]);
    expect(unlayeredViolations('@font-face { font-family: "Geist"; src: url(x.woff2); }')).toEqual([]);
    // Nested at-rules inside a layer are fine, however they look.
    expect(
      unlayeredViolations("@layer base { @media (prefers-reduced-motion: reduce) { .a { color: red; } } }")
    ).toEqual([]);
  });

  test("naming: non-kebab names fail, kebab names and README.md pass", () => {
    const dir = join(TMP, "naming");
    mkdirSync(join(dir, "sub dir"), { recursive: true });
    writeFileSync(join(dir, "Bad_Name.ts"), "");
    writeFileSync(join(dir, "good-file.ts"), "");
    writeFileSync(join(dir, "README.md"), "");
    const bad = namingViolations(dir);
    expect(bad).toContain("Bad_Name.ts");
    expect(bad).toContain("sub dir");
    expect(bad).not.toContain("good-file.ts");
    expect(bad).not.toContain("README.md");
  });

  test("block folders: incomplete blocks fail, a complete one passes", () => {
    const blocks = join(TMP, "blocks");
    mkdirSync(join(blocks, "marketing"), { recursive: true });
    // Empty group folders are not blocks yet: nothing to check.
    expect(blockViolations(blocks)).toEqual([]);

    const hero = join(blocks, "marketing", "hero-split");
    mkdirSync(hero);
    writeFileSync(join(hero, "block.html"), "<section>hi</section>");
    expect(blockViolations(blocks)).toEqual(["marketing/hero-split: meta.json missing"]);

    const meta = {
      id: "hero-split",
      group: "marketing",
      family: "hero",
      title: "Split hero",
      description: "Text and code side by side.",
      uses: [],
      tags: ["marketing"],
    };
    writeFileSync(join(hero, "meta.json"), JSON.stringify(meta));
    expect(blockViolations(blocks)).toEqual([]);

    writeFileSync(join(hero, "meta.json"), JSON.stringify({ ...meta, id: "hero" }));
    expect(blockViolations(blocks)).toEqual(['marketing/hero-split: meta.json id "hero" != folder "hero-split"']);
    writeFileSync(join(hero, "meta.json"), JSON.stringify({ ...meta, uses: "base" }));
    expect(blockViolations(blocks)).toEqual(["marketing/hero-split: meta.json uses must be an array of strings"]);
    writeFileSync(join(hero, "meta.json"), JSON.stringify(meta));

    writeFileSync(join(hero, "block.html"), "<section><script>alert(1)</script></section>");
    expect(blockViolations(blocks)).toEqual(["marketing/hero-split: block.html contains <script…"]);
    // <header> is fine inside a fragment; the whole-document tags are what the rule forbids.
    writeFileSync(join(hero, "block.html"), "<header><section>hi</section></header>");
    expect(blockViolations(blocks)).toEqual([]);
  });
});
