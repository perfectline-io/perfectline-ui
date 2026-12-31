/**
 * Every page and block frame of the site from small phones to desktop, with every disclosure open: the page doesn't
 * scroll sideways, a live example fits its preview box, no text is cut off by a box that can't scroll, and no text
 * runs under a button or link. Layout doesn't depend on the theme, so this runs in light only.
 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { expect, test } from "@playwright/test";

const ROOT = resolve(import.meta.dirname, "../..");
const sitemap = JSON.parse(readFileSync(join(ROOT, "site-dist/sitemap.json"), "utf8")) as { path: string }[];
const WIDTHS = [320, 360, 390, 768, 1440];
const only = process.env.E2E_ONLY?.split(",").filter(Boolean);
// Pictures of an app that run past their frame on purpose, and rows of logos that scroll by.
const BLEEDS = ".hero-window, .hero-code, .marquee";
// The two heroes the layout test caught mid-transition on a resize (P-20): under reduced motion a resize
// from 1280 to 320 must not transition any layout property, so the headline is 40px at once and nothing runs.
const RESIZE_FRAMES = ["/blocks/marketing/hero-stats/frame.html", "/blocks/marketing/hero-dark-band/frame.html"];

/** Runs in the page. Returns one line per problem. */
function layoutProblems(bleeds: string): string[] {
  const found = new Set<string>();
  const root = document.documentElement;
  const name = (el: Element) => {
    const cls = el.getAttribute("class")?.trim();
    return el.tagName.toLowerCase() + (cls ? `.${cls.split(/\s+/).join(".")}` : "");
  };
  if (root.scrollWidth > root.clientWidth + 1) found.add(`page is ${root.scrollWidth}px wide`);
  for (const box of document.querySelectorAll(".site-preview")) {
    // A tooltip's hidden bubble counts towards scrollWidth, so measure what is really laid out.
    const right = box.getBoundingClientRect().right;
    for (const el of box.querySelectorAll("*")) {
      const r = el.getBoundingClientRect();
      if (!r.width || r.right <= right + 1) continue;
      let up = el.parentElement;
      while (up && up !== box && getComputedStyle(up).overflowX === "visible") up = up.parentElement;
      if (up === box) found.add(`${name(el)} is wider than its preview`);
    }
  }

  // The nearest box that scrolls, clips or floats: things in different ones may lie over each other.
  const layer = (el: Element) => {
    let up: Element | null = el;
    while (up) {
      const s = getComputedStyle(up);
      if (s.overflowX !== "visible" || /absolute|fixed|sticky/.test(s.position)) return up;
      up = up.parentElement;
    }
    return null;
  };

  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  const controls = [...document.querySelectorAll("a, button, input, select, .badge")].filter((el) =>
    el.checkVisibility()
  );
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const el = node.parentElement;
    if (!node.textContent?.trim() || !el?.checkVisibility({ visibilityProperty: true, opacityProperty: true }))
      continue;
    if (el.closest(`script, style, option, .sr-only, .site-search-label, [popover], dialog, ${bleeds}`)) continue;
    const range = document.createRange();
    range.selectNodeContents(node);
    const rects = [...range.getClientRects()].filter((r) => r.width > 1);
    if (!rects.length) continue;
    const text = `"${node.textContent.trim().slice(0, 30)}" in ${name(el)}`;

    // The nearest box that clips decides: scrolling and an ellipsis are fine, a plain cut is not.
    let box: Element | null = el;
    while (box && getComputedStyle(box).overflowX === "visible") box = box.parentElement;
    // Clipped to nothing: a label only screen readers get.
    if (box && getComputedStyle(box).clipPath !== "none") continue;
    if (box && box !== document.body && box !== root) {
      const s = getComputedStyle(box);
      const edge = box.getBoundingClientRect();
      const cut = rects.some((r) => r.right > edge.right + 1 || r.left < edge.left - 1);
      if (cut && /hidden|clip/.test(s.overflowX) && s.textOverflow !== "ellipsis")
        found.add(`${text} is cut off by ${name(box)}`);
      if (cut) continue;
    }

    // Text under a control or a badge in the same layer.
    for (const control of controls) {
      if (control.contains(el) || el.contains(control)) continue;
      // Line by line: the box around a link that wraps also covers its neighbours.
      const lines = [...control.getClientRects()];
      const hit = rects.some((r) =>
        lines.some((c) => {
          const across = Math.min(r.right, c.right) - Math.max(r.left, c.left);
          const down = Math.min(r.bottom, c.bottom) - Math.max(r.top, c.top);
          return across > 2 && down > 4;
        })
      );
      if (hit && layer(control) === layer(el)) found.add(`${text} overlaps ${name(control)}`);
    }
  }
  // The labels under a chart: each needs a little air before the next.
  for (const axis of document.querySelectorAll(".column-axis")) {
    const labels = [...axis.children].filter((el) => el.checkVisibility({ visibilityProperty: true }));
    const spans = labels.map((el) => {
      const range = document.createRange();
      range.selectNodeContents(el);
      return range.getBoundingClientRect();
    });
    if (spans.some((r, i) => i > 0 && r.left < (spans[i - 1]?.right ?? 0) + 2))
      found.add(`the labels of ${name(axis)} touch`);
  }
  return [...found].slice(0, 6);
}

for (const { path } of sitemap) {
  if (only && !only.includes(path)) continue;
  test(`layout ${path}`, async ({ page }) => {
    await page.goto(path, { waitUntil: "load" });
    await page.evaluate(() => {
      for (const d of document.querySelectorAll("details")) d.open = true;
      return document.fonts.ready;
    });
    const problems: string[] = [];
    for (const width of WIDTHS) {
      await page.setViewportSize({ width, height: 900 });
      await page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));
      for (const p of await page.evaluate(layoutProblems, BLEEDS)) problems.push(`${width}: ${p}`);
    }
    if (problems.length) {
      const dir = join(ROOT, "test-results/problems");
      mkdirSync(dir, { recursive: true });
      const file = `layout-${path.replace(/[/.]+/g, "_")}.json`;
      writeFileSync(join(dir, file), JSON.stringify({ theme: "light", path, problems }, null, 1));
    }
    expect(problems).toEqual([]);
  });
}

if (!only || only.some((p) => RESIZE_FRAMES.includes(p))) {
  test(`layout reduced motion: a resize transitions nothing on ${RESIZE_FRAMES.join(" and ")}`, async ({ page }) => {
    for (const path of RESIZE_FRAMES) {
      await page.setViewportSize({ width: 1280, height: 900 });
      await page.goto(path, { waitUntil: "load" });
      await page.evaluate(() => {
        const w = window as unknown as { transitionRuns: number };
        w.transitionRuns = 0;
        addEventListener("transitionrun", () => w.transitionRuns++, true);
        return document.fonts.ready;
      });
      await page.setViewportSize({ width: 320, height: 900 });
      // The first reading after the resize, without waiting for a frame: the value must already be there.
      const size = await page.evaluate(() => getComputedStyle(document.querySelector("h1")!).fontSize);
      expect(size, path).toBe("40px");
      await page.waitForTimeout(200);
      expect(await page.evaluate(() => (window as unknown as { transitionRuns: number }).transitionRuns), path).toBe(0);
    }
  });
}
