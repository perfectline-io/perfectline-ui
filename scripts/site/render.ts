/**
 * Markdown and code rendering for the docs site (scripts/site.ts). A docs page is front matter plus Markdown;
 * ```html preview``` fences become a live example with its code below, every other fence becomes a code block,
 * and the prose between them renders inside `.prose`. Headings get ids, and the h2/h3 ones feed "On this page".
 */
import { Marked, type Token, type Tokens } from "marked";
import { expandIcons } from "../icons.ts";
import { uniqueIds } from "../unique-ids.ts";

export const esc = (s: string) =>
  s.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");

export interface FrontMatter {
  title: string;
  description: string;
  module: string;
  order: number;
}

export function frontMatter(md: string): { fm: FrontMatter; body: string } {
  const m = /^---\n([\s\S]*?)\n---\n/.exec(md);
  const field = (k: string) => m?.[1]?.match(new RegExp(`^${k}:\\s*(.*)$`, "m"))?.[1]?.trim() ?? "";
  return {
    fm: {
      title: field("title"),
      description: field("description"),
      module: field("module"),
      order: Number(field("order") || 99),
    },
    body: m ? md.slice(m[0].length) : md,
  };
}

export function slugify(s: string): string {
  return (
    s
      .toLowerCase()
      .replace(/<[^>]+>/g, "")
      .replace(/&[a-z]+;/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "") || "section"
  );
}

/** Highlights markup: comments, tag names, attribute names and values. Text stays as it is. */
function highlightMarkup(src: string): string {
  let out = "";
  const re = /<!--[\s\S]*?-->|<\/?[a-zA-Z][\w:-]*(?:\s+[^\s=>/"']+(?:\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+))?)*\s*\/?>/g;
  let last = 0;
  for (const m of src.matchAll(re)) {
    out += esc(src.slice(last, m.index));
    const tag = m[0];
    if (tag.startsWith("<!--")) out += `<span class="tok-comment">${esc(tag)}</span>`;
    else {
      const head = /^(<\/?)([a-zA-Z][\w:-]*)/.exec(tag);
      const open = head?.[1] ?? "<";
      const name = head?.[2] ?? "";
      let rest = tag.slice(open.length + name.length);
      const close = /\s*\/?>$/.exec(rest)?.[0] ?? ">";
      rest = rest.slice(0, rest.length - close.length);
      const attrs = rest.replace(
        /([^\s=]+)(\s*=\s*)?("[^"]*"|'[^']*'|[^\s>]+)?/g,
        (_a, n: string, eq: string | undefined, v: string | undefined) =>
          `<span class="tok-attr">${esc(n)}</span>${eq ? `<span class="tok-punct">${esc(eq)}</span>` : ""}${v ? `<span class="tok-string">${esc(v)}</span>` : ""}`
      );
      out += `<span class="tok-punct">${esc(open)}</span><span class="tok-tag">${esc(name)}</span>${attrs}<span class="tok-punct">${esc(close)}</span>`;
    }
    last = (m.index ?? 0) + tag.length;
  }
  return out + esc(src.slice(last));
}

const ICON_SVG = /(<svg class="icon[^"]*")([\s\S]*?)(<\/svg>)/g;

/**
 * Markup for a code block: highlighted, with each inlined icon's long SVG body folded into a hidden span shown
 * as "…". The copy button reads the <pre>'s textContent, which still holds the whole SVG, so a copy works as is.
 */
export function codeHtml(src: string, lang = "html"): string {
  const text = src.replace(/\n+$/, "");
  if (lang !== "html") return esc(text);
  let out = "";
  let last = 0;
  for (const m of text.matchAll(ICON_SVG)) {
    out += highlightMarkup(text.slice(last, m.index));
    out += `${highlightMarkup(`${m[1]}>`).replace(/<span class="tok-punct">&gt;<\/span>$/, "")}<span class="site-fold">${esc(m[2] ?? "")}</span>${highlightMarkup(m[3] ?? "")}`;
    last = (m.index ?? 0) + m[0].length;
  }
  return out + highlightMarkup(text.slice(last));
}

export function codeBlock(src: string, opts: { lang?: string; title?: string; prompt?: boolean } = {}): string {
  const lang = opts.lang ?? "html";
  const copy = `<button class="code-copy" type="button" data-copy aria-label="Copy code">{{icon:copy}}{{icon:check}}</button>`;
  const header = opts.title
    ? `<figcaption class="code-header"><span class="code-title">${esc(opts.title)}</span>${copy}</figcaption>`
    : copy;
  const body = opts.prompt
    ? src
        .trim()
        .split("\n")
        .map((l) => `<span class="line line-prompt">${esc(l)}</span>`)
        .join("\n")
    : codeHtml(src, lang);
  return `<figure class="code-block site-code" data-theme="dark">${header}<pre tabindex="0" aria-label="${esc(opts.title ?? `${lang} code`)}"><code>${body}</code></pre></figure>`;
}

export interface Heading {
  depth: number;
  id: string;
  text: string;
}

export interface Rendered {
  html: string;
  headings: Heading[];
  examples: number;
}

/**
 * Renders a docs page's Markdown body. `kind` decides the example frame (motion examples get a Replay button);
 * `file` is named in errors for unknown icons.
 */
export function renderDoc(body: string, file: string, kind: string, idPrefix: string): Rendered {
  const headings: Heading[] = [];
  const used = new Set<string>();
  // A table's region is named after the heading above it ("Classes"), so a screen reader can tell them apart.
  let lastHeading = "";
  const md = new Marked({ gfm: true });
  md.use({
    renderer: {
      heading(this: { parser: { parseInline(t: Token[]): string } }, t: Tokens.Heading) {
        const inner = this.parser.parseInline(t.tokens);
        let id = slugify(inner);
        while (used.has(id)) id = `${id}-x`;
        used.add(id);
        const text = inner.replace(/<[^>]+>/g, "");
        lastHeading = text;
        if (t.depth === 2 || t.depth === 3) headings.push({ depth: t.depth, id, text });
        return `<h${t.depth} id="${id}">${inner}</h${t.depth}>\n`;
      },
      code(t: Tokens.Code) {
        const lang = (t.lang ?? "").split(/\s+/)[0] || "text";
        return codeBlock(t.text, { lang });
      },
      table(this: { parser: { parseInline(t: Token[]): string } }, t: Tokens.Table) {
        const cell = (c: Tokens.TableCell) => this.parser.parseInline(c.tokens);
        const head = `<tr>${t.header.map((c) => `<th>${cell(c)}</th>`).join("")}</tr>`;
        const rows = t.rows.map((r) => `<tr>${r.map((c) => `<td>${cell(c)}</td>`).join("")}</tr>`).join("\n");
        return `<div class="table-wrap site-table" tabindex="0" role="region" aria-label="${(lastHeading || "Table").replaceAll('"', "&quot;")}"><table class="table table-compact"><thead>${head}</thead><tbody>${rows}</tbody></table></div>\n`;
      },
    },
  });
  const tokens = md.lexer(body);
  const parts: string[] = [];
  let buffer: Token[] = [];
  let examples = 0;
  const flush = () => {
    if (!buffer.length) return;
    const list = Object.assign(buffer, { links: tokens.links });
    const html = md.parser(list).trim();
    if (html) parts.push(`<div class="prose site-prose">${html}</div>`);
    buffer = [];
  };
  for (const t of tokens) {
    if (t.type === "code" && /^html\s+preview\b/.test((t as Tokens.Code).lang ?? "")) {
      flush();
      const src = (t as Tokens.Code).text;
      const expanded = expandIcons(src, file);
      const live = uniqueIds(expanded, `-${idPrefix}${examples}`);
      const stage =
        kind === "motion"
          ? `<div class="site-preview site-motion"><button class="btn btn-sm site-replay" type="button">{{icon:rotate-ccw}}Replay</button><div class="site-stage">${live}</div></div>`
          : `<div class="site-preview">${live}</div>`;
      parts.push(`<div class="site-example">${stage}${codeBlock(expanded)}</div>`);
      examples++;
    } else buffer.push(t);
  }
  flush();
  return { html: parts.join("\n"), headings, examples };
}
