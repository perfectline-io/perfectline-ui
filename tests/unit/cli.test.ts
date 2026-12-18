import { afterAll, describe, expect, test } from "bun:test";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { add, loadIndex, parseRegistry, resolve } from "../../src/cli/pl-ui.ts";

let root = "";
let registryDir = "";
let projectDir = "";

const reg = () => parseRegistry(registryDir);

const item = (name: string, type: string, deps: string[], target: string, content: string, group?: string) => ({
  name,
  type,
  title: name,
  description: "",
  registryDependencies: deps,
  files: [{ path: `${name}.css`, type: "registry:file", target, content }],
  ...(group ? { meta: { group } } : {}),
});

const TOKENS = item("tokens", "registry:theme", [], "styles/perfectline/tokens.css", ":root { --x: 1; }");
const BASE = item("base", "registry:style", ["tokens"], "styles/perfectline/base.css", "* { box-sizing: border-box; }");
const BUTTON = item(
  "button",
  "registry:ui",
  ["base"],
  "styles/perfectline/components/button.css",
  ".btn { color: red; }"
);
const HERO = item(
  "hero",
  "registry:block",
  ["button"],
  "perfectline/blocks/hero.html",
  `<div class="hero">hi</div>`,
  "marketing"
);

afterAll(() => {
  if (root) rmSync(root, { recursive: true, force: true });
});

// A tiny fake registry in a temporary folder; projects are added into another folder.
root = mkdtempSync(join(tmpdir(), "pl-ui-"));
registryDir = join(root, "registry");
projectDir = join(root, "project");
mkdirSync(registryDir);
for (const it of [TOKENS, BASE, BUTTON, HERO]) writeFileSync(join(registryDir, `${it.name}.json`), JSON.stringify(it));
writeFileSync(
  join(registryDir, "index.json"),
  JSON.stringify({
    $schema: "https://ui.shadcn.com/schema/registry.json",
    name: "perfectline",
    homepage: "https://example.com",
    items: [TOKENS, BASE, BUTTON, HERO],
  })
);

describe("pl-ui", () => {
  test("loadIndex reads the index", async () => {
    const index = await loadIndex(reg());
    expect(index.items.map((i) => i.name)).toEqual(["tokens", "base", "button", "hero"]);
  });

  test("resolve puts dependencies before dependants, each item once", async () => {
    const items = await resolve(reg(), ["hero", "tokens"]);
    expect(items.map((i) => i.name)).toEqual(["tokens", "base", "button", "hero"]);
  });

  test("an unknown name throws", async () => {
    await expect(resolve(reg(), ["nope"])).rejects.toThrow('unknown registry item "nope"');
  });

  test("add writes the item and its dependencies into the project", async () => {
    const lines: string[] = [];
    const result = await add(reg(), ["button"], { dir: projectDir, log: (l) => lines.push(l) });
    expect(result.written).toHaveLength(3);
    expect(result.conflicts).toHaveLength(0);
    expect(readFileSync(join(projectDir, "styles/perfectline/tokens.css"), "utf8")).toBe(":root { --x: 1; }");
    expect(readFileSync(join(projectDir, "styles/perfectline/components/button.css"), "utf8")).toBe(
      ".btn { color: red; }"
    );
    expect(lines.at(-1)).toBe("3 written, 0 skipped, 0 conflicts");
  });

  test("an identical file is skipped, a different one conflicts unless --force", async () => {
    const lines: string[] = [];
    const again = await add(reg(), ["button"], { dir: projectDir, log: (l) => lines.push(l) });
    expect({ written: again.written.length, skipped: again.skipped.length }).toEqual({ written: 0, skipped: 3 });

    writeFileSync(join(projectDir, "styles/perfectline/base.css"), "* { box-sizing: content-box; }");
    const conflict = await add(reg(), ["base"], { dir: projectDir, log: (l) => lines.push(l) });
    expect(conflict.conflicts).toHaveLength(1);
    expect(readFileSync(join(projectDir, "styles/perfectline/base.css"), "utf8")).toBe(
      "* { box-sizing: content-box; }"
    );
    expect(lines.at(-1)).toBe("0 written, 1 skipped, 1 conflicts");

    const forced = await add(reg(), ["base"], { dir: projectDir, force: true, log: () => {} });
    expect(forced.written).toHaveLength(1);
    expect(readFileSync(join(projectDir, "styles/perfectline/base.css"), "utf8")).toBe("* { box-sizing: border-box; }");
  });

  test("dry-run prints what would happen and writes nothing", async () => {
    const fresh = join(root, "fresh");
    const lines: string[] = [];
    const result = await add(reg(), ["hero"], { dir: fresh, dryRun: true, log: (l) => lines.push(l) });
    expect(result.written).toHaveLength(4);
    expect(existsSync(fresh)).toBe(false);
    expect(lines.at(-1)).toBe("4 written, 0 skipped, 0 conflicts");
  });

  test("a target outside the project is refused before anything is written", async () => {
    for (const target of ["../escape.css", "/etc/escape.css", "styles/../../escape.css"]) {
      const bad = item("bad", "registry:ui", ["base"], target, "x");
      writeFileSync(join(registryDir, "bad.json"), JSON.stringify(bad));
      const dir = join(root, "guarded");
      await expect(add(reg(), ["bad"], { dir, log: () => {} })).rejects.toThrow("outside the project");
      expect(existsSync(dir)).toBe(false);
    }
    rmSync(join(registryDir, "bad.json"));
  });

  test("an item name that is not kebab-case is refused", async () => {
    await expect(resolve(reg(), ["../tokens"])).rejects.toThrow("invalid item name");
  });
});
