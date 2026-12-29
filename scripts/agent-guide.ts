/**
 * The guide for agents: dist/AGENTS.md, one file that replaces browsing the package (page skeleton, rules,
 * recipes, one line per component, block and JS helper), plus what `pl-ui show`, `search`, `check` and `icon`
 * read: the docs pages in dist/docs/, a search index in dist/docs/index.json and the Lucide icons in
 * dist/icons/*.json. scripts/build.ts calls writeAgentFiles() on every build, so none of it goes stale.
 * Hand-written parts: docs/agents/rules.md and docs/agents/recipes.md.
 *
 *   bun scripts/agent-guide.ts     prints the guide's size; `bun run build` writes it
 */
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { basename, join } from "node:path";
import type { SearchEntry } from "../src/cli/agent.ts";
import { BOOT_SNIPPET } from "../src/js/theme.ts";

export interface DocInfo {
  /** The name `pl-ui show` takes: `button`, `motion-reveal`, `chart-card`, `getting-started`. */
  name: string;
  kind: "component" | "motion" | "chart" | "guide";
  /** Path inside dist/docs/, e.g. `components/button.md`. */
  path: string;
  title: string;
  description: string;
  module: string;
}

export interface ModuleInfo {
  /** `components/button`, `base/layout`, `motion/reveal`, `charts/card`. */
  module: string;
  docs: DocInfo[];
  /** What the CSS file's first comment says, for modules without a docs page. */
  note: string;
  classes: string[];
  /** data-* attributes the CSS reads, e.g. data-tip. */
  attributes: string[];
}

export interface BlockInfo {
  id: string;
  group: string;
  title: string;
  description: string;
  uses: string[];
  tags: string[];
}

const KIND_DIRS: [DocInfo["kind"], string, string][] = [
  ["guide", "guides", ""],
  ["component", "components", ""],
  ["motion", "motion", "motion-"],
  ["chart", "charts", "chart-"],
];
const GROUPS = ["marketing", "app", "docs", "courses", "shop"];

const read = (p: string) => readFileSync(p, "utf8");
const mdFiles = (dir: string) =>
  existsSync(dir)
    ? readdirSync(dir)
        .filter((f) => f.endsWith(".md"))
        .sort()
    : [];

function frontMatter(md: string): Record<string, string> {
  const fm = /^---\n([\s\S]*?)\n---\n/.exec(md)?.[1] ?? "";
  const out: Record<string, string> = {};
  for (const line of fm.split("\n")) {
    const m = /^(\w+):\s*(.*)$/.exec(line);
    if (m?.[1]) out[m[1]] = (m[2] ?? "").trim();
  }
  return out;
}

/** The first sentence or two of a text, at most `max` characters, cut at a sentence end when there is one. */
export function firstSentences(text: string, max = 170): string {
  const t = text.replace(/\s+/g, " ").trim();
  if (t.length <= max) return t;
  const cut = t.slice(0, max);
  const end = cut.lastIndexOf(". ");
  return end > 40 ? cut.slice(0, end + 1) : `${cut.replace(/\s+\S*$/, "")}…`;
}

export function docs(root: string): DocInfo[] {
  const out: DocInfo[] = [];
  for (const [kind, dir, prefix] of KIND_DIRS) {
    for (const f of mdFiles(join(root, "site/docs", dir))) {
      const fm = frontMatter(read(join(root, "site/docs", dir, f)));
      const base = basename(f, ".md");
      out.push({
        name: `${prefix}${base}`,
        kind,
        path: `${dir}/${f}`,
        title: fm.title ?? base,
        description: fm.description ?? "",
        module: fm.module ?? "",
      });
    }
  }
  return out;
}

/** Class names in a stylesheet, with how often each appears (comments, strings and url() left out). */
export function classCounts(css: string): Map<string, number> {
  const clean = css
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/url\([^)]*\)/g, "")
    .replace(/"[^"]*"|'[^']*'/g, "");
  const counts = new Map<string, number>();
  for (const m of clean.matchAll(/\.(-?[a-zA-Z_][\w-]*)/g)) {
    const c = m[1] as string;
    counts.set(c, (counts.get(c) ?? 0) + 1);
  }
  return counts;
}

/** Every class in a stylesheet. */
export function classesIn(css: string): Set<string> {
  return new Set(classCounts(css).keys());
}

const cssModules = (root: string): string[] => [
  "base/layout",
  "base/type",
  "base/prose",
  ...["components", "motion", "charts"].flatMap((dir) =>
    existsSync(join(root, "src", dir))
      ? readdirSync(join(root, "src", dir))
          .filter((f) => f.endsWith(".css"))
          .sort()
          .map((f) => `${dir}/${basename(f, ".css")}`)
      : []
  ),
];

/**
 * One entry per CSS module, each class listed under one module: type roles under base/type, else the module
 * named like the class (`drawer-start` under drawer), else the module that uses the class most.
 */
export function modules(root: string, pages = docs(root)): ModuleInfo[] {
  const names = cssModules(root).filter((m) => existsSync(join(root, "src", `${m}.css`)));
  const css = new Map(names.map((m) => [m, read(join(root, "src", `${m}.css`))]));
  const counts = new Map(names.map((m) => [m, classCounts(css.get(m) ?? "")]));
  const owner = new Map<string, string>();
  const all = new Set(names.flatMap((m) => [...(counts.get(m)?.keys() ?? [])]));
  for (const c of all) {
    const having = names.filter((m) => counts.get(m)?.has(c));
    const named = having.filter((m) => c === basename(m) || c.startsWith(`${basename(m)}-`));
    const pool = having.includes("base/type") ? ["base/type"] : named.length ? named : having;
    const best = pool.reduce((a, b) => ((counts.get(b)?.get(c) ?? 0) > (counts.get(a)?.get(c) ?? 0) ? b : a));
    owner.set(c, best);
  }
  const docModule = (d: DocInfo) => (d.module.includes("/") ? d.module : `components/${d.module}`);
  return names.map((m) => {
    const text = css.get(m) ?? "";
    const comment = /\/\*([\s\S]*?)\*\//.exec(text)?.[1] ?? "";
    return {
      module: m,
      docs: pages.filter((d) => docModule(d) === m),
      note: comment.startsWith(" requires:") ? "" : firstSentences(comment.replace(/^\s*\*?/gm, ""), 150),
      classes: [...(counts.get(m)?.keys() ?? [])].filter((c) => owner.get(c) === m),
      attributes: [...new Set([...text.matchAll(/\[(data-[\w-]+)/g)].map((x) => x[1] as string))],
    };
  });
}

export function blocks(root: string): BlockInfo[] {
  const out: BlockInfo[] = [];
  for (const group of GROUPS) {
    const dir = join(root, "blocks", group);
    if (!existsSync(dir)) continue;
    for (const id of readdirSync(dir).sort()) {
      const meta = join(dir, id, "meta.json");
      if (!existsSync(meta)) continue;
      const m = JSON.parse(read(meta)) as Partial<BlockInfo>;
      out.push({
        id,
        group,
        title: m.title ?? id,
        description: m.description ?? "",
        uses: m.uses ?? [],
        tags: m.tags ?? [],
      });
    }
  }
  return out;
}

/** The JS helpers, each with the first sentences of its doc comment. */
export function helpers(root: string): { name: string; note: string }[] {
  const dir = join(root, "src/js");
  if (!existsSync(dir)) return [];
  return readdirSync(dir)
    .filter((f) => f.endsWith(".ts"))
    .sort()
    .map((f) => {
      const doc = /\/\*\*([\s\S]*?)\*\//.exec(read(join(dir, f)))?.[1] ?? "";
      return { name: `${basename(f, ".ts")}.js`, note: firstSentences(doc.replace(/^\s*\*\s?/gm, " "), 260) };
    });
}

const SKELETON = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Page title · Product</title>
  <script>${BOOT_SNIPPET}</script>
  <link rel="stylesheet" href="node_modules/@perfectline-io/ui/dist/perfectline-ui.css">
</head>
<body>
  <!-- blocks, in page order -->
  <script type="module" src="node_modules/@perfectline-io/ui/dist/js/theme.js"></script>
  <!-- and only the helpers the page uses: copy.js, tabs.js, dialog.js, command.js … -->
</body>
</html>`;

const THEME_SWITCH = `<fieldset class="theme-switch">
  <legend class="sr-only">Colour theme</legend>
  <button class="btn btn-ghost btn-xs btn-square" type="button" data-set-theme="light" aria-pressed="false" aria-label="Light">{{icon:sun}}</button>
  <button class="btn btn-ghost btn-xs btn-square" type="button" data-set-theme="dark" aria-pressed="false" aria-label="Dark">{{icon:moon}}</button>
  <button class="btn btn-ghost btn-xs btn-square" type="button" data-set-theme="system" aria-pressed="true" aria-label="Match the system">{{icon:monitor}}</button>
</fieldset>`;

const CODE_SAMPLE = `<figure class="code-block" data-theme="dark">
  <figcaption class="code-header"><span class="code-title">verify.js</span></figcaption>
  <button class="code-copy" type="button" data-copy aria-label="Copy code">{{icon:copy}}{{icon:check}}</button>
  <pre tabindex="0"><code><span class="line"><span class="tok-keyword">const</span> ok <span class="tok-operator">=</span> <span class="tok-function">verify</span><span class="tok-punct">(</span>body<span class="tok-punct">);</span></span>
<span class="line"> </span>
<span class="line"><span class="tok-comment">// a blank line holds one space</span></span></code></pre>
</figure>`;

const COMMANDS = `Run them with \`npx pl-ui …\` or \`./node_modules/.bin/pl-ui …\`.

| Command | What it does |
|---|---|
| \`pl-ui show NAME\` | A block's markup (with what it uses), or a component's, motion module's, chart part's or guide's docs page with examples. \`--inline\` puts the icon SVGs in. |
| \`pl-ui search WORDS\` | Components and blocks matching the words, best first. |
| \`pl-ui check FILE…\` | Problems in your pages: classes the package doesn't have, colour values, a missing stylesheet link, unnamed icon buttons, images without alt, duplicate ids, icons not inlined. Prints nothing when the page is clean. \`--bundled\` for pages a bundler built (Vite, Astro, Next.js). |
| \`pl-ui icon NAME…\` | A Lucide icon as inline SVG. \`--inline FILE…\` swaps every \`{{icon:NAME}}\` in the files for its SVG; \`--find WORD\` lists icon names. |
| \`pl-ui list [GROUP]\` / \`pl-ui add NAME…\` | The registry: list items; copy components and blocks into a project as files you own. |
| \`pl-ui theme\` | Writes \`styles/perfectline/theme.css\` from \`perfectline.config.json\` (your accent, radius, fonts) and checks contrast. Guide: \`pl-ui show theming\`. |`;

function moduleLine(m: ModuleInfo): string {
  const title = m.docs.length ? m.docs.map((d) => d.name).join(", ") : basename(m.module);
  const what = m.docs.length
    ? m.docs
        .map((d) => d.description)
        .filter(Boolean)
        .join(" ")
    : m.note;
  const classes = m.classes.filter((c) => !c.startsWith("tok-")).join(" ");
  const attrs = m.attributes.filter((a) => a !== "data-theme").join(" ");
  return `- **${title}**${what ? `: ${firstSentences(what, 160)}` : ""}${classes ? ` \`${classes}\`` : ""}${attrs ? `; attributes \`${attrs}\`` : ""}`;
}

export function agentGuide(root: string): string {
  const pages = docs(root);
  const mods = modules(root, pages);
  const blockList = blocks(root);
  const version = (JSON.parse(read(join(root, "package.json"))) as { version: string }).version;
  const rules = read(join(root, "docs/agents/rules.md")).trim();
  const recipes = read(join(root, "docs/agents/recipes.md")).trim();
  const tok = [
    ...classesIn(existsSync(join(root, "src/components/code.css")) ? read(join(root, "src/components/code.css")) : ""),
  ]
    .filter((c) => c.startsWith("tok-"))
    .sort();
  const section = (title: string, prefix: string) =>
    `### ${title}\n\n${mods
      .filter((m) => m.module.startsWith(prefix))
      .map(moduleLine)
      .join("\n")}`;
  const blockGroups = GROUPS.map((g) => {
    const list = blockList.filter((b) => b.group === g);
    if (!list.length) return "";
    return `### ${g} (${list.length})\n\n${list.map((b) => `- \`${b.id}\`: ${b.title}. ${firstSentences(b.description, 150)}`).join("\n")}`;
  })
    .filter(Boolean)
    .join("\n\n");
  const guides = pages.filter((d) => d.kind === "guide");

  return `# PerfectLine UI ${version}: the guide for agents

A pure-CSS design system: themes (light, dark, dim), components, motion, charts and ${blockList.length} ready-made page blocks. Read this file instead of browsing the package: it has everything needed to build a page, and the \`pl-ui\` commands below print the rest (block markup, full docs with examples, icons). Generated from the sources on every build.

## Commands

${COMMANDS}

Guides: ${guides.map((g) => `\`pl-ui show ${g.name}\` (${g.title})`).join(", ")}.

## Page skeleton

Paths are relative to the page; from a subfolder use \`../node_modules/…\`. With a bundler, \`import "@perfectline-io/ui/perfectline-ui.css"\` instead of the link. The inline script sets the stored theme before the first paint.

\`\`\`html
${SKELETON}
\`\`\`

${rules}

${recipes}

## Theme switch

The \`theme-switch\` component (\`pl-ui show theme-switch\`). \`header-simple\`, \`footer-simple\`, \`docs-shell\`, \`shell-sidebar\` and \`shell-stacked\` already carry it; with any other header, footer or shell, put this in the header's end, the footer or the sidebar foot. Use \`btn-sm\` buttons in a phone sheet, and \`<div class="theme-switch-row"><span aria-hidden="true">Theme</span>…</div>\` for a labelled row there. Load \`js/theme.js\`; it stores the choice, sets \`data-theme\` on \`<html>\` and marks the pressed button. \`data-set-accent\` and \`data-set-corners\` work the same way.

\`\`\`html
${THEME_SWITCH}
\`\`\`

## Code blocks

Always \`data-theme="dark"\`. Each line is a \`<span class="line">\`; colour words with ${tok.map((c) => `\`${c}\``).join(", ")}. \`line-hl\` on a line highlights it. \`js/copy.js\` wires the copy button.

\`\`\`html
${CODE_SAMPLE}
\`\`\`

## JS helpers (dist/js/)

${helpers(root)
  .map((h) => `- \`${h.name}\`: ${h.note}`)
  .join("\n")}

## Classes

One line per module: what it is for, then its classes. \`pl-ui show NAME\` prints the module's docs with examples.

${section("Layout and type", "base/")}

${section("Components", "components/")}

${section("Motion (all off under prefers-reduced-motion)", "motion/")}

${section('Charts (pure CSS; data as custom properties like style="--value: 40")', "charts/")}

## Blocks

\`pl-ui show ID\` prints one.

${blockGroups}
`;
}

/** What `pl-ui search` looks through: every docs page and every block. */
export function searchIndex(root: string): SearchEntry[] {
  const pages = docs(root);
  const mods = modules(root, pages);
  const classesOf = (d: DocInfo) => mods.find((m) => m.docs.includes(d))?.classes.join(" ") ?? "";
  return [
    ...pages.map((d) => ({
      name: d.name,
      kind: d.kind,
      title: d.title,
      description: d.description,
      path: d.path,
      words: `${d.name} ${d.title} ${d.description} ${classesOf(d)}`.toLowerCase(),
    })),
    ...blocks(root).map((b) => ({
      name: b.id,
      kind: `block:${b.group}`,
      title: b.title,
      description: b.description,
      path: `blocks/${b.group}/${b.id}`,
      words: `${b.id} ${b.group} ${b.title} ${b.description} ${b.tags.join(" ")} ${b.uses.join(" ")}`.toLowerCase(),
    })),
  ];
}

/** An icon set as { name: inner SVG }, the same inner markup scripts/icons.ts inlines. */
function iconSet(dir: string, nameOf: (file: string) => string): Record<string, string> {
  const out: Record<string, string> = {};
  if (!existsSync(dir)) return out;
  for (const f of readdirSync(dir).sort()) {
    if (!f.endsWith(".svg")) continue;
    const t = read(join(dir, f));
    out[nameOf(basename(f, ".svg"))] = t
      .slice(t.indexOf(">", t.indexOf("<svg")) + 1, t.lastIndexOf("</svg>"))
      .replace(/<!--[\s\S]*?-->/g, "")
      .replace(/\s+/g, " ")
      .trim();
  }
  return out;
}

/** Writes AGENTS.md, docs/ (the site's markdown and index.json) and icons/ into a dist folder. */
export function writeAgentFiles(root: string, dist: string): void {
  writeFileSync(join(dist, "AGENTS.md"), agentGuide(root));
  const docsOut = join(dist, "docs");
  mkdirSync(docsOut, { recursive: true });
  for (const [, dir] of KIND_DIRS) {
    const src = join(root, "site/docs", dir);
    if (existsSync(src) && statSync(src).isDirectory()) cpSync(src, join(docsOut, dir), { recursive: true });
  }
  writeFileSync(join(docsOut, "index.json"), `${JSON.stringify(searchIndex(root))}\n`);
  const icons = join(dist, "icons");
  mkdirSync(icons, { recursive: true });
  const lucide = join(root, "node_modules/lucide-static");
  const phosphor = join(root, "node_modules/@phosphor-icons/core");
  const sets = {
    lucide: iconSet(join(lucide, "icons"), (f) => f),
    phosphor: iconSet(join(phosphor, "assets/fill"), (f) => `ph-${f.replace(/-fill$/, "")}`),
  };
  for (const [set, all] of Object.entries(sets)) writeFileSync(join(icons, `${set}.json`), `${JSON.stringify(all)}\n`);
  for (const [from, to] of [
    [lucide, "LICENSE"],
    [phosphor, "LICENSE-phosphor"],
  ] as const) {
    if (existsSync(join(from, "LICENSE"))) cpSync(join(from, "LICENSE"), join(icons, to));
  }
}

if (import.meta.main) {
  const root = join(import.meta.dir, "..");
  const guide = agentGuide(root);
  console.log(`AGENTS.md: ${guide.length} chars, about ${Math.round(guide.length / 4)} tokens`);
  console.log(`docs: ${docs(root).length} pages, blocks: ${blocks(root).length}`);
}
