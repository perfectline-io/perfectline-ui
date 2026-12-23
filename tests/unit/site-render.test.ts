import { describe, expect, test } from "bun:test";
import { codeBlock, codeHtml, frontMatter, renderDoc } from "../../scripts/site/render.ts";
import { uniqueIds } from "../../scripts/unique-ids.ts";

/** What a reader copies out of highlighted code. */
const textOf = (html: string) =>
  html
    .replace(/<[^>]+>/g, "")
    .replaceAll("&lt;", "<")
    .replaceAll("&gt;", ">")
    .replaceAll("&quot;", '"')
    .replaceAll("&amp;", "&");

describe("front matter", () => {
  test("is read and taken off the body", () => {
    const { fm, body } = frontMatter("---\ntitle: Button\ndescription: A button.\norder: 3\n---\n# Hi\n");
    expect(fm).toEqual({ title: "Button", description: "A button.", module: "", order: 3 });
    expect(body).toBe("# Hi\n");
  });

  test("a page without any keeps its whole body and sorts last", () => {
    const { fm, body } = frontMatter("# Hi\n");
    expect(fm.order).toBe(99);
    expect(body).toBe("# Hi\n");
  });
});

describe("code on a docs page", () => {
  test("highlighting changes no character of the code", () => {
    const src = `<!-- a & b -->\n<input class="input" type='text' disabled>\n<p>1 < 2</p>`;
    expect(textOf(codeHtml(src))).toBe(src);
    expect(codeHtml(src)).toContain('<span class="tok-tag">input</span>');
  });

  test("an icon's drawing is folded, but still there to copy", () => {
    const src = `<b><svg class="icon" viewBox="0 0 24 24"><path d="M1 1"/></svg></b>`;
    expect(codeHtml(src)).toContain('class="site-fold"');
    expect(textOf(codeHtml(src))).toBe(src);
  });

  test("a prompt marks each line, and a title becomes the caption", () => {
    const html = codeBlock("bun add x\nbun run y\n", { lang: "sh", title: "Install", prompt: true });
    expect(html.match(/line-prompt/g)).toHaveLength(2);
    expect(html).toContain('<span class="code-title">Install</span>');
  });
});

describe("ids in an example", () => {
  test("a copy's ids and everything that points at them change together", () => {
    const src = '<label for="a">A</label><input id="a" aria-describedby="b c"><a href="#a">up</a>';
    expect(uniqueIds(src, "-1")).toBe(
      '<label for="a-1">A</label><input id="a-1" aria-describedby="b-1 c-1"><a href="#a-1">up</a>'
    );
  });
});

describe("a docs page's body", () => {
  test("headings get ids of their own, and h2 and h3 feed the table of contents", () => {
    const { html, headings } = renderDoc("# Top\n\n## Use\n\n### Use\n\n#### Deep\n", "x.md", "components", "x");
    expect(headings).toEqual([
      { depth: 2, id: "use", text: "Use" },
      { depth: 3, id: "use-x", text: "Use" },
    ]);
    expect(html).toContain('<h4 id="deep">Deep</h4>');
  });

  test("a table's region is named after the heading above it", () => {
    const { html } = renderDoc("## Classes\n\n| A | B |\n| - | - |\n| 1 | 2 |\n", "x.md", "components", "x");
    expect(html).toContain('aria-label="Classes"');
    expect(html).toContain("<td>2</td>");
  });

  test("a preview fence shows the live example and its code; motion adds Replay", () => {
    const md = 'Try it.\n\n```html preview\n<button class="btn">Go</button>\n```\n\n```sh\nls\n```\n';
    const still = renderDoc(md, "x.md", "components", "x");
    expect(still.examples).toBe(1);
    expect(still.html).toContain('<div class="site-preview"><button class="btn">Go</button></div>');
    expect(still.html).not.toContain("site-replay");
    expect(renderDoc(md, "x.md", "motion", "x").html).toContain("site-replay");
  });
});
