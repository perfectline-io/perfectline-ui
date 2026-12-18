/**
 * Reads the declarations (custom properties and the rest) out of a stylesheet, keyed by where they sit ("@layer theme > :root"), so two
 * stylesheets can be compared by what they declare rather than by their text. Selector lists and attribute
 * quotes are normalised, so minified and readable CSS compare equal. Blocks with the same key are merged
 * (a later declaration wins, as in the cascade).
 */
export type PropMap = Record<string, Record<string, string>>;

const norm = (prelude: string) =>
  prelude
    .replace(/\s+/g, " ")
    .replace(/\s*([,>()])\s*/g, "$1")
    .replace(/\[([\w-]+)="([\w-]+)"\]/g, "[$1=$2]")
    .replace(/:\s+/g, ":")
    .trim();

export function propsByRule(css: string): PropMap {
  const out: PropMap = {};
  const stack: string[] = [];
  let buf = "";
  let quote = "";
  const flushDecl = () => {
    const text = buf.trim();
    buf = "";
    const i = text.indexOf(":");
    if (i < 0 || stack.length === 0) return;
    const key = stack.join(" > ");
    out[key] ??= {};
    out[key][text.slice(0, i).trim()] = text.slice(i + 1).trim();
  };
  for (let i = 0; i < css.length; i++) {
    const ch = css[i] as string;
    if (quote) {
      buf += ch;
      if (ch === quote && css[i - 1] !== "\\") quote = "";
      continue;
    }
    if (ch === '"' || ch === "'") {
      quote = ch;
      buf += ch;
    } else if (ch === "/" && css[i + 1] === "*") {
      const end = css.indexOf("*/", i + 2);
      i = end < 0 ? css.length : end + 1;
    } else if (ch === "{") {
      stack.push(norm(buf));
      buf = "";
    } else if (ch === "}") {
      flushDecl();
      stack.pop();
    } else if (ch === ";") {
      flushDecl();
    } else {
      buf += ch;
    }
  }
  return out;
}
