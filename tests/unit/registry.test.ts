import { beforeAll, describe, expect, test } from "bun:test";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { build } from "../../scripts/build.ts";
import { usesIcons } from "../../scripts/registry.ts";

const DIST = join(import.meta.dir, "../../dist");
const REG = join(DIST, "registry");

const parse = (p: string) => JSON.parse(readFileSync(p, "utf8"));

beforeAll(async () => {
  await build();
});

describe("registry", () => {
  test("every item file parses and has the right shape", () => {
    expect(existsSync(REG)).toBe(true);
    const itemFiles = readdirSync(REG)
      .filter((f) => f.endsWith(".json") && f !== "index.json")
      .sort();
    expect(itemFiles.length).toBeGreaterThan(0);
    for (const f of itemFiles) {
      const item = parse(join(REG, f));
      expect(item.name).toBe(f.replace(/\.json$/, ""));
      expect(item.$schema).toBe("https://ui.shadcn.com/schema/registry-item.json");
      expect(["registry:theme", "registry:style", "registry:ui", "registry:block"]).toContain(item.type);
      expect(typeof item.title).toBe("string");
      expect(typeof item.description).toBe("string");
      expect(Array.isArray(item.registryDependencies)).toBe(true);
      expect(item.files.length).toBeGreaterThan(0);
      for (const file of item.files) {
        expect(file.type).toBe("registry:file");
        expect(typeof file.path).toBe("string");
        expect(typeof file.target).toBe("string");
        // No file content is empty: an empty module would install broken.
        expect(file.content.length).toBeGreaterThan(0);
      }
    }
  });

  test("names are unique", () => {
    const itemFiles = readdirSync(REG).filter((f) => f.endsWith(".json") && f !== "index.json");
    const names = itemFiles.map((f) => f.replace(/\.json$/, ""));
    expect(new Set(names).size).toBe(names.length);
  });

  test("every dependency exists as an item", () => {
    const names = new Set(
      readdirSync(REG)
        .filter((f) => f.endsWith(".json") && f !== "index.json")
        .map((f) => f.replace(/\.json$/, ""))
    );
    for (const f of names) {
      for (const dep of parse(join(REG, `${f}.json`)).registryDependencies) {
        expect(names.has(dep)).toBe(true);
      }
    }
  });

  test("index and item files agree", () => {
    const index = parse(join(REG, "index.json"));
    expect(index.$schema).toBe("https://ui.shadcn.com/schema/registry.json");
    expect(index.name).toBe("perfectline");
    expect(index.homepage).toBe("https://ethan-perfectline-ui-docs.dev.perfectline.io");
    const withoutContent = (item: { files: { content?: string }[] }) => ({
      ...item,
      files: item.files.map(({ content: _content, ...rest }) => rest),
    });
    const byName = new Map<string, unknown>();
    for (const f of readdirSync(REG).filter((f) => f.endsWith(".json") && f !== "index.json")) {
      byName.set(f.replace(/\.json$/, ""), withoutContent(parse(join(REG, f))));
    }
    expect(index.items.map((i: { name: string }) => i.name)).toEqual([...byName.keys()].sort());
    for (const item of index.items) {
      expect(item).toEqual(byName.get(item.name));
      for (const file of item.files) expect(file).not.toHaveProperty("content");
    }
  });

  test("a block that inlines an icon depends on icon", () => {
    expect(usesIcons('<svg class="icon" viewBox="0 0 24 24"></svg>')).toBe(true);
    expect(usesIcons('<svg class="icon icon-sm"></svg><span class="x icon"></span>')).toBe(true);
    expect(usesIcons('<span class="icon-tile"></span><span class="lexicon"></span>')).toBe(false);
    const blocks = readdirSync(REG)
      .filter((f) => f.endsWith(".json") && f !== "index.json")
      .map((f) => parse(join(REG, f)))
      .filter((item) => item.type === "registry:block");
    expect(blocks.length).toBeGreaterThan(0);
    for (const item of blocks) {
      const html = item.files.find((f: { path: string }) => f.path.endsWith(".html")).content;
      if (usesIcons(html)) expect(item.registryDependencies).toContain("icon");
    }
  });
});
