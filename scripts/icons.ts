/**
 * Inlines Lucide icons (ISC license) into block markup. Blocks write {{icon:NAME}} or
 * {{icon:NAME EXTRA CLASSES}}; scripts/build.ts calls expandIcons() on every block.html.
 * The SVG wrapper is ours (1.5 stroke, aria-hidden), only the inner children come from Lucide.
 */
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

const ICONS_DIR = join(import.meta.dir, "..", "node_modules", "lucide-static", "icons");
const NAME_RE = /^[a-z0-9-]+$/;
const PLACEHOLDER = /\{\{icon:([^}]+)\}\}/g;

/** One read per icon for the whole build. */
const cache = new Map<string, string>();

/** The children of a Lucide file's <svg>: no comment, no wrapper, whitespace between tags collapsed to one space. */
function innerSvg(name: string): string {
  const cached = cache.get(name);
  if (cached !== undefined) return cached;
  const path = join(ICONS_DIR, `${name}.svg`);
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
  const cls = extraClass ? `icon ${extraClass}` : "icon";
  return `<svg class="${cls}" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${innerSvg(name)}</svg>`;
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
