/**
 * The example pages: whole pages composed from blocks, in site/examples/<set>/. A set has an example.json (its
 * pages, the blocks each one is made of, and its routes), an optional example.css, and one <page>.html per page.
 * In that markup {{block:ID}} puts a block in as it ships and {{part:NAME}} puts in parts/NAME.html, for
 * headers and footers. Links are written the way an app would write them ("/courses"); the routes turn them into the frame of
 * the page that stands for them, so a set can be clicked through like a real site.
 */
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

export interface ExamplePage {
  id: string;
  title: string;
  description: string;
  /** The blocks the page uses or starts from, in page order. */
  blocks: string[];
  /** "/examples/learn/course/" */
  path: string;
  /** The page's own markup, with its {{…}} marks. */
  source: string;
}

export interface ExampleSet {
  id: string;
  title: string;
  description: string;
  path: string;
  pages: ExamplePage[];
  /** A path or pattern ("*" is one segment) → a page id, or null for a page the set doesn't have. */
  routes: Record<string, string | null>;
  css: string;
  parts: Record<string, string>;
}

type SetFile = Pick<ExampleSet, "title" | "description" | "routes"> & {
  pages: Pick<ExamplePage, "id" | "title" | "description" | "blocks">[];
};

const MARK = /\{\{(block|part):([a-z0-9-]+)\}\}/g;

function readSet(dir: string, id: string): ExampleSet {
  const text = (name: string) => readFileSync(join(dir, name), "utf8");
  const file = JSON.parse(text("example.json")) as SetFile;
  const path = `/examples/${id}/`;
  const parts = (existsSync(join(dir, "parts")) ? readdirSync(join(dir, "parts")) : [])
    .filter((f) => f.endsWith(".html"))
    .map((f) => [f.slice(0, -5), text(`parts/${f}`)]);
  return {
    ...file,
    id,
    path,
    css: existsSync(join(dir, "example.css")) ? text("example.css") : "",
    parts: Object.fromEntries(parts),
    pages: file.pages.map((p) => ({ ...p, path: `${path}${p.id}/`, source: text(`${p.id}.html`) })),
  };
}

export function readExamples(dir: string): ExampleSet[] {
  if (!existsSync(dir)) return [];
  return readdirSync(dir)
    .filter((id) => existsSync(join(dir, id, "example.json")))
    .sort()
    .map((id) => readSet(join(dir, id), id));
}

/** The page a path leads to: null when the set says it has none. The first pattern that fits wins. */
export function routeOf(set: Pick<ExampleSet, "id" | "routes">, path: string): string | null {
  for (const [pattern, page] of Object.entries(set.routes)) {
    const re = new RegExp(`^${pattern.replace(/[.+?^${}()|[\]\\]/g, "\\$&").replaceAll("*", "[^/]+")}$`);
    if (re.test(path)) return page;
  }
  throw new Error(`examples/${set.id}: no route for "${path}"`);
}

/** Points every root-relative link and form at the frame of the page its route names. */
function linkPages(set: ExampleSet, page: ExamplePage, html: string): string {
  return html.replace(/<(a|form)\b[^>]*>/g, (tag) =>
    tag.replace(/\b(href|action)="(\/[^"?#]*)(\?[^"#]*)?(#[^"]*)?"/, (_, attr, path, _query, hash = "") => {
      const to = routeOf(set, path);
      const current = to === page.id && !hash && !/aria-current/.test(tag) && set.routes[path] === to;
      return `${attr}="${to ? `${set.path}${to}/frame.html${hash}` : "#"}"${current && attr === "href" ? ' aria-current="page"' : ""}`;
    })
  );
}

/** The whole page: marks filled in, links rewritten. Icons are still marks. */
export function composePage(set: ExampleSet, page: ExamplePage, block: (id: string) => string): string {
  const fill = (html: string): string =>
    html.replace(MARK, (_, kind: string, name: string) => {
      if (kind === "block") return block(name).trim();
      const part = set.parts[name];
      if (part === undefined) throw new Error(`examples/${set.id}/${page.id}.html: no parts/${name}.html`);
      return fill(part).trim();
    });
  return linkPages(set, page, fill(page.source));
}

/** The markup to read and copy: headers and footers written out, a comment where a block goes in unchanged. */
export function pageSource(set: ExampleSet, page: ExamplePage): string {
  return page.source.replace(MARK, (_, kind: string, name: string) =>
    kind === "block" ? `<!-- ${name}, as it ships: npx pl-ui show ${name} --inline -->` : (set.parts[name] ?? "").trim()
  );
}
