/**
 * Every page and block frame of the site at 390, 768 and 1440 in light and dark: nothing wider than the window,
 * no serious or critical axe findings, and a screenshot in shots/<theme>/<width>/ for review. One test per page
 * and theme; it lists every problem it finds before failing, and also writes them to test-results/problems/.
 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import AxeBuilder from "@axe-core/playwright";
import { expect, type Page, test } from "@playwright/test";

const ROOT = resolve(import.meta.dirname, "../..");
const sitemap = JSON.parse(readFileSync(join(ROOT, "site-dist/sitemap.json"), "utf8")) as {
  path: string;
  kind: "page" | "frame";
  title: string;
}[];
const WIDTHS = [390, 768, 1440];
const THEMES = ["light", "dark"] as const;
// A quick run: E2E_ONLY="/,/components/button/" tests only those paths (exact, comma-separated).
const only = process.env.E2E_ONLY?.split(",").filter(Boolean);

const slug = (p: string) => p.replace(/^\/|\/$/g, "").replace(/[/.]+/g, "_") || "index";

async function overflow(page: Page): Promise<string | null> {
  return page.evaluate(() => {
    const root = document.documentElement;
    if (root.scrollWidth <= root.clientWidth + 1) return null;
    const limit = root.clientWidth + 1;
    const wide: string[] = [];
    for (const el of document.querySelectorAll("body *")) {
      const r = el.getBoundingClientRect();
      if (r.right > limit && r.width > 0) {
        const parentWide = el.parentElement && el.parentElement.getBoundingClientRect().right > limit;
        if (parentWide && wide.length) continue;
        const cls =
          typeof el.className === "string" && el.className ? `.${el.className.trim().split(/\s+/).join(".")}` : "";
        wide.push(`${el.tagName.toLowerCase()}${cls} (right ${Math.round(r.right)})`);
        if (wide.length >= 4) break;
      }
    }
    return `page is ${root.scrollWidth}px wide in a ${root.clientWidth}px window: ${wide.join(", ")}`;
  });
}

for (const theme of THEMES) {
  test.describe(theme, () => {
    for (const entry of sitemap) {
      if (only && !only.includes(entry.path)) continue;
      test(`${entry.kind} ${entry.path}`, async ({ page }) => {
        await page.addInitScript((t) => localStorage.setItem("pl-theme", t), theme);
        await page.emulateMedia({ colorScheme: theme, reducedMotion: "reduce" });
        const problems: string[] = [];
        for (const width of WIDTHS) {
          await page.setViewportSize({ width, height: 900 });
          const res = await page.goto(entry.path, { waitUntil: "load" });
          if (!res?.ok()) {
            problems.push(`${width}: HTTP ${res?.status()}`);
            continue;
          }
          await page.evaluate(() => document.fonts.ready);
          if (entry.path.startsWith("/blocks/") && entry.kind === "page") await page.waitForTimeout(400);
          const wide = await overflow(page);
          if (wide) problems.push(`${width}: ${wide}`);
          const axe = await new AxeBuilder({ page })
            .options({ iframes: false })
            .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
            .analyze();
          for (const v of axe.violations) {
            if (v.impact !== "serious" && v.impact !== "critical") continue;
            const where = v.nodes
              .slice(0, 3)
              .map((n) => n.target.join(" "))
              .join(" | ");
            problems.push(`${width}: axe ${v.id} (${v.impact}, ${v.nodes.length}×): ${where}`);
          }
          const dir = join(ROOT, "shots", theme, String(width));
          mkdirSync(dir, { recursive: true });
          await page.screenshot({
            path: join(dir, `${slug(entry.path)}.jpg`),
            fullPage: true,
            type: "jpeg",
            quality: 70,
          });
        }
        if (problems.length) {
          const dir = join(ROOT, "test-results/problems");
          mkdirSync(dir, { recursive: true });
          writeFileSync(
            join(dir, `${theme}-${slug(entry.path)}.json`),
            JSON.stringify({ theme, ...entry, problems }, null, 1)
          );
        }
        expect(problems).toEqual([]);
      });
    }
  });
}
