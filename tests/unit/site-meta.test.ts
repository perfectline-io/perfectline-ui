import { describe, expect, test } from "bun:test";
import { headTags } from "../../scripts/site/meta.ts";

const head = (path: string) => headTags({ title: "Button", description: "A button.", path });
const twinLink = (href: string) => `<link rel="alternate" type="text/markdown" href="${href}">`;

describe("the head of a docs page", () => {
  test("links to the page's Markdown twin, next to its index.html", () => {
    expect(head("/components/button/")).toContain(twinLink("/components/button/index.md"));
    expect(head("/")).toContain(twinLink("/index.md"));
  });

  test("the 404 page has no twin, so no link to one", () => {
    expect(head("/404.html")).not.toContain("text/markdown");
  });
});
