/**
 * Quick visual check while writing a component: renders the ```html preview blocks of
 * site/docs/components/NAME.md (or site/docs/GROUP/NAME.md for "motion/marquee") in light and dark side by side
 * and screenshots them.
 *
 *   bun scripts/preview.ts button input            -> .cache/preview/button.png, input.png (1280 wide)
 *   bun scripts/preview.ts button --width 390      -> button-390.png: one column, light above dark, phone width
 *   (any width but the default gets its own file name; motion is off, so reveals show their end state)
 *   bun scripts/preview.ts button --theme dim --accent ember
 *
 * Build first (`bun run build`): the page links dist/perfectline-ui.css. Run it through `trun` when
 * several sessions are busy; one screenshot takes about a second.
 */
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { parseArgs } from "node:util";
import { expandIcons } from "./icons.ts";

const ROOT = resolve(import.meta.dir, "..");
const OUT = join(ROOT, ".cache/preview");

export interface DocPage {
  title: string;
  description: string;
  previews: string[];
}

/** Front matter (title, description) and every fenced block whose info string is `html preview`. */
export function parseDoc(md: string): DocPage {
  const fm = /^---\n([\s\S]*?)\n---\n/.exec(md);
  const field = (k: string) => fm?.[1]?.match(new RegExp(`^${k}:\\s*(.*)$`, "m"))?.[1]?.trim() ?? "";
  const previews = [...md.matchAll(/^```html preview[^\n]*\n([\s\S]*?)^```$/gm)].map((m) => m[1] ?? "");
  return { title: field("title"), description: field("description"), previews };
}

/** The same examples appear once per pane: give the copies their own ids and radio/details group names,
 *  so a checked radio or an open accordion item in one pane doesn't uncheck the other. */
export function uniqueIds(html: string, suffix: string): string {
  const one = (v: string) => `${v}${suffix}`;
  return html
    .replace(/\b(id|name|for|popovertarget|commandfor|anchor)="([^"]+)"/g, (_, a, v) => `${a}="${one(v)}"`)
    .replace(/\b(aria-controls|aria-labelledby|aria-describedby)="([^"]+)"/g, (_, a, v: string) => {
      return `${a}="${v.split(/\s+/).map(one).join(" ")}"`;
    })
    .replace(/href="#([^"]+)"/g, (_, v) => `href="#${one(v)}"`);
}

function page(doc: DocPage, file: string, themes: string[], accent: string, columns: number, block = false): string {
  const css = join(ROOT, "dist/perfectline-ui.css");
  const blockCss = block ? `<link rel="stylesheet" href="file://${join(ROOT, "dist/blocks.css")}">` : "";
  const wrap = block ? "pv-block" : "pv-ex";
  const blocks = doc.previews.map((p) => `<div class="${wrap}">${expandIcons(p, file)}</div>`).join("\n");
  const panes = themes
    .map((t, i) => {
      const html = i === 0 ? blocks : uniqueIds(blocks, `-${t}`);
      return `<section class="pv-pane" data-theme="${t}"><p class="eyebrow-mono">${t}</p>${html}</section>`;
    })
    .join("\n");
  return `<!doctype html><html lang="en" data-accent="${accent}"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1"><title>${doc.title}</title>
<link rel="stylesheet" href="file://${css}">${blockCss}
<style>
body { margin: 0; }
.pv-grid { display: grid; grid-template-columns: repeat(${columns}, minmax(0, 1fr)); }
.pv-pane { padding: 1.5rem; display: flex; flex-direction: column; gap: 1.5rem; min-height: 100vh; }
.pv-ex { padding-block-end: 1.5rem; border-block-end: 1px dashed var(--color-border); }
${block ? ".pv-pane { padding: 0; gap: 0; min-height: 0; } .pv-pane > .eyebrow-mono { margin: 0; padding: 0.5rem 1rem; border-block: 1px dashed var(--color-border); }" : ""}
</style></head><body><div class="pv-grid">${panes}</div></body></html>`;
}

async function main() {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: {
      width: { type: "string" },
      theme: { type: "string" },
      accent: { type: "string", default: "iris" },
    },
  });
  if (positionals.length === 0) {
    console.error(
      "usage: bun scripts/preview.ts NAME... [--width 390] [--theme dim] [--accent ember]\n" +
        "  NAME: a component (button), a docs page (motion/marquee), a block (blocks/marketing/hero-split-code)\n" +
        "  or a block group (blocks/marketing: every block in it)"
    );
    process.exit(1);
  }
  const themes = values.theme ? [values.theme] : ["light", "dark"];
  // A block group expands to its blocks.
  const names = positionals.flatMap((n) => {
    if (!n.startsWith("blocks/") || existsSync(join(ROOT, n, "block.html"))) return [n];
    return readdirSync(join(ROOT, n))
      .filter((id) => existsSync(join(ROOT, n, id, "block.html")))
      .sort()
      .map((id) => `${n}/${id}`);
  });
  mkdirSync(OUT, { recursive: true });
  const { chromium } = await import("@playwright/test");
  const browser = await chromium.launch();
  try {
    for (const name of names) {
      // Blocks are whole page sections: full width, the themes stacked, 1440 wide unless --width says otherwise.
      const block = name.startsWith("blocks/");
      const defaultWidth = block ? 1440 : 1280;
      const width = Number(values.width ?? defaultWidth);
      const columns = block || width < 700 ? 1 : themes.length;
      // Reduced motion: entrances and reveals show their end state at once, so nothing is shot mid-fade.
      const ctx = await browser.newContext({
        viewport: { width, height: 800 },
        deviceScaleFactor: 1,
        reducedMotion: "reduce",
      });
      const tab = await ctx.newPage();
      const file = block
        ? join(ROOT, name, "block.html")
        : join(ROOT, "site/docs", name.includes("/") ? `${name}.md` : `components/${name}.md`);
      if (!existsSync(file)) throw new Error(`No page ${file}`);
      const doc = block
        ? { title: name, description: "", previews: [readFileSync(file, "utf8")] }
        : parseDoc(readFileSync(file, "utf8"));
      const suffix = width === defaultWidth ? "" : `-${width}`;
      const base = name.replaceAll("/", "-");
      const html = join(OUT, `${base}${suffix}.html`);
      writeFileSync(html, page(doc, file, themes, values.accent ?? "iris", columns, block));
      await tab.goto(`file://${html}`);
      await tab.evaluate(() => document.fonts.ready);
      const png = join(OUT, `${base}${suffix}.png`);
      await tab.screenshot({ path: png, fullPage: true });
      console.log(`${png}  (${doc.previews.length} examples)`);
      await ctx.close();
    }
  } finally {
    await browser.close();
  }
}

if (import.meta.main) await main();
