/** Colours as a config gives them: #rgb, #rrggbb, rgb(), hsl() and oklch(), in modern or comma syntax. */
import { fromRgb, type Rgb } from "../tokens/color-math.ts";
import type { Oklch } from "../tokens/colors.ts";

/** A colour as written (kept for the CSS, so a brand hex stays exact) and in OKLCH (for the checks). */
export interface Color {
  css: string;
  oklch: Oklch;
}

const num = (s: string | undefined, percentOf = 1): number | null => {
  if (s === undefined) return null;
  const m = /^(-?\d*\.?\d+)(%|deg)?$/.exec(s.trim());
  if (!m) return null;
  const v = Number(m[1]);
  return m[2] === "%" ? (v / 100) * percentOf : v;
};

function hslToRgb(h: number, s: number, l: number): Rgb {
  const k = (n: number) => (n + h / 30) % 12;
  const a = s * Math.min(l, 1 - l);
  const f = (n: number) => l - a * Math.max(-1, Math.min(k(n) - 3, 9 - k(n), 1));
  return [f(0), f(8), f(4)];
}

/** OKLCH of a colour string, or null when it isn't one of the supported forms. Alpha is ignored. */
export function parseColor(input: string): Oklch | null {
  const s = input.trim().toLowerCase();
  const hex = /^#([0-9a-f]{3}|[0-9a-f]{6})$/.exec(s)?.[1];
  if (hex) {
    const full = hex.length === 3 ? [...hex].map((ch) => ch + ch).join("") : hex;
    const rgb = [0, 2, 4].map((i) => Number.parseInt(full.slice(i, i + 2), 16) / 255) as unknown as Rgb;
    return fromRgb(rgb);
  }
  const fn = /^(rgba?|hsla?|oklch)\(([^()]*)\)$/.exec(s);
  if (!fn) return null;
  const [, name, body = ""] = fn;
  const parts = body
    .split("/")[0]
    ?.trim()
    .split(/[\s,]+/)
    .filter(Boolean);
  if (parts?.length !== 3) return null;
  const [p0, p1, p2] = parts;
  if (name?.startsWith("rgb")) {
    const v = [p0, p1, p2].map((p) => num(p, 255));
    if (v.some((x) => x === null || x < 0 || x > 255)) return null;
    return fromRgb(v.map((x) => (x as number) / 255) as unknown as Rgb);
  }
  if (name?.startsWith("hsl")) {
    const h = num(p0);
    const sat = num(p1, 1);
    const light = num(p2, 1);
    if (h === null || sat === null || light === null || sat < 0 || sat > 1 || light < 0 || light > 1) return null;
    return fromRgb(hslToRgb(((h % 360) + 360) % 360, sat, light));
  }
  // oklch(L C H): L as a percentage or 0..1, C as a number or a percentage of 0.4, H in degrees.
  const lRaw = p0 ?? "";
  const lNum = num(lRaw.replace(/%$/, ""));
  const l = lNum === null ? null : lRaw.endsWith("%") ? lNum : lNum * 100;
  const c = num(p1, 0.4);
  const h = num(p2);
  if (l === null || c === null || h === null || l < 0 || l > 100 || c < 0) return null;
  return [l, c, ((h % 360) + 360) % 360];
}

/** Rounds an OKLCH colour for CSS: lightness to 0.1%, chroma to 0.001, hue to 0.1 degree. */
export function roundOklch([l, c, h]: Oklch): Oklch {
  return [Math.round(l * 10) / 10, Math.round(c * 1000) / 1000, Math.round(h * 10) / 10];
}
