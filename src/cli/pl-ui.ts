/**
 * pl-ui: list, info and add for the PerfectLine registry (the shadcn-format one in dist/registry/).
 * scripts/build.ts bundles this file to dist/cli/pl-ui.js; package.json exposes it as `pl-ui`.
 * Node built-ins only: node:fs, node:path, node:util, fetch.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, isAbsolute, join, relative, resolve as resolvePath } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";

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

const USAGE = `pl-ui — install PerfectLine UI modules and blocks

Usage:
  pl-ui list [GROUP]          one line per registry item (GROUP: a type like "ui", or a block group)
  pl-ui info NAME             the item as JSON, without file contents
  pl-ui add NAME… [options]   write items and their dependencies into a project

Options:
  --dir PATH            project folder to add into (default: the current folder)
  --dry-run             print what would happen, write nothing
  --force               overwrite existing files that differ
  --registry DIR|URL   registry folder or URL (default: the registry next to the CLI)
  -h, --help            this help
`;

async function run(argv: string[]): Promise<number> {
  const { values, positionals } = parseArgs({
    args: argv,
    options: {
      dir: { type: "string" },
      "dry-run": { type: "boolean" },
      force: { type: "boolean" },
      registry: { type: "string" },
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
    return 0;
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
