import { afterAll, beforeAll, describe, expect, test } from "bun:test";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { buildIndex, type Index, sha256 } from "../../scripts/copy-index.ts";

// Made-up examples, so the index is tested on machines that don't have the licensed ones (CI).
describe("buildIndex", () => {
  let dir: string;
  let index: Index;

  function put(path: string, text: string): void {
    const file = join(dir, path);
    mkdirSync(join(file, ".."), { recursive: true });
    writeFileSync(file, text);
  }

  beforeAll(() => {
    dir = mkdtempSync(join(tmpdir(), "copy-index-"));
    put("a/card.tsx", `<div className="delta alpha charlie bravo" />`);
    put("a/same.html", `<div class="alpha  bravo charlie delta alpha"></div>`);
    put("a/short.html", `<div class="only three classes"></div>`);
    put("a/notes.txt", `<div class="not a markup file"></div>`);
    put("a/logo.SVG", "<svg></svg>");
    put("node_modules/pkg/index.js", `x = '<b class="from an installed package"></b>'`);
    put(".next/page.js", `x = '<b class="from a build folder"></b>'`);
    index = buildIndex(dir);
  });

  afterAll(() => rmSync(dir, { recursive: true, force: true }));

  test("keeps one hash for a class list, whatever its order, spacing and repeats", () => {
    expect(index.classLists).toEqual([sha256("alpha bravo charlie delta")]);
  });

  test("keeps a hash of each image", () => {
    expect(index.images).toEqual([sha256("<svg></svg>")]);
  });

  test("never holds the examples' own text", () => {
    expect(JSON.stringify(index)).not.toContain("alpha");
  });
});
