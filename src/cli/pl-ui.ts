/**
 * pl-ui: list, info and add for the PerfectLine registry (the shadcn-format one in dist/registry/); theme,
 * which turns a project's perfectline.config.json into styles/perfectline/theme.css; and show, search, icon
 * and check (src/cli/agent.ts), which let a person or an agent build pages without browsing the package.
 * scripts/build.ts bundles this file to dist/cli/pl-ui.js; package.json exposes it as `pl-ui`.
 * Node built-ins only: node:fs, node:path, node:util, fetch.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, isAbsolute, join, relative, resolve as resolvePath } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import { ConfigError, formatWarning, generateTheme, SCHEMA_PATH } from "../config/index.ts";
import { check, findIcons, iconSvg, inlineIconsInFiles, loadIcons, search, show } from "./agent.ts";

interface RegistryFile {
  path: string;
  type: string;
  target: string;
  content?: string;
}

interface Item {
  name: string;
  type: string;
  title: string;
  description: string;
  registryDependencies: string[];
  files: RegistryFile[];
  meta?: { group?: string };
}

interface Index {
  name: string;
  homepage: string;
  items: Item[];
}

/** Where items come from: a folder on disk, or a URL served over http(s). */
export type Registry = { kind: "dir"; dir: string } | { kind: "url"; url: URL };

export function parseRegistry(value: string): Registry {
  if (/^https?:\/\//i.test(value)) {
    const url = new URL(value);
    if (!url.pathname.endsWith("/")) url.pathname += "/";
    return { kind: "url", url };
  }
  return { kind: "dir", dir: resolvePath(value) };
}

export async function loadIndex(registry: Registry): Promise<Index> {
  if (registry.kind === "url") {
    const res = await fetch(new URL("index.json", registry.url));
    if (!res.ok) throw new Error(`could not fetch index.json from ${registry.url} (${res.status})`);
    return (await res.json()) as Index;
  }
  const p = join(registry.dir, "index.json");
  if (!existsSync(p)) throw new Error(`no registry index at ${p}`);
  return JSON.parse(readFileSync(p, "utf8")) as Index;
}

async function loadItem(registry: Registry, name: string): Promise<Item> {
  // Names become file names and URL paths, so only registry-style names are accepted.
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(name)) throw new Error(`invalid item name "${name}"`);
  if (registry.kind === "url") {
    const res = await fetch(new URL(`${name}.json`, registry.url));
    if (!res.ok) throw new Error(`could not fetch ${name}.json (${res.status})`);
    return (await res.json()) as Item;
  }
  const p = join(registry.dir, `${name}.json`);
  if (!existsSync(p)) throw new Error(`unknown registry item "${name}"`);
  return JSON.parse(readFileSync(p, "utf8")) as Item;
}

/** The named items plus everything they depend on, each item once, dependencies before dependants. */
export async function resolve(registry: Registry, names: string[]): Promise<Item[]> {
  const order: Item[] = [];
  const seen = new Set<string>();
  const visit = async (name: string): Promise<void> => {
    if (seen.has(name)) return;
    seen.add(name);
    const item = await loadItem(registry, name);
    for (const dep of item.registryDependencies) await visit(dep);
    order.push(item);
  };
  for (const name of names) await visit(name);
  return order;
}

export interface AddOptions {
  dir?: string | undefined;
  dryRun?: boolean | undefined;
  force?: boolean | undefined;
  log?: ((line: string) => void) | undefined;
}

export interface AddResult {
  written: string[];
  skipped: string[];
  conflicts: string[];
}

export async function add(registry: Registry, names: string[], options: AddOptions = {}): Promise<AddResult> {
  const log = options.log ?? ((line: string) => console.log(line));
  const dir = resolvePath(options.dir ?? ".");
  const result: AddResult = { written: [], skipped: [], conflicts: [] };
  const items = await resolve(registry, names);
  // A registry can come from any URL: every target must land inside the project folder. Check all
  // of them before writing anything, so a bad item never leaves a half-done install behind.
  for (const item of items) {
    for (const file of item.files) {
      if (file.content === undefined) throw new Error(`registry item "${item.name}" has no content for "${file.path}"`);
      const rel = relative(dir, resolvePath(dir, file.target));
      if (isAbsolute(file.target) || rel === "" || rel.startsWith("..") || isAbsolute(rel)) {
        throw new Error(`registry item "${item.name}" has a target outside the project: "${file.target}"`);
      }
    }
  }
  for (const item of items) {
    for (const file of item.files) {
      if (file.content === undefined) continue;
      const target = resolvePath(dir, file.target);
      const shown = relative(dir, target);
      const existed = existsSync(target);
      if (existed && readFileSync(target, "utf8") === file.content) {
        result.skipped.push(target);
        log(`skip    ${shown} (already identical)`);
      } else if (existed && !options.force) {
        result.conflicts.push(target);
        log(`conflict ${shown} (exists with different content; use --force to overwrite)`);
      } else {
        if (!options.dryRun) {
          mkdirSync(dirname(target), { recursive: true });
          writeFileSync(target, file.content);
        }
        result.written.push(target);
        log(`${options.dryRun ? "would write" : "write  "} ${shown}${existed ? " (overwrite)" : ""}`);
      }
    }
  }
  log(`${result.written.length} written, ${result.skipped.length} skipped, ${result.conflicts.length} conflicts`);
  return result;
}

export const CONFIG_FILE = "perfectline.config.json";
export const THEME_OUT = "styles/perfectline/theme.css";

export interface ThemeOptions {
  dir?: string | undefined;
  config?: string | undefined;
  out?: string | undefined;
  strict?: boolean | undefined;
  log?: ((line: string) => void) | undefined;
}

/**
 * Writes theme.css from the config and prints the checks' warnings. Returns the exit code: 1 when the config
 * can't be read, or with --strict when a check fails (theme.css is written either way, so the page still works).
 */
export function theme(options: ThemeOptions = {}): number {
  const log = options.log ?? ((line: string) => console.log(line));
  const dir = resolvePath(options.dir ?? ".");
  const configPath = resolvePath(dir, options.config ?? CONFIG_FILE);
  const outPath = resolvePath(dir, options.out ?? THEME_OUT);
  if (!existsSync(configPath)) {
    log(`no ${relative(dir, configPath) || configPath}; \`pl-ui theme --init\` writes a starter config`);
    return 1;
  }
  let user: unknown;
  try {
    user = JSON.parse(readFileSync(configPath, "utf8"));
  } catch (e) {
    log(`${relative(dir, configPath)}: not valid JSON (${(e as Error).message})`);
    return 1;
  }
  let generated: ReturnType<typeof generateTheme>;
  try {
    generated = generateTheme(user, relative(dir, configPath) || CONFIG_FILE);
  } catch (e) {
    if (!(e instanceof ConfigError)) throw e;
    log(`${relative(dir, configPath)} has ${e.problems.length} problem(s):`);
    for (const p of e.problems) log(`  ${p}`);
    return 1;
  }
  mkdirSync(dirname(outPath), { recursive: true });
  writeFileSync(outPath, generated.css);
  const themes = generated.resolved.themes.map((t) => t.name).join(", ");
  log(`write   ${relative(dir, outPath)} (themes ${themes}; load it after the package's CSS)`);
  if (generated.warnings.length) {
    log(`${generated.warnings.length} check(s) failed:`);
    for (const w of generated.warnings) log(`  ${formatWarning(w)}`);
    return options.strict ? 1 : 0;
  }
  log("checks passed: text contrast, accent, status colours and chart palette");
  return 0;
}

/** A starter config: the $schema line (editor autocomplete) and the fields most projects change. */
export function initConfig(dir = "."): string {
  const path = resolvePath(dir, CONFIG_FILE);
  if (existsSync(path)) throw new Error(`${CONFIG_FILE} already exists`);
  const starter = { $schema: SCHEMA_PATH, accent: "iris", themes: ["light", "dark", "dim"], radius: "sharp" };
  writeFileSync(path, `${JSON.stringify(starter, null, 2)}\n`);
  return path;
}

const USAGE = `pl-ui — build pages with PerfectLine UI: show and find its parts, check pages, install and theme

Usage:
  pl-ui show NAME [--inline]  a block's markup, or a component's, motion's, chart's or guide's docs page
                              (icons print as {{icon:NAME}}; --inline puts the SVGs in)
  pl-ui search WORDS…         components and blocks that match, best first
  pl-ui check FILE…           problems in your pages: unknown classes, colour values, missing stylesheet,
                              unnamed icon buttons, images without alt, duplicate ids (silent when clean)
  pl-ui icon NAME…            Lucide icons as inline SVG (--inline FILE… swaps {{icon:NAME}} in files,
                              --find WORD lists names)
  pl-ui list [GROUP]          one line per registry item (GROUP: a type like "ui", or a block group)
  pl-ui info NAME             the item as JSON, without file contents
  pl-ui add NAME… [options]   write items and their dependencies into a project
                              (and theme.css, when the project has a perfectline.config.json)
  pl-ui theme [options]       write styles/perfectline/theme.css from perfectline.config.json and check it

Options:
  --dir PATH            project folder (default: the current folder)
  --dry-run             add: print what would happen, write nothing
  --force               add: overwrite existing files that differ
  --registry DIR|URL    add: registry folder or URL (default: the registry next to the CLI)
  --config PATH         theme: the config file (default: perfectline.config.json)
  --out PATH            theme: where theme.css goes (default: styles/perfectline/theme.css)
  --strict              theme: exit 1 when a check fails (contrast, accent, chart palette)
  --init                theme: write a starter perfectline.config.json first
  --inline              show: icons as SVG; icon: swap {{icon:NAME}} in the given files
  --bundled             check: pages a bundler built (Vite, Astro, Next.js), whose stylesheet has another name
  --find WORD           icon: list icon names containing WORD
  -h, --help            this help

Agents: read node_modules/@perfectline-io/ui/dist/AGENTS.md first.
`;

async function run(argv: string[]): Promise<number> {
  const { values, positionals } = parseArgs({
    args: argv,
    options: {
      dir: { type: "string" },
      "dry-run": { type: "boolean" },
      force: { type: "boolean" },
      registry: { type: "string" },
      config: { type: "string" },
      out: { type: "string" },
      strict: { type: "boolean" },
      init: { type: "boolean" },
      inline: { type: "boolean" },
      bundled: { type: "boolean" },
      find: { type: "string" },
      help: { type: "boolean", short: "h" },
    },
    allowPositionals: true,
  });
  if (values.help) {
    console.log(USAGE);
    return 0;
  }
  const [command, ...rest] = positionals;
  if (!command) {
    console.error(USAGE);
    return 1;
  }
  const registry = parseRegistry(values.registry ?? fileURLToPath(new URL("../registry/", import.meta.url)));
  // The package's dist/ (this file is dist/cli/pl-ui.js); PL_UI_DIST points elsewhere, for tests.
  const dist = process.env.PL_UI_DIST ?? fileURLToPath(new URL("../", import.meta.url));

  if (command === "show") {
    if (rest.length !== 1 || rest[0] === undefined) {
      console.error("show needs exactly one name; `pl-ui search WORDS` finds names");
      return 1;
    }
    const text = show(dist, rest[0], { inline: values.inline });
    if (text === null) {
      const near = search(dist, rest[0].replace(/[-/]/g, " ")).slice(0, 5);
      console.error(
        `nothing called "${rest[0]}"${near.length ? `; close: ${near.map((e) => e.name).join(", ")}` : ""}`
      );
      return 1;
    }
    process.stdout.write(text);
    return 0;
  }
  if (command === "search") {
    const found = search(dist, rest.join(" ")).slice(0, 20);
    if (!found.length) {
      console.error("nothing matches; try fewer or other words");
      return 1;
    }
    const width = Math.max(...found.map((e) => e.name.length));
    for (const e of found) console.log(`${e.name.padEnd(width)}  ${e.kind.padEnd(16)}  ${e.title}`);
    return 0;
  }
  if (command === "check") {
    if (rest.length === 0) {
      console.error("check needs at least one file");
      return 1;
    }
    const problems = check(dist, rest, { bundled: values.bundled });
    for (const p of problems) console.log(`${p.file}:${p.line}: ${p.message}`);
    if (problems.length) {
      const files = new Set(problems.map((p) => p.file)).size;
      console.log(`${problems.length} problem(s) in ${files} file(s)`);
      return 1;
    }
    return 0;
  }
  if (command === "icon") {
    if (values.find !== undefined) {
      console.log(findIcons(dist, values.find).join("\n"));
      return 0;
    }
    if (rest.length === 0) {
      console.error("icon needs names (or --inline FILE…, or --find WORD)");
      return 1;
    }
    if (values.inline) {
      let failed = false;
      for (const r of inlineIconsInFiles(dist, rest)) {
        console.log(
          `${r.file}: ${r.count} icon(s) inlined${r.unknown.length ? `; unknown: ${r.unknown.join(", ")}` : ""}`
        );
        if (r.unknown.length) failed = true;
      }
      return failed ? 1 : 0;
    }
    const icons = loadIcons(dist);
    for (const name of rest) {
      const inner = icons[name];
      if (inner === undefined) {
        const near = findIcons(dist, name.split("-")[0] ?? name).slice(0, 8);
        console.error(`no icon "${name}"${near.length ? `; close: ${near.join(", ")}` : ""}`);
        return 1;
      }
      console.log(iconSvg(name, inner));
    }
    return 0;
  }

  if (command === "list") {
    const index = await loadIndex(registry);
    const group = rest[0];
    for (const item of index.items) {
      if (group && item.type.replace(/^registry:/, "") !== group && item.meta?.group !== group) continue;
      console.log(`${item.name}\t${item.type}\t${item.title}`);
    }
    return 0;
  }
  if (command === "info") {
    const name = rest[0];
    if (rest.length !== 1 || name === undefined) {
      console.error("info needs exactly one name");
      return 1;
    }
    const item = await loadItem(registry, name);
    const withoutContent = { ...item, files: item.files.map(({ content: _content, ...f }) => f) };
    console.log(JSON.stringify(withoutContent, null, 2));
    return 0;
  }
  if (command === "add") {
    if (rest.length === 0) {
      console.error("add needs at least one name");
      return 1;
    }
    await add(registry, rest, { dir: values.dir, dryRun: values["dry-run"], force: values.force });
    // A project with a config gets its theme.css with every add, so new pieces and the theme stay in step.
    if (!values["dry-run"] && existsSync(resolvePath(values.dir ?? ".", values.config ?? CONFIG_FILE))) {
      return theme({ dir: values.dir, config: values.config, out: values.out, strict: values.strict });
    }
    return 0;
  }
  if (command === "theme") {
    if (values.init) console.log(`write   ${relative(process.cwd(), initConfig(values.dir ?? "."))}`);
    return theme({ dir: values.dir, config: values.config, out: values.out, strict: values.strict });
  }
  console.error(`unknown command "${command}"; run pl-ui --help`);
  return 1;
}

if (import.meta.main) {
  try {
    process.exit(await run(process.argv.slice(2)));
  } catch (e) {
    console.error((e as Error).message);
    process.exit(1);
  }
}
