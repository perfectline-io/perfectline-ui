/**
 * Builds dist/: every module on its own and the bundles, the Tailwind adapter, tokens.json, the config schema
 * and defaults, fonts, JS helpers, blocks (icons inlined), the registry and the CLI. Run with `bun scripts/build.ts`.
 */
import {
  cpSync,
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  renameSync,
  rmSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { basename, dirname, join, relative } from "node:path";
import { transform } from "lightningcss";
import { tailwindCss } from "../src/tailwind/adapter.ts";
import { themeCss } from "../src/tokens/theme-css.ts";
import { tokensJson } from "../src/tokens/tokens-json.ts";
import { writeAgentFiles } from "./agent-guide.ts";

const ROOT = join(import.meta.dir, "..");
const FINAL = join(ROOT, "dist");
/** Where this build writes. A build fills a private folder and swaps it in at the end, so a preview, the site
 *  or a test that reads dist/ while another session builds never sees it empty or half written. */
let DIST = FINAL;
const LAYERS = "@layer theme, base, components, utilities;\n";

/** Browsers the output must work in: oklch, color-mix, :has and @layer are the floor. Nesting is lowered for older ones. */
const TARGETS = {
  chrome: 111 << 16,
  edge: 111 << 16,
  firefox: 121 << 16,
  safari: (16 << 16) | (5 << 8),
  ios_saf: (16 << 16) | (5 << 8),
};

export function compile(css: string, filename: string, minify = true): string {
  const { code, warnings } = transform({
    filename,
    code: Buffer.from(css),
    minify,
    targets: TARGETS,
    errorRecovery: false,
  });
  for (const w of warnings) console.warn(`${filename}: ${w.message}`);
  return code.toString();
}

const read = (p: string) => readFileSync(join(ROOT, p), "utf8");
const list = (dir: string, ext = ".css") =>
  existsSync(join(ROOT, dir))
    ? readdirSync(join(ROOT, dir))
        .filter((f) => f.endsWith(ext))
        .sort()
        .map((f) => `${dir}/${f}`)
    : [];

function write(path: string, text: string) {
  const full = join(DIST, path);
  mkdirSync(dirname(full), { recursive: true });
  writeFileSync(full, text);
}

/** Block folders: blocks/<group>/<id>/ holding block.html, meta.json and maybe block.css. */
export function blockDirs(): string[] {
  const out: string[] = [];
  const base = join(ROOT, "blocks");
  if (!existsSync(base)) return out;
  for (const group of readdirSync(base).sort()) {
    const g = join(base, group);
    if (!statSync(g).isDirectory()) continue;
    for (const id of readdirSync(g).sort()) {
      if (existsSync(join(g, id, "meta.json"))) out.push(`blocks/${group}/${id}`);
    }
  }
  return out;
}

async function loadIcons(): Promise<(html: string) => string> {
  const p = join(ROOT, "scripts/icons.ts");
  if (!existsSync(p)) return (h) => h;
  const mod = (await import(p)) as { expandIcons?: (h: string) => string };
  return mod.expandIcons ?? ((h) => h);
}

export async function build(): Promise<void> {
  DIST = join(ROOT, `.dist-build-${process.pid}-${Date.now()}`);
  try {
    await buildInto();
    const old = join(ROOT, `.dist-old-${process.pid}-${Date.now()}`);
    if (existsSync(FINAL)) renameSync(FINAL, old);
    renameSync(DIST, FINAL);
    rmSync(old, { recursive: true, force: true });
  } finally {
    rmSync(DIST, { recursive: true, force: true });
    DIST = FINAL;
  }
}

/** tokens.css in parts: the fonts, the fixed scale, and what the built-in perfectline.config.json generates. */
export function tokenSources(): { name: string; css: string }[] {
  return [
    { name: "fonts", css: read("src/tokens/fonts.css") },
    { name: "scale", css: read("src/tokens/scale.css") },
    { name: "covers", css: read("src/tokens/covers.css") },
    { name: "themes", css: themeCss() },
  ];
}

async function buildInto(): Promise<void> {
  mkdirSync(DIST, { recursive: true });

  const sources = {
    tokens: tokenSources(),
    base: [
      "src/base/core.css",
      "src/base/reset.css",
      ...list("src/base").filter((f) => !/\/(core|reset)\.css$/.test(f)),
    ].map((f) => ({
      name: basename(f, ".css"),
      css: read(f),
    })),
    components: list("src/components").map((f) => ({ name: basename(f, ".css"), css: read(f) })),
    motion: list("src/motion").map((f) => ({ name: basename(f, ".css"), css: read(f) })),
    charts: list("src/charts").map((f) => ({ name: basename(f, ".css"), css: read(f) })),
    blocks: blockDirs()
      .filter((d) => existsSync(join(ROOT, d, "block.css")))
      .map((d) => ({ name: relative("blocks", d), css: read(`${d}/block.css`) })),
  };

  // One file per module, so an app can import only what it uses.
  for (const [group, files] of Object.entries(sources)) {
    if (group === "tokens" || group === "base") continue;
    for (const f of files) {
      const dest = group === "blocks" ? `blocks/${f.name}/block.css` : `${group}/${f.name}.css`;
      write(dest, compile(LAYERS + f.css, dest));
    }
  }

  // Bundles per layer and one for everything.
  const join_ = (files: { css: string }[]) => files.map((f) => f.css).join("\n");
  const bundles: Record<string, string> = {
    "tokens.css": join_(sources.tokens),
    "base.css": join_(sources.base),
    "core.css": read("src/base/core.css"),
    "components.css": join_(sources.components),
    "motion.css": join_(sources.motion),
    "charts.css": join_(sources.charts),
    "blocks.css": join_(sources.blocks),
  };
  for (const [file, css] of Object.entries(bundles)) write(file, compile(LAYERS + css, file));
  const all =
    LAYERS +
    Object.entries(bundles)
      .filter(([f]) => f !== "core.css")
      .map(([, css]) => css)
      .join("\n");
  write("perfectline-ui.css", compile(all, "perfectline-ui.css"));
  write("perfectline-ui.dev.css", compile(all, "perfectline-ui.dev.css", false));

  // Tailwind v4 adapter: theme mapping plus our layers (without our reset: Tailwind brings preflight).
  write("tailwind.css", tailwindCss());

  // perfectline.config.json: its JSON Schema (editor autocomplete) and the built-in defaults, in the same format.
  write("config.schema.json", read("src/config/config.schema.json"));
  write(
    "perfectline.config.default.json",
    read("src/tokens/perfectline.config.json").replace(/"\$schema": "[^"]*"/, '"$schema": "./config.schema.json"')
  );
  write("tokens.json", `${JSON.stringify(tokensJson(read("src/tokens/scale.css")), null, 2)}\n`);
  cpSync(join(ROOT, "fonts"), join(DIST, "fonts"), { recursive: true });
  cpSync(join(ROOT, "brand"), join(DIST, "brand"), { recursive: true });

  // Blocks: markup with icons inlined, the meta, and the CSS (already written above).
  const expandIcons = await loadIcons();
  for (const d of blockDirs()) {
    const rel = relative("blocks", d);
    write(`blocks/${rel}/block.html`, expandIcons(read(`${d}/block.html`)));
    write(`blocks/${rel}/meta.json`, read(`${d}/meta.json`));
  }

  // JS helpers: small, dependency-free ES modules.
  const js = list("src/js", ".ts").map((f) => join(ROOT, f));
  if (js.length) {
    const r = await Bun.build({
      entrypoints: js,
      root: join(ROOT, "src/js"),
      outdir: join(DIST, "js"),
      minify: true,
      target: "browser",
      format: "esm",
    });
    if (!r.success) throw new AggregateError(r.logs, "JS build failed");
  }

  // The guide for agents (AGENTS.md), the docs pages, a search index and the icons `pl-ui show/search/icon` read.
  writeAgentFiles(ROOT, DIST);

  // Registry and CLI, when present.
  if (existsSync(join(ROOT, "scripts/registry.ts"))) {
    const { buildRegistry } = (await import(join(ROOT, "scripts/registry.ts"))) as {
      buildRegistry: (dist: string) => Promise<void> | void;
    };
    await buildRegistry(DIST);
  }
  if (existsSync(join(ROOT, "src/cli/pl-ui.ts"))) {
    const r = await Bun.build({
      entrypoints: [join(ROOT, "src/cli/pl-ui.ts")],
      outdir: join(DIST, "cli"),
      target: "node",
      format: "esm",
      banner: "#!/usr/bin/env node",
    });
    if (!r.success) throw new AggregateError(r.logs, "CLI build failed");
  }
}

if (import.meta.main) {
  const t = performance.now();
  await build();
  console.log(`built dist/ in ${Math.round(performance.now() - t)} ms`);
}
