/**
 * The colour source of truth. The build writes each theme as CSS (daisyUI 5 variable names plus a few of
 * our own) and into tokens.json; the contrast tests read it from here.
 *
 * Graphite: a faint cool tint (hue 255, chroma at most about 0.01) so the light theme reads as off-white
 * and the dark ones as dark grey, never blue. Primary is monochrome; colour comes from the accent only.
 */

/** OKLCH: lightness in percent, chroma, hue in degrees. */
export type Oklch = readonly [l: number, c: number, h: number];

export const COLOR_ROLES = [
  "base-100",
  "base-200",
  "base-300",
  "surface",
  "base-content",
  "muted",
  "subtle",
  "primary",
  "primary-content",
  "secondary",
  "secondary-content",
  "neutral",
  "neutral-content",
  "info",
  "info-content",
  "success",
  "success-content",
  "warning",
  "warning-content",
  "error",
  "error-content",
] as const;
export type ColorRole = (typeof COLOR_ROLES)[number];

export const ACCENTS = ["iris", "ember", "jade"] as const;
export type AccentName = (typeof ACCENTS)[number] | "mono";

/** Chart series hues: the three accent hues plus two more, each tuned per theme for marks (not text).
 *  Checked with the dataviz palette validator (lightness band, chroma floor, colour-blind separation of
 *  neighbours, contrast on the surface): jade never sits next to rose or sky, which it is close to. */
export const CHART_HUES = ["iris", "ember", "jade", "rose", "sky"] as const;
export type ChartHue = (typeof CHART_HUES)[number];
/** Series order per accent: the accent leads, so a two-series chart is ink-free and on brand. */
export const CHART_ORDER: Record<AccentName, readonly ChartHue[]> = {
  iris: ["iris", "jade", "ember", "sky", "rose"],
  ember: ["ember", "jade", "iris", "rose", "sky"],
  jade: ["jade", "iris", "ember", "sky", "rose"],
  mono: ["iris", "jade", "ember", "sky", "rose"],
};

export interface Theme {
  name: string;
  scheme: "light" | "dark";
  colors: Record<ColorRole, Oklch>;
  accents: Record<(typeof ACCENTS)[number], { fill: Oklch; content: Oklch }>;
  chart: Record<ChartHue, Oklch>;
}

const H = 255;
const g = (l: number, c: number): Oklch => [l, c, H];

const light: Theme = {
  name: "light",
  scheme: "light",
  colors: {
    "base-100": g(98.6, 0.002),
    "base-200": g(96.6, 0.003),
    "base-300": g(93.2, 0.005),
    surface: g(99.8, 0.001),
    "base-content": g(21.5, 0.008),
    muted: g(46, 0.01),
    subtle: g(53, 0.01),
    primary: g(22, 0.008),
    "primary-content": g(98.6, 0.002),
    secondary: g(93.2, 0.005),
    "secondary-content": g(21.5, 0.008),
    neutral: g(27, 0.008),
    "neutral-content": g(97, 0.003),
    info: [53, 0.13, 250],
    "info-content": [98.5, 0.005, 250],
    success: [51, 0.12, 152],
    "success-content": [98.5, 0.02, 152],
    warning: [74, 0.15, 72],
    "warning-content": [24, 0.05, 60],
    error: [54, 0.2, 27],
    "error-content": [98.5, 0.005, 27],
  },
  accents: {
    iris: { fill: [51, 0.17, 277], content: [98.5, 0.01, 277] },
    ember: { fill: [54, 0.17, 40], content: [98.5, 0.01, 40] },
    jade: { fill: [49, 0.085, 170], content: [98.5, 0.01, 168] },
  },
  chart: {
    iris: [55, 0.17, 277],
    ember: [64, 0.16, 45],
    jade: [60, 0.12, 170],
    rose: [56, 0.19, 350],
    sky: [62, 0.12, 232],
  },
};

const dark: Theme = {
  name: "dark",
  scheme: "dark",
  colors: {
    "base-100": g(20.5, 0.005),
    "base-200": g(18, 0.005),
    "base-300": g(15.5, 0.005),
    surface: g(23.5, 0.006),
    "base-content": g(95.5, 0.003),
    muted: g(72, 0.008),
    subtle: g(63, 0.008),
    primary: g(95, 0.003),
    "primary-content": g(20.5, 0.005),
    secondary: g(28, 0.006),
    "secondary-content": g(95.5, 0.003),
    neutral: g(32, 0.007),
    "neutral-content": g(95.5, 0.003),
    info: [72, 0.12, 245],
    "info-content": [20, 0.03, 245],
    success: [74, 0.14, 152],
    "success-content": [20, 0.03, 152],
    warning: [80, 0.14, 78],
    "warning-content": [22, 0.04, 70],
    error: [70, 0.17, 25],
    "error-content": [20, 0.03, 25],
  },
  accents: {
    iris: { fill: [73, 0.13, 277], content: [20, 0.03, 277] },
    ember: { fill: [73, 0.15, 45], content: [20, 0.03, 45] },
    jade: { fill: [76, 0.11, 168], content: [20, 0.03, 168] },
  },
  chart: {
    iris: [64, 0.15, 277],
    ember: [68, 0.15, 45],
    jade: [66, 0.12, 170],
    rose: [60, 0.17, 350],
    sky: [67, 0.11, 232],
  },
};

const dim: Theme = {
  name: "dim",
  scheme: "dark",
  colors: {
    "base-100": g(27, 0.006),
    "base-200": g(24.5, 0.006),
    "base-300": g(22, 0.006),
    surface: g(30.5, 0.007),
    "base-content": g(94.5, 0.004),
    muted: g(76, 0.008),
    subtle: g(69, 0.008),
    primary: g(94.5, 0.004),
    "primary-content": g(27, 0.006),
    secondary: g(34, 0.007),
    "secondary-content": g(94.5, 0.004),
    neutral: g(38, 0.008),
    "neutral-content": g(94.5, 0.004),
    info: [76, 0.11, 245],
    "info-content": [22, 0.03, 245],
    success: [77, 0.13, 152],
    "success-content": [22, 0.03, 152],
    warning: [82, 0.13, 78],
    "warning-content": [24, 0.04, 70],
    error: [74, 0.15, 25],
    "error-content": [22, 0.03, 25],
  },
  accents: {
    iris: { fill: [77, 0.1, 277], content: [22, 0.03, 277] },
    ember: { fill: [76, 0.14, 45], content: [22, 0.03, 45] },
    jade: { fill: [79, 0.1, 168], content: [22, 0.03, 168] },
  },
  chart: {
    iris: [66, 0.14, 277],
    ember: [69, 0.14, 45],
    jade: [68, 0.11, 170],
    rose: [63, 0.16, 350],
    sky: [69, 0.1, 232],
  },
};

export const THEMES: readonly Theme[] = [light, dark, dim];
export const DEFAULT_ACCENT = "iris" satisfies AccentName;

export function css(c: Oklch): string {
  const [l, ch, h] = c;
  return `oklch(${l}% ${ch} ${h})`;
}
