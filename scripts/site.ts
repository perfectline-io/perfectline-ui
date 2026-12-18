/**
 * The docs and gallery site, written to site-dist/ (served by the Compose project at
 * https://ethan-perfectline-ui-docs.dev.perfectline.io). Run `bun run site` (it builds dist/ first).
 *
 * Version 0, a gallery: one page each for components, motion and charts, built from the ```html preview
 * blocks of site/docs/<kind>/*.md, and one page per block group from dist/blocks. Every example is live, with
 * its markup in a disclosure, and the theme, accent and corners can be switched. Per-item pages, search and
 * the copy-install line come next.
 */
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { BOOT_SNIPPET } from "../src/js/theme.ts";
import { expandIcons } from "./icons.ts";
import { type DocPage, parseDoc, uniqueIds } from "./preview.ts";

const ROOT = resolve(import.meta.dir, "..");
const OUT = join(ROOT, "site-dist");
const DIST = join(ROOT, "dist");
const GROUPS = ["marketing", "app", "docs", "courses", "shop"];
const JS = ["theme", "tabs", "copy", "dialog", "popover-anchor", "toast", "command", "spotlight"];

const esc = (s: string) => s.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
const slug = (s: string) => s.replaceAll("/", "-");

function codeBlock(html: string): string {
  return `<details class="gl-code"><summary>Markup</summary><figure class="code-block" data-theme="dark"><button class="code-copy" type="button" data-copy aria-label="Copy code">{{icon:copy}}{{icon:check}}</button><pre><code>${esc(html.trim())}</code></pre></figure></details>`;
}

function layout(title: string, current: string, body: string, nav: string): string {
  const links = [
    ["index.html", "Overview"],
    ["components.html", "Components"],
    ["motion.html", "Motion"],
    ["charts.html", "Charts"],
    ...GROUPS.map((g) => [`blocks-${g}.html`, `Blocks: ${g}`]),
  ]
    .map(
      ([href, label]) =>
        `<a class="sidebar-link" href="${href}"${href === current ? ' aria-current="page"' : ""}>${label}</a>`
    )
    .join("");
  const switches = (attr: string, values: string[]) =>
    `<div class="join">${values.map((v) => `<button class="btn btn-sm" data-set-${attr}="${v}">${v}</button>`).join("")}</div>`;
  return expandIcons(`<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title} · PerfectLine UI</title>
<script>${BOOT_SNIPPET}</script>
<link rel="stylesheet" href="dist/perfectline-ui.css">
<link rel="stylesheet" href="dist/blocks.css">
<style>
.gl { display: grid; grid-template-columns: 1fr; min-height: 100vh; }
.gl-side { display: none; padding: 1.25rem; border-inline-end: 1px solid var(--color-border); position: sticky; top: 0; height: 100vh; overflow-y: auto; }
.gl-main { min-width: 0; }
.gl-top { display: flex; flex-wrap: wrap; gap: 0.75rem 1.5rem; align-items: center; justify-content: space-between; padding: 0.75rem var(--gutter); border-block-end: 1px solid var(--color-border); }
.gl-item { padding-block: 3rem; border-block-end: 1px solid var(--color-border); scroll-margin-top: 1rem; }
.gl-ex { margin-block-start: 1.25rem; padding: 2rem; border: 1px solid var(--color-border); border-radius: var(--radius-box); background: var(--color-base-100); overflow-x: auto; }
.gl-block { margin-block-start: 1.25rem; border-block: 1px solid var(--color-border); }
.gl-code { margin-block-start: 0.75rem; } .gl-code > summary { cursor: pointer; color: var(--color-muted); font-size: var(--text-ui); }
.gl-code .code-block { margin-block-start: 0.5rem; max-height: 28rem; overflow: auto; }
.gl-motion { position: relative; } .gl-replay { position: absolute; inset-block-start: 0.75rem; inset-inline-end: 0.75rem; z-index: 1; }
/* While replaying, scroll-driven motion runs on a clock instead, so it plays without scrolling. */
.gl-replaying :is(.reveal, .reveal-stagger > *) { animation-timeline: auto; animation-range: normal; animation-duration: 900ms; animation-timing-function: var(--ease-out); }
.gl-replaying .ticker { animation-timeline: auto; animation-range: normal; }
@media (min-width: 64rem) { .gl { grid-template-columns: 15rem 1fr; } .gl-side { display: block; } }
</style>
</head>
<body>
<div class="gl">
<nav class="gl-side sidebar" aria-label="Site"><p class="eyebrow-mono">PerfectLine UI</p>${links}<hr class="divider">${nav}</nav>
<div class="gl-main">
<header class="gl-top"><a class="heading link" href="index.html">PerfectLine UI</a><div class="cluster">${switches("theme", ["light", "dark", "dim", "system"])}${switches("accent", ["iris", "ember", "jade", "mono"])}${switches("corners", ["sharp", "balanced", "soft"])}</div></header>
<main>${body}</main>
</div>
</div>
<section class="toaster" aria-live="polite" aria-label="Notifications"></section>
<script>
document.addEventListener("click", (e) => {
  const b = e.target.closest(".gl-replay");
  if (!b) return;
  const stage = b.parentElement.querySelector(".gl-stage");
  stage.classList.add("gl-replaying");
  stage.innerHTML = stage.innerHTML; // re-parsed nodes start their animations again
});
</script>
${JS.map((j) => `<script type="module" src="dist/js/${j}.js"></script>`).join("\n")}
</body>
</html>
`);
}

/** One gallery page for site/docs/<kind>: every page's examples, live, in a frame, with the markup below. */
function docsPage(kind: string, title: string): string {
  const dir = join(ROOT, "site/docs", kind);
  const names = readdirSync(dir)
    .filter((f) => f.endsWith(".md"))
    .map((f) => f.slice(0, -3))
    .sort();
  const docs: [string, DocPage, string][] = names.map((n) => [
    n,
    parseDoc(readFileSync(join(dir, `${n}.md`), "utf8")),
    join(dir, `${n}.md`),
  ]);
  const body = docs
    .map(([n, d, file]) => {
      const examples = d.previews
        .map((p, i) => {
          const html = uniqueIds(expandIcons(p, file), `-${slug(n)}-${i}`);
          // Motion examples get a Replay button: entrances play once on load, so the page needs a way to see them again.
          if (kind === "motion") {
            const replay = `<button class="btn btn-sm gl-replay" type="button">{{icon:rotate-ccw}}Replay</button>`;
            return `<div class="gl-ex gl-motion">${replay}<div class="gl-stage">${html}</div></div>${codeBlock(p)}`;
          }
          return `<div class="gl-ex">${html}</div>${codeBlock(p)}`;
        })
        .join("");
      return `<section class="gl-item contain-wide" id="${n}"><h2 class="title">${d.title}</h2><p class="lead muted">${d.description}</p>${examples}</section>`;
    })
    .join("\n");
  const nav = docs.map(([n, d]) => `<a class="sidebar-link" href="#${n}">${d.title}</a>`).join("");
  return layout(
    title,
    `${kind}.html`,
    `<div class="contain-wide gl-item"><h1 class="display">${title}</h1></div>${body}`,
    nav
  );
}

/** One page per block group: each block full width, as it would sit on a page. */
function blocksPage(group: string): string {
  const dir = join(DIST, "blocks", group);
  const ids = existsSync(dir)
    ? readdirSync(dir)
        .filter((id) => existsSync(join(dir, id, "block.html")))
        .sort()
    : [];
  const items = ids.map((id) => {
    const meta = JSON.parse(readFileSync(join(dir, id, "meta.json"), "utf8")) as { title: string; description: string };
    const raw = readFileSync(join(ROOT, "blocks", group, id, "block.html"), "utf8");
    const html = uniqueIds(readFileSync(join(dir, id, "block.html"), "utf8"), `-${id}`);
    return { id, meta, html, raw };
  });
  const body = items.length
    ? items
        .map(
          (b) =>
            `<section class="gl-item" id="${b.id}"><div class="contain-wide"><p class="eyebrow-mono">${b.id}</p><h2 class="heading">${b.meta.title}</h2><p class="muted">${b.meta.description}</p></div><div class="gl-block">${b.html}</div><div class="contain-wide">${codeBlock(b.raw)}</div></section>`
        )
        .join("\n")
    : `<div class="contain-wide gl-item"><p class="muted">No ${group} blocks yet. They are being written now; this page fills in as they land.</p></div>`;
  const nav = items.map((b) => `<a class="sidebar-link" href="#${b.id}">${b.meta.title}</a>`).join("");
  return layout(
    `Blocks: ${group}`,
    `blocks-${group}.html`,
    `<div class="contain-wide gl-item"><h1 class="display">Blocks: ${group}</h1><p class="lead muted">${items.length} blocks</p></div>${body}`,
    nav
  );
}

function indexPage(): string {
  const count = (k: string) => readdirSync(join(ROOT, "site/docs", k)).filter((f) => f.endsWith(".md")).length;
  const blocks = (g: string) => (existsSync(join(DIST, "blocks", g)) ? readdirSync(join(DIST, "blocks", g)).length : 0);
  const tile = (href: string, title: string, n: number, what: string) =>
    `<a class="card card-link" href="${href}"><div class="card-body"><h2 class="heading">${title}</h2><p class="muted">${n} ${what}</p></div></a>`;
  const body = `<div class="contain-wide gl-item stack">
<p class="eyebrow">Gallery · work in progress</p>
<h1 class="display">PerfectLine UI</h1>
<p class="lead muted">A pure-CSS design system: Graphite themes in light, dark and dim, sharp corners, components, motion, charts and page blocks. Switch the theme, accent and corners at the top; every example on these pages is live.</p>
<div class="auto-grid">
${tile("components.html", "Components", count("components"), "components")}
${tile("motion.html", "Motion", count("motion"), "modules")}
${tile("charts.html", "Charts", count("charts"), "chart parts")}
${GROUPS.map((g) => tile(`blocks-${g}.html`, `Blocks: ${g}`, blocks(g), "blocks")).join("\n")}
</div></div>`;
  return layout("Gallery", "index.html", body, "");
}

export function buildSite(): void {
  // Empty the folder but keep it: the web container bind-mounts it, and a new folder would not be seen.
  mkdirSync(OUT, { recursive: true });
  for (const f of readdirSync(OUT)) rmSync(join(OUT, f), { recursive: true, force: true });
  cpSync(DIST, join(OUT, "dist"), { recursive: true });
  if (existsSync(join(DIST, "registry"))) cpSync(join(DIST, "registry"), join(OUT, "r"), { recursive: true });
  writeFileSync(join(OUT, "index.html"), indexPage());
  writeFileSync(join(OUT, "components.html"), docsPage("components", "Components"));
  writeFileSync(join(OUT, "motion.html"), docsPage("motion", "Motion"));
  writeFileSync(join(OUT, "charts.html"), docsPage("charts", "Charts"));
  for (const g of GROUPS) writeFileSync(join(OUT, `blocks-${g}.html`), blocksPage(g));
}

if (import.meta.main) {
  buildSite();
  console.log(`site written to ${OUT}`);
}
