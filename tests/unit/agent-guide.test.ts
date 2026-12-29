import { afterAll, describe, expect, test } from "bun:test";
import { existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { agentGuide, blocks, docs, modules, searchIndex, writeAgentFiles } from "../../scripts/agent-guide.ts";
import { BOOT_SNIPPET } from "../../src/js/theme.ts";

const ROOT = join(import.meta.dir, "../..");
const guide = agentGuide(ROOT);
let out = "";

afterAll(() => {
  if (out) rmSync(out, { recursive: true, force: true });
});

describe("the guide for agents", () => {
  test("stays short enough to read whole (under about 13K tokens)", () => {
    expect(guide.length).toBeLessThan(52_000);
  });

  test("has the skeleton with the boot snippet, the rules, the recipes and the indexes", () => {
    expect(guide).toContain(BOOT_SNIPPET);
    expect(guide).toContain("node_modules/@perfectline-io/ui/dist/perfectline-ui.css");
    for (const heading of [
      "## Commands",
      "## Rules",
      "## Page recipes",
      "## Theme switch",
      "## Code blocks",
      "## Classes",
      "## Blocks",
    ]) {
      expect(guide).toContain(heading);
    }
  });

  test("lists every block and every docs page", () => {
    for (const b of blocks(ROOT)) expect(guide).toContain(`\`${b.id}\``);
    for (const d of docs(ROOT).filter((d) => d.kind !== "guide")) expect(guide).toContain(d.name);
  });

  test("every block id named in the recipes and rules exists", () => {
    const ids = new Set(blocks(ROOT).map((b) => b.id));
    const handWritten = ["docs/agents/recipes.md", "docs/agents/rules.md"].map((f) =>
      readFileSync(join(ROOT, f), "utf8")
    );
    const named = handWritten.flatMap((t) =>
      [...t.matchAll(/`([a-z]+(?:-[a-z0-9]+)+)`/g)]
        .map((m) => m[1] as string)
        .filter((n) =>
          /^(hero|feature|bento|pricing|cta|testimonial|logos|stats|faq|footer|header|banner|blog|contact|newsletter|team|shell|heading|dashboard|list|table|form|detail|auth|empty|notification|modal|onboarding|settings|docs|course|lesson|cart|category|checkout|order|product|promo|reviews|store)-/.test(
            n
          )
        )
    );
    expect(named.filter((n) => !ids.has(n))).toEqual([]);
  });

  test("each class is listed under one module, type roles under type, drawer classes under drawer", () => {
    const mods = modules(ROOT);
    const seen = new Map<string, string>();
    for (const m of mods) {
      for (const c of m.classes) {
        expect(seen.get(c)).toBeUndefined();
        seen.set(c, m.module);
      }
    }
    expect(seen.get("title")).toBe("base/type");
    expect(seen.get("drawer-start")).toBe("components/drawer");
    expect(seen.get("btn")).toBe("components/button");
  });

  test("search entries have unique names and a path", () => {
    const entries = searchIndex(ROOT);
    const names = entries.map((e) => e.name);
    expect(new Set(names).size).toBe(names.length);
    for (const e of entries) expect(e.path).toBeTruthy();
  });

  test("writeAgentFiles writes the guide, the docs pages, the index and the icons", () => {
    out = mkdtempSync(join(tmpdir(), "pl-agents-"));
    writeAgentFiles(ROOT, out);
    expect(readFileSync(join(out, "AGENTS.md"), "utf8")).toBe(guide);
    expect(existsSync(join(out, "docs/components/button.md"))).toBe(true);
    expect(existsSync(join(out, "docs/guides/getting-started.md"))).toBe(true);
    const icons = JSON.parse(readFileSync(join(out, "icons/lucide.json"), "utf8")) as Record<string, string>;
    expect(icons.sun).toContain("<circle");
    expect(existsSync(join(out, "icons/LICENSE"))).toBe(true);
    const solid = JSON.parse(readFileSync(join(out, "icons/phosphor.json"), "utf8")) as Record<string, string>;
    expect(solid["ph-game-controller"]).toContain("<path");
    expect(existsSync(join(out, "icons/LICENSE-phosphor"))).toBe(true);
  });
});
