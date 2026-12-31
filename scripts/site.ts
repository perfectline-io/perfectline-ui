/**
 * The docs and gallery site, written to site-dist/ and deployed by CI to https://ui.perfectline.io (a Cloudflare
 * Worker, wrangler.jsonc at the repo root). Run `bun run site` (it builds dist/ first).
 *
 * Sources: site/docs/guides/*.md (Getting started, Theming, …), site/docs/{components,motion,charts}/*.md (front
 * matter title/description/module, ```html preview``` fences render as a live example with its code), and the
 * blocks in dist/blocks/<group>/<id>/ with their meta.json, and the example pages in site/examples/<set>/ (see
 * scripts/site/examples.ts). Every page is <path>/index.html with root-relative links; each block and example also
 * gets a standalone frame page (frame.html) that its page shows in an iframe.
 * Also written: search.json (the command palette's list), sitemap.json (every page and frame, for the e2e), the
 * registry under /r/ and dist/ under /dist/, and for agents and search engines: llms.txt, llms-full.txt,
 * robots.txt, sitemap.xml, 404.html, og.png (scripts/site/og.ts) and skills/perfectline-ui.zip.
 */
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { BOOT_SNIPPET } from "../src/js/theme.ts";
import { firstSentences } from "./agent-guide.ts";
import { expandIcons } from "./icons.ts";
import { buildLlmsTxt, writeAgentFiles } from "./site/agents.ts";
import { BRAND_SVG, GITHUB_SVG } from "./site/brand.ts";
import { composePage, type ExamplePage, type ExampleSet, pageSource, readExamples } from "./site/examples.ts";
import { GITHUB_URL, headTags, SITE_DESCRIPTION } from "./site/meta.ts";
import { writeOgImage } from "./site/og.ts";
import { codeBlock, esc, frontMatter, type Heading, renderDoc } from "./site/render.ts";
import { homeShowcase } from "./site/showcase.ts";

const ROOT = resolve(import.meta.dir, "..");
const OUT = join(ROOT, "site-dist");
const DIST = join(ROOT, "dist");
const DOCS = join(ROOT, "site/docs");
const ASSETS = join(ROOT, "site/assets");
const BLOCK_GROUPS: [string, string, string][] = [
  [
    "marketing",
    "Marketing",
    "Landing pages: heroes, features, pricing, social proof, calls to action, headers and footers.",
  ],
  [
    "app",
    "Application",
    "Signed-in screens: shells, page headings, dashboards, lists, tables, forms, settings and states.",
  ],
  ["docs", "Docs", "Documentation sites: the page shell, API reference, code groups, callouts, changelog and search."],
  [
    "courses",
    "Courses",
    "Learning products: catalogues, course pages, syllabus, lessons, exercises, quizzes and progress.",
  ],
  ["shop", "Shop", "Commerce: product lists and pages, cart, checkout, orders, reviews and promotions."],
];
const DOC_KINDS: [string, string, string][] = [
  [
    "components",
    "Components",
    "Buttons, fields, overlays, navigation, data display and feedback. Each one is a class plus modifiers.",
  ],
  [
    "motion",
    "Motion",
    "Entrances, scroll reveals, marquees, counters and borders. All of it switches off for reduced motion.",
  ],
  [
    "charts",
    "Charts",
    "Bars, columns, donuts and sparklines in CSS and inline SVG, with legends and a card to hold them.",
  ],
];
const JS = [
  "theme",
  "tabs",
  "copy",
  "dialog",
  "popover-anchor",
  "toast",
  "command",
  "spotlight",
  "waves",
  "sort",
  "filter",
];
const DOC_LABELS: Record<string, string> = Object.fromEntries(DOC_KINDS.map(([kind, label]) => [kind, label]));
const BLOCK_LABELS: Record<string, string> = Object.fromEntries(BLOCK_GROUPS.map(([g, label]) => [g, label]));

interface Entry {
  path: string; // "/components/button/"
  title: string;
  section: string; // nav section label
  description: string;
}

interface DocItem extends Entry {
  kind: string;
  name: string;
  file: string;
  module: string;
  order: number;
}

interface BlockItem extends Entry {
  group: string;
  id: string;
  family: string;
  uses: string[];
  tags: string[];
}

const pages: { path: string; kind: "page" | "frame"; title: string }[] = [];

function write(path: string, html: string, title: string, kind: "page" | "frame" = "page") {
  const file = path.endsWith(".html") ? join(OUT, path) : join(OUT, path, "index.html");
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, html);
  pages.push({ path, kind, title });
}

// ---------------------------------------------------------------- sources

function readDocs(kind: string, section: string): DocItem[] {
  const dir = join(DOCS, kind);
  if (!existsSync(dir)) return [];
  return readdirSync(dir)
    .filter((f) => f.endsWith(".md"))
    .map((f) => {
      const name = f.slice(0, -3);
      const file = join(dir, f);
      const { fm } = frontMatter(readFileSync(file, "utf8"));
      return {
        kind,
        name,
        file,
        path: `/${kind}/${name}/`,
        title: fm.title || name,
        section,
        description: fm.description,
        module: fm.module,
        order: fm.order,
      };
    })
    .sort((a, b) => a.order - b.order || a.title.localeCompare(b.title));
}

function readBlocks(group: string, section: string): BlockItem[] {
  const dir = join(DIST, "blocks", group);
  if (!existsSync(dir)) return [];
  return readdirSync(dir)
    .filter((id) => existsSync(join(dir, id, "block.html")))
    .sort()
    .map((id) => {
      const meta = JSON.parse(readFileSync(join(dir, id, "meta.json"), "utf8")) as {
        title?: string;
        description?: string;
        family?: string;
        uses?: string[];
        tags?: string[];
      };
      return {
        group,
        id,
        path: `/blocks/${group}/${id}/`,
        title: meta.title ?? id,
        section,
        description: meta.description ?? "",
        family: meta.family ?? id.split("-")[0] ?? group,
        uses: meta.uses ?? [],
        tags: meta.tags ?? [],
      };
    });
}

/** The registry name `pl-ui add` takes for a docs page, when the registry has one. */
function registryName(item: DocItem, names: Set<string>): string | null {
  const m = item.module || item.name;
  const candidates = [
    m.startsWith("charts/") ? `chart-${m.slice(7)}` : "",
    m.startsWith("motion/") ? `motion-${m.slice(7)}` : "",
    m.startsWith("base/") ? "base" : "",
    m,
    item.name,
  ];
  return candidates.find((c) => c && names.has(c)) ?? null;
}

// ---------------------------------------------------------------- shell

interface Nav {
  guides: DocItem[];
  docs: Record<string, DocItem[]>;
  blocks: Record<string, BlockItem[]>;
  examples: ExampleSet[];
}

function sidebar(nav: Nav, current: string): string {
  const link = (href: string, label: string, extra = "") =>
    `<a class="sidebar-link${extra}" href="${href}"${href === current ? ' aria-current="page"' : ""}>${esc(label)}</a>`;
  const group = (label: string, inner: string, open = true) =>
    `<details class="sidebar-group"${open ? " open" : ""}><summary class="sidebar-link">${label}</summary>${inner}</details>`;
  const parts = [
    group("Get started", link("/", "Overview") + nav.guides.map((g) => link(g.path, g.title)).join("")),
    ...DOC_KINDS.map(([kind, label]) =>
      group(
        label,
        link(`/${kind}/`, `All ${label.toLowerCase()}`) +
          (nav.docs[kind] ?? []).map((d) => link(d.path, d.title)).join(""),
        kind !== "components" || current.startsWith("/components/") || current === "/"
      )
    ),
    group(
      "Blocks",
      link("/blocks/", "All blocks") +
        BLOCK_GROUPS.map(([g, label]) => {
          const inGroup = current.startsWith(`/blocks/${g}/`);
          const items = inGroup
            ? `<div class="site-subnav">${(nav.blocks[g] ?? []).map((b) => link(b.path, b.title)).join("")}</div>`
            : "";
          return link(`/blocks/${g}/`, `${label} (${(nav.blocks[g] ?? []).length})`) + items;
        }).join("")
    ),
    group(
      "Examples",
      nav.examples
        .map((set) => link(set.path, set.title) + set.pages.map((p) => link(p.path, p.title)).join(""))
        .join("")
    ),
  ];
  return parts.join("");
}

function toc(headings: Heading[]): string {
  if (headings.length < 2) return "";
  let html = "";
  let open = false;
  for (const h of headings) {
    if (h.depth === 3 && !open) {
      html = html.replace(/<\/li>$/, "<ul>");
      open = true;
    } else if (h.depth === 2 && open) {
      html += "</ul></li>";
      open = false;
    }
    html += `<li><a href="#${h.id}">${esc(h.text)}</a></li>`;
  }
  if (open) html += "</ul></li>";
  return `<nav class="site-toc" aria-label="On this page"><p class="eyebrow-mono">On this page</p><ul>${html}</ul></nav>`;
}

const switchGroup = (kind: string, label: string, values: string[]) =>
  `<p class="site-settings-label" id="site-set-${kind}">${label}</p><div class="join site-switch" role="group" aria-labelledby="site-set-${kind}">${values
    .map((v) => `<button class="btn btn-sm" type="button" data-set-${kind}="${v}" aria-pressed="false">${v}</button>`)
    .join("")}</div>`;

function layout(o: {
  title: string;
  description: string;
  path: string;
  body: string;
  nav: Nav;
  headings?: Heading[];
}): string {
  const tocHtml = toc(o.headings ?? []);
  const top = [
    ["/guides/getting-started/", "Guides", "/guides/"],
    ["/components/", "Components", "/components/"],
    ["/motion/", "Motion", "/motion/"],
    ["/charts/", "Charts", "/charts/"],
    ["/blocks/", "Blocks", "/blocks/"],
    ["/examples/", "Examples", "/examples/"],
  ]
    .map(
      ([href, label, prefix]) =>
        `<a href="${href}"${o.path.startsWith(prefix ?? "") ? ' aria-current="page"' : ""}>${label}</a>`
    )
    .join("");
  return expandIcons(`<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(o.title)} · PerfectLine UI</title>
<meta name="description" content="${esc(firstSentences(o.description, 160))}">
<link rel="icon" href="/assets/favicon.svg" type="image/svg+xml">
${headTags(o)}
<script>${BOOT_SNIPPET}</script>
<link rel="stylesheet" href="/dist/perfectline-ui.css">
<link rel="stylesheet" href="/assets/site.css">
</head>
<body>
<a class="btn btn-sm site-skip" href="#main">Skip to content</a>
<dialog class="modal command" id="site-search" closedby="any" aria-label="Search the docs">
  <label class="command-search">{{icon:search}}<input type="text" role="combobox" aria-expanded="true" aria-controls="site-search-list" placeholder="Search components, blocks and guides" aria-label="Search components, blocks and guides" autocomplete="off" autofocus></label>
  <div class="command-list menu" id="site-search-list" role="listbox" aria-label="Results"></div>
  <p class="command-empty" hidden>Nothing matches that search.</p>
  <div class="command-footer"><span><kbd>↑↓</kbd>move</span><span><kbd>↵</kbd>open</span><span><kbd>esc</kbd>close</span></div>
</dialog>
<header class="navbar site-header">
  <div class="navbar-inner">
    <button class="btn btn-ghost btn-sm btn-square site-menu-btn" type="button" popovertarget="site-nav" aria-label="Open navigation">{{icon:menu}}</button>
    <a class="navbar-brand" href="/">${BRAND_SVG}PerfectLine UI</a>
    <nav class="navbar-links site-top-links" aria-label="Sections">${top}</nav>
    <div class="navbar-end">
      <button class="btn btn-sm site-search-btn" type="button" commandfor="site-search" command="show-modal" aria-keyshortcuts="Control+K Meta+K">{{icon:search}}<span class="site-search-label">Search</span><span class="site-search-keys" aria-hidden="true"><kbd class="kbd">Ctrl</kbd><kbd class="kbd">K</kbd></span></button>
      <a class="btn btn-ghost btn-sm btn-square" href="${GITHUB_URL}" target="_blank" rel="noopener" aria-label="PerfectLine UI on GitHub">${GITHUB_SVG}</a>
      <button class="btn btn-ghost btn-sm btn-square" type="button" popovertarget="site-settings" aria-label="Theme, accent and corners">{{icon:palette}}</button>
      <div popover class="dropdown dropdown-end popover-panel site-settings" id="site-settings">
        ${switchGroup("theme", "Theme", ["light", "dark", "dim", "system"])}
        ${switchGroup("accent", "Accent", ["iris", "ember", "jade", "mono"])}
        ${switchGroup("corners", "Corners", ["sharp", "balanced", "soft"])}
        <p class="site-settings-label" id="site-set-config">perfectline.config.json</p>
        <figure class="code-block code-wrap site-config" data-theme="dark" aria-labelledby="site-set-config"><button class="code-copy" type="button" data-copy aria-label="Copy config">{{icon:copy}}{{icon:check}}</button><pre><code id="site-config-json">{}</code></pre></figure>
        <p class="site-config-note">Save it in your project and run <code>pl-ui theme</code>. <a class="link" href="/guides/theming/">Theming guide</a></p>
      </div>
    </div>
  </div>
</header>
<div class="site-body${tocHtml ? " site-has-toc" : ""}">
  <nav class="sidebar site-nav" id="site-nav" popover aria-label="Site">${sidebar(o.nav, o.path)}</nav>
  <main class="site-main" id="main">${o.body}</main>
  ${tocHtml}
</div>
<footer class="site-footer"><a class="link" href="https://www.perfectline.io/privacy/">Privacy</a></footer>
<section class="toaster" aria-live="polite" aria-label="Notifications"></section>
${JS.map((j) => `<script type="module" src="/dist/js/${j}.js"></script>`).join("\n")}
<script type="module" src="/assets/site.js"></script>
</body>
</html>
`);
}

const pageHead = (eyebrow: string, title: string, description: string, extra = "") =>
  `<header class="site-page-head"><p class="eyebrow-mono">${esc(eyebrow)}</p><h1 class="title">${esc(title)}</h1>${description ? `<p class="lead muted">${esc(description)}</p>` : ""}${extra}</header>`;

const install = (name: string) =>
  `<div class="site-install">${codeBlock(`npx pl-ui add ${name}`, { lang: "bash", title: "Add it to your project", prompt: true })}</div>`;

function pager(list: Entry[], current: Entry): string {
  const i = list.findIndex((e) => e.path === current.path);
  const prev = list[i - 1];
  const next = list[i + 1];
  if (!prev && !next) return "";
  const card = (e: Entry | undefined, dir: "prev" | "next") =>
    e
      ? `<a class="card card-link site-pager-${dir}" href="${e.path}"><span class="card-body"><span class="eyebrow-mono">${dir === "prev" ? "Previous" : "Next"}</span><span class="heading">${esc(e.title)}</span></span></a>`
      : "<span></span>";
  return `<nav class="site-pager" aria-label="Previous and next">${card(prev, "prev")}${card(next, "next")}</nav>`;
}

const cards = (items: { href: string; title: string; text: string; meta?: string }[]) =>
  `<div class="site-cards${items.length === 5 ? " site-cards-five" : ""}">${items
    .map(
      (c) =>
        `<a class="card card-link" href="${c.href}"><span class="card-body"><span class="heading">${esc(c.title)}</span><span class="muted site-card-text">${esc(c.text.replaceAll("`", ""))}</span>${c.meta ? `<span class="eyebrow-mono">${esc(c.meta)}</span>` : ""}</span></a>`
    )
    .join("")}</div>`;

// ---------------------------------------------------------------- pages

function docPage(item: DocItem, list: DocItem[], nav: Nav, names: Set<string>, eyebrow: string): void {
  const { body } = frontMatter(readFileSync(item.file, "utf8"));
  const r = renderDoc(body, item.file, item.kind, "e");
  const reg = registryName(item, names);
  const html = layout({
    title: item.title,
    description: item.description,
    path: item.path,
    nav,
    headings: r.headings,
    body: `${pageHead(eyebrow, item.title, item.description, reg ? install(reg) : "")}${r.html}${pager(list, item)}`,
  });
  write(item.path, html, item.title);
}

/** A page that shows only the markup, in the theme the reader picked on the site around it. */
function writeFrame(path: string, title: string, markup: string, css = ""): void {
  const follow = `(function(){var d=document.documentElement;function sync(){try{var s=localStorage,t=s.getItem("pl-theme"),a=s.getItem("pl-accent"),c=s.getItem("pl-corners");if(t&&t!=="system")d.dataset.theme=t;else delete d.dataset.theme;if(a)d.dataset.accent=a;else delete d.dataset.accent;if(c&&c!=="sharp")d.dataset.corners=c;else delete d.dataset.corners}catch(e){}}addEventListener("storage",sync);try{parent.document.addEventListener("pl:theme",sync)}catch(e){}})();`;
  const out = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)} · frame · PerfectLine UI</title>
<script>${BOOT_SNIPPET}${follow}</script>
<link rel="stylesheet" href="/dist/perfectline-ui.css">${css ? `\n<style>\n${css}</style>` : ""}
</head>
<body class="site-frame">
${markup}
<section class="toaster" aria-live="polite" aria-label="Notifications"></section>
${JS.map((j) => `<script type="module" src="/dist/js/${j}.js"></script>`).join("\n")}
</body>
</html>
`;
  write(`${path}frame.html`, out, title, "frame");
}

const blockHtml = (b: BlockItem) => readFileSync(join(DIST, "blocks", b.group, b.id, "block.html"), "utf8");

/** The live preview: width buttons, a link to open it alone, and the frame. */
function preview(path: string, title: string, tall = false): string {
  const widths = [
    ["full", "Full"],
    ["768", "768"],
    ["390", "390"],
  ]
    .map(
      ([w, label]) =>
        `<button class="btn btn-sm" type="button" data-width="${w}" aria-pressed="${w === "full"}">${label}</button>`
    )
    .join("");
  return `<section class="site-block" aria-label="Preview">
  <div class="site-block-bar"><div class="join site-widths" role="group" aria-label="Preview width">${widths}</div><a class="btn btn-ghost btn-sm" href="${path}frame.html" target="_blank" rel="noopener">{{icon:external-link}}Open alone</a></div>
  <div class="site-frame-wrap"><iframe class="site-frame-view${tall ? " site-frame-tall" : ""}" src="${path}frame.html" title="${esc(title)}, live preview" loading="eager"></iframe></div>
</section>`;
}

const thumbs = (items: Pick<Entry, "path" | "title" | "description">[]) =>
  `<div class="site-thumbs">${items
    .map(
      (b) =>
        `<a class="card card-link site-thumb-card" href="${b.path}"><span class="site-thumb" inert><iframe src="${b.path}frame.html" title="${esc(b.title)}" loading="lazy" tabindex="-1"></iframe></span><span class="card-body"><span class="heading">${esc(b.title)}</span><span class="muted site-card-text">${esc(b.description)}</span></span></a>`
    )
    .join("")}</div>`;

function blockPage(b: BlockItem, list: BlockItem[], nav: Nav, docIndex: Map<string, string>, groupLabel: string): void {
  const raw = blockHtml(b);
  const cssFile = join(ROOT, "blocks", b.group, b.id, "block.css");
  const css = existsSync(cssFile) ? readFileSync(cssFile, "utf8") : "";
  const uses = b.uses
    .map((u) => {
      const href = docIndex.get(u);
      return href
        ? `<a class="badge badge-outline" href="${href}">${esc(u)}</a>`
        : `<span class="badge badge-outline">${esc(u)}</span>`;
    })
    .join("");
  const body = `${pageHead(`Blocks · ${groupLabel}`, b.title, b.description, `<p class="site-meta"><span class="badge">${esc(b.id)}</span>${uses}</p>`)}
${preview(b.path, b.title)}
${install(b.id)}
<h2 class="heading site-h2" id="markup">Markup</h2>
${codeBlock(raw, { title: "block.html" })}
${css ? `<h2 class="heading site-h2" id="styles">Styles</h2>${codeBlock(css, { lang: "css", title: "block.css" })}` : ""}
${pager(list, b)}`;
  write(b.path, layout({ title: b.title, description: b.description, path: b.path, nav, body }), b.title);
  writeFrame(b.path, b.title, `<main>\n${raw}\n</main>`);
}

function examplePage(set: ExampleSet, p: ExamplePage, nav: Nav): void {
  const blocks = new Map(
    Object.values(nav.blocks)
      .flat()
      .map((b) => [b.id, b])
  );
  const find = (id: string) => {
    const b = blocks.get(id);
    if (!b) throw new Error(`examples/${set.id}/${p.id}: no block called ${id}`);
    return b;
  };
  const uses = p.blocks.map((id) => `<a class="badge badge-outline" href="${find(id).path}">${id}</a>`).join("");
  // The icon marks stay marks in the source: `pl-ui icon --inline` fills them in.
  const code = (text: string, o: Parameters<typeof codeBlock>[1]) =>
    codeBlock(text, o).replace(/<code>[\s\S]*<\/code>/, (m) => m.replaceAll("{{", "&#123;&#123;"));
  const body = `${pageHead(`Examples · ${set.title}`, p.title, p.description, `<p class="site-meta">${uses}</p>`)}
${preview(p.path, p.title, true)}
<h2 class="heading site-h2" id="markup">Markup</h2>
<p class="muted site-para">The words are examples; the classes are the blocks' own. Save it to a file, then <code class="code">npx pl-ui icon --inline FILE</code> puts the icons in.</p>
${code(pageSource(set, p), { title: `${p.id}.html` })}
${set.css ? `<h2 class="heading site-h2" id="styles">Styles</h2><p class="muted site-para">One small file for all ${set.pages.length} pages, for the few layouts the blocks don't have.</p>${codeBlock(set.css, { lang: "css", title: "example.css" })}` : ""}
${pager(set.pages.map(exampleEntry), exampleEntry(p))}`;
  write(p.path, layout({ title: p.title, description: p.description, path: p.path, nav, body }), p.title);
  writeFrame(p.path, p.title, expandIcons(composePage(set, p, (id) => blockHtml(find(id)))), set.css);
}

const exampleEntry = (p: ExamplePage): Entry => ({ ...p, section: "Examples" });

function examplesIndex(nav: Nav): void {
  const text = "Whole pages made from the blocks. Click through them, then copy the one you need.";
  const list = nav.examples.map((s) => ({
    href: s.path,
    title: s.title,
    text: s.description,
    meta: `${s.pages.length} pages`,
  }));
  const body = `${pageHead("Examples", "Examples", text)}${cards(list)}`;
  write("/examples/", layout({ title: "Examples", description: text, path: "/examples/", nav, body }), "Examples");
  for (const set of nav.examples) {
    const { title, description, path } = set;
    const setBody = `${pageHead("Examples", title, description)}${thumbs(set.pages)}`;
    write(path, layout({ title, description, path, nav, body: setBody }), title);
    for (const p of set.pages) examplePage(set, p, nav);
  }
}

function blockGroupPage(group: string, label: string, text: string, items: BlockItem[], nav: Nav): void {
  const families = [...new Set(items.map((b) => b.family))];
  const headings: Heading[] = families.map((f) => ({
    depth: 2,
    id: `family-${f}`,
    text: f.replace(/^\w/, (c) => c.toUpperCase()),
  }));
  const sections = families
    .map((f) => {
      const list = items.filter((b) => b.family === f);
      return `<section class="site-family"><h2 class="heading site-h2" id="family-${f}">${esc(f.replace(/^\w/, (c) => c.toUpperCase()))} <span class="muted">${list.length}</span></h2>${thumbs(list)}</section>`;
    })
    .join("\n");
  const path = `/blocks/${group}/`;
  write(
    path,
    layout({
      title: `${label} blocks`,
      description: text,
      path,
      nav,
      headings,
      body: `${pageHead("Blocks", `${label} blocks`, text, `<p class="site-meta"><span class="badge">${items.length} blocks</span></p>`)}${sections}`,
    }),
    `${label} blocks`
  );
}

function overview(nav: Nav): void {
  const count = (k: string) => nav.docs[k]?.length ?? 0;
  const blockCount = BLOCK_GROUPS.reduce((n, [g]) => n + (nav.blocks[g]?.length ?? 0), 0);
  const body = `<header class="site-page-head site-hero">
<p class="eyebrow">Design system</p>
<h1 class="display">PerfectLine UI</h1>
<p class="lead muted">Plain CSS for products that should look calm and exact: Graphite themes in light, dark and dim, sharp corners by default, one accent used sparingly, and ${count("components")} components, ${count("motion")} motion modules, ${count("charts")} chart parts and ${blockCount} page blocks built on the same tokens. No runtime, no framework; a Tailwind v4 adapter if you want utilities too.</p>
<div class="cluster"><a class="btn btn-primary" href="/guides/getting-started/">Get started{{icon:arrow-right}}</a><a class="btn" href="/blocks/">Browse blocks</a></div>
</header>
${codeBlock(`npm install @perfectline-io/ui\n# or: bun add @perfectline-io/ui`, { lang: "bash", title: "Install" })}
${homeShowcase(Object.values(nav.blocks).flat())}
<h2 class="heading site-h2" id="parts">What's in it</h2>
${cards([
  ...nav.guides.map((g) => ({ href: g.path, title: g.title, text: g.description, meta: "Guide" })),
  ...DOC_KINDS.map(([k, label, text]) => ({ href: `/${k}/`, title: label, text, meta: `${count(k)} pages` })),
])}
<h2 class="heading site-h2" id="blocks">Blocks</h2>
<p class="muted site-para">Whole page sections, ready to paste: the markup uses the components above, plus a few lines of block CSS where a layout needs it. Switch theme, accent and corners with the palette button at the top; every preview follows.</p>
${cards(BLOCK_GROUPS.map(([g, label, text]) => ({ href: `/blocks/${g}/`, title: label, text, meta: `${nav.blocks[g]?.length ?? 0} blocks` })))}
<h2 class="heading site-h2" id="examples">Examples</h2>
<p class="muted site-para">Whole pages made from those blocks, linked to each other so you can click through them.</p>
${cards(nav.examples.map((s) => ({ href: s.path, title: s.title, text: s.description, meta: `${s.pages.length} pages` })))}
<h2 class="heading site-h2" id="ai">For AI tools</h2>
<p class="muted site-para">The site is built to be read by agents too: llms.txt maps every page, llms-full.txt holds the agent guide and every guide in one file, and the skill below unzips into your agent's skills folder.</p>
<div class="site-ai">
${codeBlock(buildLlmsTxt(nav, { docs: DOC_LABELS, blocks: BLOCK_LABELS }), { lang: "text", title: "llms.txt" })}
<div class="cluster"><a class="btn" href="/llms.txt">llms.txt</a><a class="btn" href="/llms-full.txt">llms-full.txt</a><a class="btn" href="/skills/perfectline-ui.zip" download>{{icon:download}}Skill (zip)</a></div>
</div>`;
  write("/", layout({ title: "Overview", description: SITE_DESCRIPTION, path: "/", nav, body }), "Overview");
}

function indexPage(kind: string, label: string, text: string, items: DocItem[], nav: Nav): void {
  const path = `/${kind}/`;
  write(
    path,
    layout({
      title: label,
      description: text,
      path,
      nav,
      body: `${pageHead("Reference", label, text)}${cards(items.map((d) => ({ href: d.path, title: d.title, text: d.description })))}`,
    }),
    label
  );
}

function blocksIndex(nav: Nav): void {
  const body = `${pageHead("Blocks", "Blocks", "Page sections built from the components: open one to see it live at any width, copy its markup, or add it with the CLI.")}${cards(
    BLOCK_GROUPS.map(([g, label, text]) => ({
      href: `/blocks/${g}/`,
      title: label,
      text,
      meta: `${nav.blocks[g]?.length ?? 0} blocks`,
    }))
  )}`;
  write(
    "/blocks/",
    layout({
      title: "Blocks",
      description: "Every block group: marketing, application, docs, courses and shop, with live previews.",
      path: "/blocks/",
      nav,
      body,
    }),
    "Blocks"
  );
}

// ---------------------------------------------------------------- build

export function buildSite(): void {
  // Empty the folder but keep it: the web container bind-mounts it, and a new folder would not be seen.
  mkdirSync(OUT, { recursive: true });
  for (const f of readdirSync(OUT)) rmSync(join(OUT, f), { recursive: true, force: true });
  pages.length = 0;
  cpSync(DIST, join(OUT, "dist"), { recursive: true });
  if (existsSync(join(DIST, "registry"))) cpSync(join(DIST, "registry"), join(OUT, "r"), { recursive: true });
  cpSync(ASSETS, join(OUT, "assets"), { recursive: true });
  cpSync(join(ROOT, "brand/favicon.svg"), join(OUT, "assets/favicon.svg"));
  // The settings popover's "Copy config" panel turns the switches into a config with the package's own code.
  const switches = readFileSync(join(ROOT, "src/config/switches.ts"), "utf8");
  writeFileSync(join(OUT, "assets/config-switches.js"), new Bun.Transpiler({ loader: "ts" }).transformSync(switches));

  const registry = existsSync(join(DIST, "registry/index.json"))
    ? (JSON.parse(readFileSync(join(DIST, "registry/index.json"), "utf8")) as { items: { name: string }[] })
    : { items: [] };
  const names = new Set(registry.items.map((i) => i.name));

  const guides = readDocs("guides", "Guides").sort(
    (a, b) =>
      Number(b.name === "getting-started") - Number(a.name === "getting-started") ||
      a.order - b.order ||
      a.title.localeCompare(b.title)
  );
  const nav: Nav = { guides, docs: {}, blocks: {}, examples: readExamples(join(ROOT, "site/examples")) };
  for (const [kind, label] of DOC_KINDS) nav.docs[kind] = readDocs(kind, label);
  for (const [g, label] of BLOCK_GROUPS) nav.blocks[g] = readBlocks(g, `${label} blocks`);

  // Component and chart names a block's meta.json lists under "uses" → their docs pages.
  const docIndex = new Map<string, string>();
  for (const [kind] of DOC_KINDS)
    for (const d of nav.docs[kind] ?? []) {
      docIndex.set(d.name, d.path);
      if (kind === "charts") docIndex.set(`chart-${d.name}`, d.path);
      if (kind === "motion") docIndex.set(`motion-${d.name}`, d.path);
    }

  overview(nav);
  for (const g of guides) docPage(g, guides, nav, names, "Guide");
  for (const [kind, label, text] of DOC_KINDS) {
    const items = nav.docs[kind] ?? [];
    indexPage(kind, label, text, items, nav);
    for (const d of items) docPage(d, items, nav, names, label);
  }
  blocksIndex(nav);
  for (const [g, label, text] of BLOCK_GROUPS) {
    const items = nav.blocks[g] ?? [];
    blockGroupPage(g, label, text, items, nav);
    for (const b of items) blockPage(b, items, nav, docIndex, label);
  }
  examplesIndex(nav);

  const search = [
    { t: "Overview", s: "Get started", u: "/" },
    ...guides.map((g) => ({ t: g.title, s: "Guide", u: g.path })),
    ...DOC_KINDS.flatMap(([kind, label]) => [
      { t: label, s: "Index", u: `/${kind}/` },
      ...(nav.docs[kind] ?? []).map((d) => ({ t: d.title, s: label, u: d.path })),
    ]),
    { t: "Blocks", s: "Index", u: "/blocks/" },
    ...BLOCK_GROUPS.flatMap(([g, label]) => [
      { t: `${label} blocks`, s: "Blocks", u: `/blocks/${g}/` },
      ...(nav.blocks[g] ?? []).map((b) => ({ t: b.title, s: `${label} · ${b.id}`, u: b.path })),
    ]),
    { t: "Examples", s: "Index", u: "/examples/" },
    ...nav.examples.flatMap((set) => set.pages.map((p) => ({ t: p.title, s: `Example · ${set.title}`, u: p.path }))),
  ];
  writeFileSync(join(OUT, "search.json"), JSON.stringify(search));
  writeFileSync(join(OUT, "sitemap.json"), `${JSON.stringify(pages, null, 1)}\n`);

  // The Worker serves this for any path that has no page (not_found_handling "404-page").
  writeFileSync(
    join(OUT, "404.html"),
    layout({
      title: "Page not found",
      description: "This page does not exist.",
      path: "/404.html",
      nav,
      body: `${pageHead("404", "Page not found", "The page you asked for is not here. It may have moved, or the link may be wrong.")}<div class="cluster"><a class="btn btn-primary" href="/">Overview</a><a class="btn" href="/guides/getting-started/">Get started</a><a class="btn" href="/blocks/">Browse blocks</a></div>`,
    })
  );
  writeAgentFiles(OUT, pages, nav, { docs: DOC_LABELS, blocks: BLOCK_LABELS });
}

if (import.meta.main) {
  buildSite();
  await writeOgImage(OUT);
  const n = pages.filter((p) => p.kind === "page").length;
  console.log(`site written to ${OUT}: ${n} pages, ${pages.length - n} frames`);
}
