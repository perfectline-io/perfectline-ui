import { describe, expect, test } from "bun:test";
import { expandIcons, iconSvg } from "../../scripts/icons.ts";

describe("icons", () => {
  test("one placeholder becomes an icon svg", () => {
    const out = expandIcons("<p>{{icon:arrow-right}}</p>");
    expect(out).toBe(`<p>${iconSvg("arrow-right")}</p>`);
    expect(out).toContain('class="icon"');
    expect(out).toContain('viewBox="0 0 24 24"');
  });

  test("two placeholders are both replaced", () => {
    const out = expandIcons("{{icon:arrow-right}} text {{icon:check icon-sm}}");
    expect(out).toContain(iconSvg("arrow-right"));
    expect(out).toContain(iconSvg("check", "icon-sm"));
    expect(out).not.toContain("{{icon:");
  });

  test("extra classes follow icon", () => {
    expect(iconSvg("check", "icon-sm")).toContain('class="icon icon-sm"');
    expect(iconSvg("check")).toContain('class="icon"');
  });

  test("an unknown icon throws, naming the file", () => {
    expect(() => expandIcons("{{icon:arrow-right2}}", "hero.html")).toThrow('Unknown icon "arrow-right2" in hero.html');
    expect(() => expandIcons("{{icon:nope}}")).toThrow('Unknown icon "nope" in (no file)');
    expect(() => expandIcons("{{icon:Bad_Name}}")).toThrow("Unknown icon");
  });

  test("text without placeholders is unchanged", () => {
    const text = "<div class=\"card\">Hello &amp; goodbye, no icons here.</div>";
    expect(expandIcons(text)).toBe(text);
  });

  test("the output has no width or height attributes", () => {
    const svg = iconSvg("arrow-right");
    expect(svg).not.toMatch(/\swidth=/);
    expect(svg).not.toMatch(/\sheight=/);
  });
});