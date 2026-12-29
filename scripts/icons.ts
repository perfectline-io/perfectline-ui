/**
 * Inlines icons into block markup: Lucide's lines (ISC licence) by name, Phosphor's solid ones (MIT licence)
 * as ph-NAME. Blocks write {{icon:NAME}} or {{icon:NAME EXTRA CLASSES}}; scripts/build.ts calls expandIcons()
 * on every block.html. The SVG wrapper is ours (src/cli/agent.ts), only the inner children come from the set.
 */
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { iconSvg as wrap } from "../src/cli/agent.ts";

const MODULES = join(import.meta.dir, "..", "node_modules");
const fileOf = (name: string) =>
  name.startsWith("ph-")
    ? join(MODULES, "@phosphor-icons/core/assets/fill", `${name.slice(3)}-fill.svg`)
    : join(MODULES, "lucide-static/icons", `${name}.svg`);
const NAME_RE = /^[a-z0-9-]+$/;
const PLACEHOLDER = /\{\{icon:([^}]+)\}\}/g;

/** One read per icon for the whole build. */
const cache = new Map<string, string>();

/** The children of an icon file's <svg>: no comment, no wrapper, whitespace between tags collapsed to one space. */
function innerSvg(name: string): string {
  const cached = cache.get(name);
  if (cached !== undefined) return cached;
  const path = fileOf(name);
  if (!existsSync(path)) throw new Error(`Unknown icon "${name}" in (no file)`);
  const text = readFileSync(path, "utf8");
  const open = text.indexOf(">", text.indexOf("<svg"));
  const close = text.lastIndexOf("</svg>");
  const inner = text
    .slice(open + 1, close)
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/\s+/g, " ")
    .trim();
  cache.set(name, inner);
  return inner;
}

export function iconSvg(name: string, extraClass?: string): string {
  if (!NAME_RE.test(name)) throw new Error(`Unknown icon "${name}" in (no file)`);
  return wrap(name, innerSvg(name), extraClass);
}

export function expandIcons(html: string, file?: string): string {
  const where = file ?? "(no file)";
  return html.replace(PLACEHOLDER, (_match, inner: string) => {
    const [name = "", ...rest] = inner.trim().split(/\s+/);
    try {
      return iconSvg(name, rest.length ? rest.join(" ") : undefined);
    } catch {
      throw new Error(`Unknown icon "${name}" in ${where}`);
    }
  });
}
