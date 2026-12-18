/**
 * The shadcn-format registry: one JSON file per item plus an index, written into dist/registry/
 * from the built files, so `shadcn add <url>` works as well as our own pl-ui CLI.
 * scripts/build.ts calls buildRegistry(distDir) at the end of a build when this file exists.
 */
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const SCHEMA_ITEM = "https://ui.shadcn.com/schema/registry-item.json";
const SCHEMA_INDEX = "https://ui.shadcn.com/schema/registry.json";
const HOMEPAGE = "https://ethan-perfectline-ui-docs.dev.perfectline.io";

interface RegistryFile {
  path: string;
  type: "registry:file";
  target: string;
  content: string;
}

interface Item {
  $schema: string;
  name: string;
  type: string;
  title: string;
  description: string;
  registryDependencies: string[];
  files: RegistryFile[];
  meta?: { group?: string };
}

const read = (p: string) => readFileSync(p, "utf8");

/** Sentence case of a kebab-case name: "motion-reveal" -> "Motion reveal". */
const sentenceCase = (name: string) => name.charAt(0).toUpperCase() + name.slice(1).replaceAll("-", " ");

/** The names in a source file's first-line "requires: a, b" block comment, when it has one. */
function requiresOf(srcFile: string): string[] {
  if (!existsSync(srcFile)) return [];
  const firstLine = read(srcFile).split("\n", 1)[0] ?? "";
  const names = firstLine.match(/\/\*\s*requires:\s*([^*]+?)\s*\*\//)?.[1];
  return names
    ? names
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean)
    : [];
}

/** True when markup holds an inline icon: an element whose class list has "icon". */
export const usesIcons = (html: string) => /\bclass="(?:[^"]*\s)?icon(?:\s[^"]*)?"/.test(html);

export function buildRegistry(distDir: string): void {
  const root = join(distDir, "..");
  const items: Item[] = [];

  const file = (path: string, target: string): RegistryFile => ({
    path,
    type: "registry:file",
    target,
    content: read(join(distDir, path)),
  });

  items.push({
    $schema: SCHEMA_ITEM,
    name: "tokens",
    type: "registry:theme",
    title: sentenceCase("tokens"),
    description: "",
    registryDependencies: [],
    files: [file("tokens.css", "styles/perfectline/tokens.css")],
  });
  items.push({
    $schema: SCHEMA_ITEM,
    name: "base",
    type: "registry:style",
    title: sentenceCase("base"),
    description: "",
    registryDependencies: ["tokens"],
    files: [file("base.css", "styles/perfectline/base.css")],
  });

  // One item per built component, motion and charts file; the `requires:` comment adds dependencies.
  const each = (dir: string, make: (name: string) => Item) => {
    const d = join(distDir, dir);
    if (!existsSync(d)) return;
    for (const f of readdirSync(d).sort()) {
      if (!f.endsWith(".css")) continue;
      items.push(make(f.slice(0, -".css".length)));
    }
  };
  each("components", (name) => ({
    $schema: SCHEMA_ITEM,
    name,
    type: "registry:ui",
    title: sentenceCase(name),
    description: "",
    registryDependencies: [...new Set(["base", ...requiresOf(join(root, "src", "components", `${name}.css`))])],
    files: [file(`components/${name}.css`, `styles/perfectline/components/${name}.css`)],
  }));
  each("motion", (name) => ({
    $schema: SCHEMA_ITEM,
    name: `motion-${name}`,
    type: "registry:style",
    title: sentenceCase(`motion-${name}`),
    description: "",
    registryDependencies: ["base"],
    files: [file(`motion/${name}.css`, `styles/perfectline/motion/${name}.css`)],
  }));
  each("charts", (name) => ({
    $schema: SCHEMA_ITEM,
    name: `chart-${name}`,
    type: "registry:ui",
    title: sentenceCase(`chart-${name}`),
    description: "",
    // Chart files name other registry items in their `requires:` comment (chart-card, icon).
    registryDependencies: [...new Set(["base", ...requiresOf(join(root, "src", "charts", `${name}.css`))])],
    files: [file(`charts/${name}.css`, `styles/perfectline/charts/${name}.css`)],
  }));

  // One item per built block folder; title and description come from its meta.json.
  const blocksDir = join(distDir, "blocks");
  if (existsSync(blocksDir)) {
    for (const group of readdirSync(blocksDir).sort()) {
      const gdir = join(blocksDir, group);
      if (!statSync(gdir).isDirectory()) continue;
      for (const id of readdirSync(gdir).sort()) {
        const idir = join(gdir, id);
        if (!existsSync(join(idir, "meta.json"))) continue;
        const meta = JSON.parse(read(join(idir, "meta.json"))) as {
          title: string;
          description: string;
          uses: string[];
        };
        const files = [file(`blocks/${group}/${id}/block.html`, `perfectline/blocks/${id}.html`)];
        // Inlined Lucide icons need icon.css; the block's meta doesn't have to say so.
        const icons = usesIcons(files[0]!.content) ? ["icon"] : [];
        if (existsSync(join(idir, "block.css"))) {
          files.push(file(`blocks/${group}/${id}/block.css`, `styles/perfectline/blocks/${id}.css`));
        }
        items.push({
          $schema: SCHEMA_ITEM,
          name: id,
          type: "registry:block",
          title: meta.title,
          description: meta.description,
          registryDependencies: [...new Set(["base", ...meta.uses, ...icons])],
          files,
          meta: { group },
        });
      }
    }
  }

  const names = new Set(items.map((i) => i.name));
  if (names.size !== items.length) throw new Error("duplicate registry item names");
  for (const item of items) {
    for (const dep of item.registryDependencies) {
      if (!names.has(dep)) throw new Error(`${item.type} "${item.name}" depends on unknown registry item "${dep}"`);
    }
  }

  const regDir = join(distDir, "registry");
  mkdirSync(regDir, { recursive: true });
  for (const item of items) {
    writeFileSync(join(regDir, `${item.name}.json`), `${JSON.stringify(item, null, 2)}\n`);
  }
  const index = {
    $schema: SCHEMA_INDEX,
    name: "perfectline",
    homepage: HOMEPAGE,
    items: items
      .slice()
      .sort((a, b) => a.name.localeCompare(b.name))
      .map(({ files, ...rest }) => ({ ...rest, files: files.map(({ content: _content, ...f }) => f) })),
  };
  writeFileSync(join(regDir, "index.json"), `${JSON.stringify(index, null, 2)}\n`);
}
