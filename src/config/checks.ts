/**
 * The checks `pl-ui theme` runs on a resolved config, the same rules the unit tests hold the built-in themes
 * to: text contrast at least AA, readable fills, a usable accent, and a chart palette whose neighbours stay
 * apart, also for colour-blind readers. Each failure says by how much and gives the nearest passing value.
 */
import { contrast, maxChroma, mixOklab, over, type Rgb, toHex, toRgb } from "../tokens/color-math.ts";
import { type ACCENTS, type ColorRole, css, type Oklch } from "../tokens/colors.ts";
import { MIXES } from "../tokens/theme-css.ts";
import { roundOklch } from "./color.ts";
import { CHART_RULES, markProblems, separation } from "./palette.ts";
import { contentFor, type ResolvedConfig, type ResolvedTheme, STATUS_ROLES, type StatusRole } from "./resolve.ts";

export const AA = 4.5;
export const UI = 3;

/** The ink tints (base-content at this alpha) that components lay over a background and put text on:
 *  footer 2.5% (card and dialog footers, table heads, frames), hover 5% (hovered rows, code), selected 8%
 *  (selected rows, current links, segmented fills), pressed 11%. */
export const TEXT_TINTS = { footer: 0.025, hover: 0.05, selected: 0.08, pressed: 0.11 } as const;
export type TextTint = keyof typeof TEXT_TINTS;
/** Where subtle text may sit besides the plain backgrounds: footers everywhere, hover on the page and on cards.
 *  On selected and pressed fills components use muted instead. */
export const SUBTLE_TINTS: readonly (readonly [ColorRole, TextTint])[] = [
  ["base-100", "footer"],
  ["base-200", "footer"],
  ["surface", "footer"],
  ["base-100", "hover"],
  ["surface", "hover"],
];

export interface Warning {
  theme: string;
  /** What failed, e.g. "muted text" or "chart series 1 and 2". */
  subject: string;
  /** The measured value and the bar it must reach. */
  value: string;
  need: string;
  /** The nearest passing value of the colour to change, when one exists. */
  fix?: string;
}

const ratio = (a: Oklch, b: Oklch) => contrast(toRgb(a), toRgb(b));
const onSoft = (text: Oklch, fill: Oklch, alpha: number, page: Oklch) =>
  contrast(toRgb(text), over(fill, alpha, page) as Rgb);
const show = (c: Oklch) => `${css(roundOklch(c))} (${toHex(c)})`;
const fmt = (r: number) => `${r.toFixed(2)}:1`;

/** The colour nearest to `base` in lightness (same hue, chroma kept inside sRGB) that passes. */
export function nearestPassing(base: Oklch, passes: (c: Oklch) => boolean, darkerFirst = true): Oklch | null {
  for (let d = 0.5; d <= 100; d += 0.5) {
    for (const sign of darkerFirst ? [-1, 1] : [1, -1]) {
      const L = base[0] + sign * d;
      if (L < 0 || L > 100) continue;
      const c = roundOklch([L, Math.min(base[1], maxChroma(L, base[2])), base[2]]);
      if (passes(c)) return c;
    }
  }
  return null;
}

/** The worst of a set of contrast measurements and whether it reaches the bar. */
function worst(pairs: [label: string, r: number][]): { label: string; r: number } {
  return pairs.map(([label, r]) => ({ label, r })).sort((a, b) => a.r - b.r)[0] as { label: string; r: number };
}

function themeWarnings(t: ResolvedTheme, configured: Set<StatusRole>): Warning[] {
  const out: Warning[] = [];
  const c = (role: ColorRole) => t.colors[role].oklch;
  const warn = (subject: string, value: string, need: string, fix?: Oklch | null, fixWhat?: string) =>
    out.push({
      theme: t.name,
      subject,
      value,
      need,
      ...(fix ? { fix: `nearest passing ${fixWhat ?? subject}: ${show(fix)}` } : {}),
    });

  // Text on the backgrounds, plain and under the ink tints components lay over them (TEXT_TINTS, SUBTLE_TINTS).
  const plain: ColorRole[] = ["base-100", "base-200", "surface"];
  const tinted = (tints: TextTint[], bgs = plain) => bgs.flatMap((bg) => tints.map((tint) => `${bg} + ${tint} tint`));
  const textBgs: Record<string, string[]> = {
    "base-content": [...plain, ...tinted(["pressed"])],
    muted: [...plain, ...tinted(["footer", "hover", "selected", "pressed"])],
    subtle: [...plain, ...SUBTLE_TINTS.map(([bg, tint]) => `${bg} + ${tint} tint`)],
  };
  const bgRgb = (label: string): Rgb => {
    const [bg, tint] = label.replace(" tint", "").split(" + ") as [ColorRole, TextTint | undefined];
    return tint ? (over(c("base-content"), TEXT_TINTS[tint], c(bg)) as Rgb) : toRgb(c(bg));
  };
  const on = (x: Oklch, bg: string) => contrast(toRgb(x), bgRgb(bg));
  for (const [role, bgs] of Object.entries(textBgs) as [ColorRole, string[]][]) {
    const w = worst(bgs.map((bg) => [bg, on(c(role), bg)]));
    if (w.r >= AA) continue;
    const passes = (x: Oklch) => bgs.every((bg) => on(x, bg) >= AA);
    warn(
      `${role} text on ${w.label}`,
      fmt(w.r),
      `${AA}:1`,
      nearestPassing(c(role), passes, t.scheme === "light"),
      role
    );
  }

  // Filled roles and the text on them. A status colour the config sets is the one to move; otherwise the text.
  for (const role of ["primary", "secondary", "neutral", ...STATUS_ROLES] as const) {
    const content = `${role}-content` as ColorRole;
    const r = ratio(c(content), c(role));
    if (r >= AA) continue;
    if ((STATUS_ROLES as readonly string[]).includes(role) && configured.has(role as StatusRole)) {
      const passes = (x: Oklch) => ratio(contentFor(x, t.name), x) >= AA;
      warn(`${content} on ${role}`, fmt(r), `${AA}:1`, nearestPassing(c(role), passes), `colors.${role}`);
    } else {
      const passes = (x: Oklch) => ratio(x, c(role)) >= AA;
      warn(`${content} on ${role}`, fmt(r), `${AA}:1`, nearestPassing(c(content), passes, false), content);
    }
  }

  // Status text on its soft fill (alerts, badges).
  for (const s of STATUS_ROLES) {
    const measure = (fill: Oklch) =>
      (["base-100", "surface"] as const).map(
        (bg) =>
          [bg, onSoft(mixOklab(fill, c("base-content"), MIXES.statusText[s]), fill, MIXES.statusSoft[s], c(bg))] as [
            string,
            number,
          ]
      );
    const w = worst(measure(c(s)));
    if (w.r >= AA) continue;
    const passes = (x: Oklch) => measure(x).every(([, r]) => r >= AA);
    const fix = configured.has(s) ? nearestPassing(c(s), passes) : null;
    warn(`${s} text on its soft fill over ${w.label}`, fmt(w.r), `${AA}:1`, fix, `colors.${s}`);
  }

  // The accent: its own text, as a control edge, as link text, and as text on its soft fill.
  const a = t.accent;
  if (!(a.kind === "name" && a.name === "mono")) {
    const builtIn = a.kind === "name" ? t.accents[a.name as (typeof ACCENTS)[number]] : null;
    const fill = a.kind === "custom" ? a.fill.oklch : (builtIn as { fill: Oklch }).fill;
    const content = a.kind === "custom" ? a.content.oklch : (builtIn as { content: Oklch }).content;
    const bgs = ["base-100", "surface", "base-200"] as const;
    const checks = (f: Oklch, text: Oklch) => ({
      "accent-content on accent": { r: [["accent", ratio(text, f)]] as [string, number][], need: AA },
      "accent against the page": { r: bgs.map((bg) => [bg, ratio(f, c(bg))] as [string, number]), need: UI },
      "accent link text": {
        r: bgs.map((bg) => [bg, ratio(mixOklab(f, c("base-content"), MIXES.accentText), c(bg))] as [string, number]),
        need: AA,
      },
      "accent text on its soft fill": {
        r: [
          [
            "base-100",
            onSoft(mixOklab(f, c("base-content"), MIXES.accentText), f, MIXES.accentSoft, c("base-100")),
          ] as [string, number],
        ],
        need: AA,
      },
    });
    const passesAll = (x: Oklch) =>
      Object.values(checks(x, contentFor(x, t.name))).every((k) => k.r.every(([, r]) => r >= k.need));
    for (const [subject, k] of Object.entries(checks(fill, content))) {
      const w = worst(k.r);
      if (w.r >= k.need) continue;
      const where = k.r.length > 1 ? ` on ${w.label}` : "";
      warn(
        `${subject}${where}`,
        fmt(w.r),
        `${k.need}:1`,
        nearestPassing(fill, passesAll, t.scheme === "light"),
        "accent"
      );
    }
  }

  // The chart series: every mark readable, neighbours apart.
  const order = a.kind === "custom" ? a.order : null;
  if (order && a.kind === "custom") {
    const marks = order.map((h) => (h === "custom" ? a.mark : t.chart[h]));
    const neighboursOk = (m: Oklch) => {
      const next = marks[1] as Oklch;
      const s = separation(m, next);
      return s.normal >= CHART_RULES.normalMin && s.cvd >= CHART_RULES.cvdMin;
    };
    const markOk = (m: Oklch) => markProblems(m, t.scheme, t.colors.surface.oklch).length === 0 && neighboursOk(m);
    // The search keeps chroma, so start from at least the floor; it is clipped to what sRGB holds at each lightness.
    const start: Oklch = [a.mark[0], Math.max(a.mark[1], CHART_RULES.chromaFloor), a.mark[2]];
    const fixMark = () => nearestPassing(start, markOk, t.scheme === "light");
    const own = markProblems(a.mark, t.scheme, t.colors.surface.oklch);
    if (own.length) {
      const [lo, hi] = CHART_RULES.band[t.scheme];
      const need = `lightness ${lo}–${hi}, chroma ${CHART_RULES.chromaFloor}, ${CHART_RULES.surface}:1 on the surface`;
      warn("chart series 1 (the accent's mark)", own.join(", "), need, fixMark(), "--color-chart-custom");
    }
    for (let i = 1; i < marks.length; i++) {
      const s = separation(marks[i - 1] as Oklch, marks[i] as Oklch);
      if (s.normal >= CHART_RULES.normalMin && s.cvd >= CHART_RULES.cvdMin) continue;
      warn(
        `chart series ${i} and ${i + 1} (${order[i - 1]}, ${order[i]})`,
        `distance ${s.normal.toFixed(1)}, colour-blind ${s.cvd.toFixed(1)}`,
        `${CHART_RULES.normalMin} and ${CHART_RULES.cvdMin}`,
        i === 1 ? fixMark() : null,
        "--color-chart-custom"
      );
    }
  }
  return out;
}

/** Every warning for every shipped theme; empty when the config passes. */
export function checkConfig(r: ResolvedConfig): Warning[] {
  const configured = new Set(STATUS_ROLES.filter((s) => r.config.colors?.[s]));
  return r.themes.flatMap((t) => themeWarnings(t, configured));
}

export function formatWarning(w: Warning): string {
  return `${w.theme}: ${w.subject}: ${w.value} (needs ${w.need})${w.fix ? `; ${w.fix}` : ""}`;
}
