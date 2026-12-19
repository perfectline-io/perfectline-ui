/**
 * Block CSS all lands in one bundle (dist/blocks.css, and the full perfectline-ui.css), so a rule in one block's
 * block.css applies on every page that loads the bundle. This finds the two ways that goes wrong:
 * - a selector with no class of the block's own: it restyles a package component (or every element) everywhere;
 * - one selector that two blocks style differently (in the same @media/@supports context): the later block
 *   silently wins in the bundle, while each block looks right alone. Identical copies are allowed.
 */
import { readFileSync } from "node:fs";
import { transform } from "lightningcss";
import { stripComments } from "./rules.ts";

/** Class names in a stylesheet or selector (rough: any `.name` outside url()). */
export function classesIn(css: string): Set<string> {
  const text = stripComments(css).replace(/url\([^)]*\)/g, "");
  return new Set([...text.matchAll(/\.(-?[_a-zA-Z][\w-]*)/g)].map((m) => m[1] as string));
}

/** Remove :not(…) with its contents: classes there exclude, they don't scope. (:has(.own) does scope: the rule
 *  only applies where the block's own markup is.) */
function dropFilters(selector: string): string {
  let out = selector;
  for (;;) {
    const m = /:not\(/.exec(out);
    if (!m) return out;
    let depth = 0;
    let end = m.index + m[0].length - 1;
    for (; end < out.length; end++) {
      if (out[end] === "(") depth++;
      if (out[end] === ")" && --depth === 0) break;
    }
    out = out.slice(0, m.index) + out.slice(end + 1);
  }
}

/** Split a selector list at commas outside parentheses. */
function splitList(s: string): string[] {
  const out: string[] = [];
  let depth = 0;
  let cur = "";
  for (const ch of s) {
    if (ch === "(") depth++;
    if (ch === ")") depth--;
    if (depth === 0 && ch === ",") {
      out.push(cur.trim());
      cur = "";
    } else cur += ch;
  }
  out.push(cur.trim());
  return out;
}

export interface FlatRule {
  /** The @media/@supports/@layer preludes around the rule, joined. */
  context: string;
  selector: string;
  body: string;
}

/** Every style rule of a stylesheet, nesting lowered, one entry per selector in a list. Keyframes are skipped. */
export function flatRules(css: string): FlatRule[] {
  const flat = transform({
    filename: "block.css",
    code: Buffer.from(css),
    minify: true,
    targets: { chrome: 100 << 16 },
  }).code.toString();
  const rules: FlatRule[] = [];
  const stack: string[] = [];
  let i = 0;
  while (i < flat.length) {
    if (flat[i] === "}") {
      stack.pop();
      i++;
      continue;
    }
    const open = flat.indexOf("{", i);
    if (open < 0) break;
    const prelude = flat.slice(i, open).replace(/^[;\s]+/, "");
    if (prelude.startsWith("@")) {
      stack.push(prelude);
      i = open + 1;
      continue;
    }
    const close = flat.indexOf("}", open);
    const inKeyframes = stack.some((p) => /^@(-webkit-)?keyframes/.test(p));
    if (!inKeyframes) {
      const context = stack.filter((p) => !p.startsWith("@layer")).join(" ");
      for (const selector of splitList(prelude)) rules.push({ context, selector, body: flat.slice(open + 1, close) });
    }
    i = close + 1;
  }
  return rules;
}

export interface BlockClassReport {
  /** "group/id: selector" for a selector with no class of the block's own. */
  unscoped: string[];
  /** "selector [context]: group/a, group/b" where blocks give one selector different declarations. */
  conflicts: string[];
}

/** blocks: [id, path to block.css]; packageClasses: every class in src/base, components, motion and charts. */
export function blockClassReport(blocks: [string, string][], packageClasses: Set<string>): BlockClassReport {
  const unscoped: string[] = [];
  const bySelector = new Map<string, Map<string, string>>(); // "context|selector" -> block -> body
  for (const [id, path] of blocks) {
    for (const r of flatRules(readFileSync(path, "utf8"))) {
      const own = [...classesIn(dropFilters(r.selector))].filter((c) => !packageClasses.has(c));
      if (own.length === 0) {
        unscoped.push(`${id}: ${r.selector}`);
        continue;
      }
      const key = `${r.context}|${r.selector}`;
      const per = bySelector.get(key) ?? new Map<string, string>();
      // One block may write the same selector twice; join its bodies in order.
      per.set(id, per.has(id) ? `${per.get(id)};${r.body}` : r.body);
      bySelector.set(key, per);
    }
  }
  const conflicts: string[] = [];
  for (const [key, per] of bySelector) {
    if (per.size < 2 || new Set(per.values()).size < 2) continue;
    const [context, selector] = key.split("|");
    conflicts.push(`${selector}${context ? ` [${context}]` : ""}: ${[...per.keys()].sort().join(", ")}`);
  }
  return { unscoped: [...new Set(unscoped)].sort(), conflicts: conflicts.sort() };
}
