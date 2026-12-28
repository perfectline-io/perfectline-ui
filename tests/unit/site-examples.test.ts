import { describe, expect, test } from "bun:test";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { composePage, type ExampleSet, pageSource, readExamples, routeOf } from "../../scripts/site/examples.ts";

const ROOT = join(import.meta.dir, "../..");
const sets = readExamples(join(ROOT, "site/examples"));

/** Block ids → their markup files, from blocks/<group>/<id>/. */
const files = new Map(
  readdirSync(join(ROOT, "blocks"), { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .flatMap((g) => readdirSync(join(ROOT, "blocks", g.name)).map((id) => [id, join(ROOT, "blocks", g.name, id)]))
);
const block = (id: string) => {
  const dir = files.get(id);
  if (!dir) throw new Error(`no block called ${id}`);
  return readFileSync(join(dir, "block.html"), "utf8");
};

const page = { id: "list", title: "List", description: "", blocks: [], path: "/examples/shop/list/" };
const shop: ExampleSet = {
  id: "shop",
  title: "Shop",
  description: "",
  path: "/examples/shop/",
  pages: [],
  routes: { "/": "home", "/items": "list", "/items/sale": "sale", "/items/*": "item", "/terms": null },
  css: "",
  parts: { nav: '<nav><a href="/">Home</a><a href="/items">Items</a></nav>\n' },
};

describe("routes", () => {
  test("the first pattern that fits wins, and * is one segment", () => {
    expect(routeOf(shop, "/")).toBe("home");
    expect(routeOf(shop, "/items/sale")).toBe("sale");
    expect(routeOf(shop, "/items/mug")).toBe("item");
    expect(routeOf(shop, "/terms")).toBeNull();
  });

  test("a path no pattern covers is an error that names it", () => {
    expect(() => routeOf(shop, "/items/mug/reviews")).toThrow('examples/shop: no route for "/items/mug/reviews"');
  });
});

describe("composePage", () => {
  const compose = (source: string) => composePage(shop, { ...page, source }, (id) => `<b>${id}</b>\n`);

  test("fills in parts and blocks, and marks the link to the page itself", () => {
    expect(compose("{{part:nav}}{{block:card}}")).toBe(
      '<nav><a href="/examples/shop/home/frame.html">Home</a><a href="/examples/shop/list/frame.html" aria-current="page">Items</a></nav><b>card</b>'
    );
  });

  test("keeps the hash, drops the query, and leaves other links alone", () => {
    expect(compose('<a href="/items/mug?size=l#care">Mug</a>')).toBe(
      '<a href="/examples/shop/item/frame.html#care">Mug</a>'
    );
    expect(compose('<a href="/terms">Terms</a><a href="#top">Top</a>')).toBe(
      '<a href="#">Terms</a><a href="#top">Top</a>'
    );
    expect(compose('<form action="/items"></form>')).toBe('<form action="/examples/shop/list/frame.html"></form>');
  });

  test("a part that isn't there is an error", () => {
    expect(() => compose("{{part:footer}}")).toThrow("no parts/footer.html");
  });
});

test("pageSource writes parts out and names each block that goes in unchanged", () => {
  const source = pageSource(shop, { ...page, source: "{{part:nav}}\n{{block:card}}" });
  expect(source).toContain('<a href="/items">Items</a></nav>\n<!-- card, as it ships');
});

test("a folder that isn't there holds no examples", () => {
  expect(readExamples(join(ROOT, "site/no-such-folder"))).toEqual([]);
});

for (const set of sets) {
  describe(`site/examples/${set.id}`, () => {
    const ids = set.pages.map((p) => p.id);

    test("every route leads to a page of the set", () => {
      for (const to of Object.values(set.routes)) if (to !== null) expect(ids).toContain(to);
    });

    for (const p of set.pages) {
      test(`${p.id}: its blocks exist, its links resolve and its ids are unique`, () => {
        for (const id of p.blocks) expect(existsSync(files.get(id) ?? "")).toBe(true);
        const html = composePage(set, p, block);
        expect(html).not.toMatch(/\{\{(block|part):/);
        expect(html.match(/<h1\b/g)).toHaveLength(1);
        expect(html.match(/<main\b/g)).toHaveLength(1);
        const seen = [...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
        expect(new Set(seen).size).toBe(seen.length);
      });
    }
  });
}
