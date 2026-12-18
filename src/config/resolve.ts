/**
 * perfectline.config.json → everything the CSS writer and the checks need. The built-in defaults are
 * src/tokens/perfectline.config.json, in the same format; a project's config is laid over them.
 */
import { contrast, deltaE, inGamut, maxChroma, oklabOf, toRgb } from "../tokens/color-math.ts";
import {
  ACCENTS,
  type AccentName,
  CHART_HUES,
  CHART_ORDER,
  type ChartHue,
  COLOR_ROLES,
  type ColorRole,
  css,
  type Oklch,
  THEMES,
  type Theme,
} from "../tokens/colors.ts";
import defaults from "../tokens/perfectline.config.json" with { type: "json" };
import {
  DENSITY_PRESETS,
  type DensityPreset,
  type Fonts,
  RADIUS_KEYS,
  RADIUS_PRESETS,
  type Radius,
  type RadiusPreset,
  type Spacing,
  scaleProps,
} from "../tokens/presets.ts";
import { type Color, parseColor, roundOklch } from "./color.ts";
import schema from "./config.schema.json" with { type: "json" };
import { apart, permutations } from "./palette.ts";
import { type Schema, validate } from "./validate.ts";

export const THEME_NAMES = ["light", "dark", "dim"] as const;
export type ThemeName = (typeof THEME_NAMES)[number];
export const STATUS_ROLES = ["info", "success", "warning", "error"] as const;
export type StatusRole = (typeof STATUS_ROLES)[number];

export interface ThemeOverride {
  accent?: string;
  colors?: Partial<Record<ColorRole, string>>;
  vars?: Record<string, string>;
}

/** The shape of perfectline.config.json (every field optional). */
export interface UserConfig {
  $schema?: string;
  accent?: string;
  colors?: Partial<Record<StatusRole, string>>;
  tint?: { hue?: number; strength?: number };
  themes?: ThemeName[];
  followSystem?: boolean;
  radius?: RadiusPreset | ({ preset?: RadiusPreset } & Partial<Radius>);
  density?: DensityPreset;
  spacing?: Partial<Spacing>;
  fonts?: Partial<Fonts>;
  overrides?: Partial<Record<ThemeName, ThemeOverride>>;
  vars?: Record<string, string>;
}

export const DEFAULT_CONFIG = defaults as UserConfig;
export const CONFIG_SCHEMA = schema as Schema;

/** A theme's accent: a built-in one (or mono), or a custom colour with its own content colour and chart mark. */
export type ResolvedAccent =
  | { kind: "name"; name: AccentName }
  | { kind: "custom"; fill: Color; content: Color; mark: Oklch; order: (ChartHue | "custom")[] };

export interface ResolvedTheme {
  name: ThemeName;
  scheme: "light" | "dark";
  colors: Record<ColorRole, Color>;
  accents: Theme["accents"];
  chart: Theme["chart"];
  accent: ResolvedAccent;
  vars: Record<string, string>;
}

export interface ResolvedConfig {
  /** The defaults with the project's config laid over them. */
  config: UserConfig;
  /** The shipped themes, the default one first. */
  themes: ResolvedTheme[];
  followSystem: boolean;
  radius: Radius;
  density: DensityPreset;
  /** Custom properties for :root: fonts, spacing, control heights, corners. */
  scale: Record<string, string>;
  vars: Record<string, string>;
}

export class ConfigError extends Error {
  constructor(public problems: string[]) {
    super(`perfectline config:\n  ${problems.join("\n  ")}`);
  }
}

/** Where a theme's status colours and custom accents land: dark and dim lightness and chroma ceilings. */
const STEPS = {
  accent: { dark: 73, dim: 77 },
  info: { dark: 72, dim: 76 },
  success: { dark: 74, dim: 77 },
  warning: { dark: 80, dim: 82 },
  error: { dark: 70, dim: 74 },
} as const;
const CHROMA_CAP = { dark: 0.15, dim: 0.13 } as const;

const isObject = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);

/** Objects merge key by key; arrays, strings and numbers replace. */
export function merge<T>(base: T, over: unknown): T {
  if (!isObject(base) || !isObject(over)) return (over === undefined ? base : over) as T;
  const out: Record<string, unknown> = { ...base };
  for (const [k, v] of Object.entries(over))
    out[k] = k in out && isObject(out[k]) && isObject(v) ? merge(out[k], v) : v;
  return out as T;
}

const fit = ([l, c, h]: Oklch): Oklch => roundOklch([l, Math.min(c, maxChroma(l, h)), h]);
const color = (oklch: Oklch): Color => ({ css: css(oklch), oklch });
const ratio = (a: Oklch, b: Oklch) => contrast(toRgb(a), toRgb(b));

/** Text for a filled colour: near-white or near-ink in the fill's hue, whichever reads better. */
export function contentFor(fill: Oklch, theme: ThemeName): Oklch {
  const h = fill[2];
  const light: Oklch = [98.5, 0.01, h];
  const dark: Oklch = [theme === "dim" ? 22 : 20, 0.03, h];
  return ratio(light, fill) >= ratio(dark, fill) ? light : dark;
}

/** A colour given for light backgrounds, stepped for a theme: as given in light, lighter and calmer in dark and dim. */
export function stepFor(base: Oklch, theme: ThemeName, steps: { dark: number; dim: number }): Oklch {
  if (theme === "light") return base;
  return fit([steps[theme], Math.min(base[1], CHROMA_CAP[theme]), base[2]]);
}

/** The chart mark of a custom accent: inside the theme's lightness band, with enough chroma to read as a hue. */
export function markFor(fill: Oklch, scheme: "light" | "dark", theme: ThemeName, surface: Oklch): Oklch {
  const [l, c, h] = fill;
  const start = scheme === "light" ? Math.min(66, Math.max(48, l)) : theme === "dim" ? 67 : 65;
  const cap = scheme === "light" ? 0.2 : theme === "dim" ? 0.14 : 0.15;
  const C = Math.max(MARK_CHROMA, Math.min(c, cap));
  // Some hues (teal, cyan) can't reach the chroma floor at every lightness inside sRGB: move to the nearest
  // lightness in the band where they can, so the mark still reads as a colour.
  const [lo, hi] = scheme === "light" ? [46, 74] : [52, 68];
  let L = start;
  for (let d = 0.5; maxChroma(L, h) < MARK_CHROMA && d <= hi - lo; d += 0.5) {
    const down = start - d;
    const up = start + d;
    if (down >= lo && maxChroma(down, h) >= MARK_CHROMA) L = down;
    else if (up <= hi && maxChroma(up, h) >= MARK_CHROMA) L = up;
  }
  // And 3:1 on the surface: light hues (cyan, yellow) need a darker mark than their lightness suggests.
  let mark = fit([L, C, h]);
  while (ratio(mark, surface) < 3 && mark[0] > lo && mark[0] < hi) {
    L += scheme === "light" ? -0.5 : 0.5;
    mark = fit([L, C, h]);
  }
  return mark;
}
const MARK_CHROMA = 0.1;

/** The built-in accent whose hue is nearest, so a custom accent borrows a chart order that was validated. */
function nearestAccent(h: number): (typeof ACCENTS)[number] {
  const light = THEMES[0] as Theme;
  const dist = (a: (typeof ACCENTS)[number]) => {
    const d = Math.abs(light.accents[a].fill[2] - h) % 360;
    return Math.min(d, 360 - d);
  };
  return [...ACCENTS].sort((a, b) => dist(a) - dist(b))[0] as (typeof ACCENTS)[number];
}

/** The four built-in hues that follow a custom accent in the chart: the nearest accent's validated order,
 *  without the built-in hue that looks most like the custom mark (two near-twins in one chart don't read). */
function chartTail(given: Oklch, mark: Oklch, theme: Theme): ChartHue[] {
  const closest = [...CHART_HUES].sort(
    (a, b) => deltaE(oklabOf(theme.chart[a]), oklabOf(mark)) - deltaE(oklabOf(theme.chart[b]), oklabOf(mark))
  )[0];
  return CHART_ORDER[nearestAccent(given[2])].filter((h) => h !== closest).slice(0, 4);
}

function readColor(value: string, where: string, problems: string[]): Oklch | null {
  const c = parseColor(value);
  if (!c) problems.push(`${where}: could not read the colour ${JSON.stringify(value)}`);
  else if (!inGamut(c)) problems.push(`${where}: ${JSON.stringify(value)} is outside sRGB; screens would clip it`);
  return c;
}

const NEUTRAL_HUE = 255;
const isNeutral = (c: Oklch) => c[2] === NEUTRAL_HUE && c[1] <= 0.012;

/**
 * A custom accent leads the chart series, followed by the four built-in hues. The order borrowed from the
 * nearest built-in accent comes first; when a pair of neighbours is too close in any shipped theme (a red
 * accent next to jade, for colour-blind readers), the first order that keeps every pair apart replaces it.
 * When none does, the borrowed order stays and the checks report it.
 */
function chooseChartOrder(themes: ResolvedTheme[]): void {
  const customs = themes.filter((t) => t.accent.kind === "custom");
  const first = customs[0]?.accent;
  if (first?.kind !== "custom") return;
  const tail = first.order.slice(1) as ChartHue[];
  const fits = (order: ChartHue[]) =>
    customs.every((t) => {
      if (t.accent.kind !== "custom") return true;
      const marks = [t.accent.mark, ...order.map((h) => t.chart[h])];
      return marks.every((m, i) => i === 0 || apart(marks[i - 1] as Oklch, m));
    });
  const best = [tail, ...permutations(tail)].find(fits);
  if (!best) return;
  for (const t of customs) if (t.accent.kind === "custom") t.accent.order = ["custom", ...best];
}

/** Validates a project's config and lays it over the defaults. Throws ConfigError with every problem found. */
export function resolveConfig(user: unknown = {}): ResolvedConfig {
  const problems = validate(user, CONFIG_SCHEMA).map((p) => p.replace(/^\(root\)/, "config"));
  if (problems.length) throw new ConfigError(problems);
  const cfg = merge(DEFAULT_CONFIG, user) as UserConfig;
  // Read every colour first, so all bad ones are reported at once.
  const accentName = (ACCENTS as readonly string[]).includes(cfg.accent ?? "") || cfg.accent === "mono";
  const accentBase = accentName ? null : readColor(cfg.accent ?? "", "accent", problems);
  const status: Partial<Record<StatusRole, Oklch>> = {};
  for (const role of STATUS_ROLES) {
    const v = cfg.colors?.[role];
    if (v) {
      const c = readColor(v, `colors.${role}`, problems);
      if (c) status[role] = c;
    }
  }
  const overrideColors: Partial<Record<ThemeName, Partial<Record<ColorRole, Oklch>>>> = {};
  const overrideAccent: Partial<Record<ThemeName, Oklch>> = {};
  for (const t of THEME_NAMES) {
    const o = cfg.overrides?.[t];
    if (!o) continue;
    if (o.accent) {
      const c = readColor(o.accent, `overrides.${t}.accent`, problems);
      if (c) overrideAccent[t] = c;
    }
    for (const [role, v] of Object.entries(o.colors ?? {})) {
      const c = readColor(v, `overrides.${t}.colors.${role}`, problems);
      if (!c) continue;
      overrideColors[t] ??= {};
      overrideColors[t][role as ColorRole] = c;
    }
  }
  if (problems.length) throw new ConfigError(problems);

  const hue = cfg.tint?.hue ?? NEUTRAL_HUE;
  const strength = cfg.tint?.strength ?? 1;
  const tinted = hue !== NEUTRAL_HUE || strength !== 1;

  const themes = (cfg.themes ?? [...THEME_NAMES]).map((name): ResolvedTheme => {
    const base = THEMES.find((t) => t.name === name) as Theme;
    const colors = {} as Record<ColorRole, Color>;
    for (const role of COLOR_ROLES) {
      const c = base.colors[role];
      colors[role] = color(tinted && isNeutral(c) ? roundOklch([c[0], c[1] * strength, hue]) : c);
    }
    for (const role of STATUS_ROLES) {
      const given = status[role];
      if (!given) continue;
      const fill = stepFor(given, name, STEPS[role]);
      colors[role] = name === "light" ? { css: (cfg.colors?.[role] ?? "").trim(), oklch: given } : color(fill);
      colors[`${role}-content`] = color(contentFor(fill, name));
    }
    for (const [role, c] of Object.entries(overrideColors[name] ?? {})) {
      colors[role as ColorRole] = { css: (cfg.overrides?.[name]?.colors?.[role as ColorRole] ?? "").trim(), oklch: c };
    }

    let accent: ResolvedAccent;
    const exact = overrideAccent[name];
    if (exact || accentBase) {
      const given = (exact ?? accentBase) as Oklch;
      const fill = exact ?? stepFor(given, name, STEPS.accent);
      const fillCss = exact
        ? (cfg.overrides?.[name]?.accent ?? "").trim()
        : name === "light"
          ? (cfg.accent ?? "").trim()
          : css(fill);
      const mark = markFor(fill, base.scheme, name, colors.surface.oklch);
      accent = {
        kind: "custom",
        fill: { css: fillCss, oklch: fill },
        content: color(contentFor(fill, name)),
        mark,
        order: ["custom", ...chartTail(given, mark, base)],
      };
    } else {
      accent = { kind: "name", name: cfg.accent as AccentName };
    }
    return {
      name,
      scheme: base.scheme,
      colors,
      accents: base.accents,
      chart: base.chart,
      accent,
      vars: { ...(cfg.overrides?.[name]?.vars ?? {}) },
    };
  });

  chooseChartOrder(themes);

  const r = cfg.radius ?? "sharp";
  const radius: Radius =
    typeof r === "string"
      ? { ...RADIUS_PRESETS[r] }
      : (Object.fromEntries(RADIUS_KEYS.map((k) => [k, r[k] ?? RADIUS_PRESETS[r.preset ?? "sharp"][k]])) as Radius);
  const density = cfg.density ?? "comfortable";
  const scale = scaleProps(cfg.fonts as Fonts, cfg.spacing as Spacing, DENSITY_PRESETS[density], radius);
  return {
    config: cfg,
    themes,
    followSystem: cfg.followSystem ?? true,
    radius,
    density,
    scale,
    vars: { ...(cfg.vars ?? {}) },
  };
}
