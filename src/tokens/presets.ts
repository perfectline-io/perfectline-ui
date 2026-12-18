/**
 * The parts of the scale a perfectline.config.json can change: corners, control density, spacing and fonts.
 * Everything else in the scale (type sizes, motion, layers, widths) stays in scale.css. The default values
 * live in perfectline.config.json next to this file, in the same format a project's config uses.
 */

export const RADIUS_KEYS = ["selector", "field", "box", "panel"] as const;
export type RadiusKey = (typeof RADIUS_KEYS)[number];
export type Radius = Record<RadiusKey, string>;

/** Corner presets: sharp by default (Ethan, 2026-12-18), balanced and soft as switches (`data-corners`). */
export const RADIUS_PRESETS = {
  sharp: { selector: "0.25rem", field: "0.375rem", box: "0.25rem", panel: "0.375rem" },
  balanced: { selector: "0.375rem", field: "0.5rem", box: "0.625rem", panel: "1rem" },
  soft: { selector: "9999px", field: "0.625rem", box: "1rem", panel: "1.75rem" },
} as const satisfies Record<string, Radius>;
export type RadiusPreset = keyof typeof RADIUS_PRESETS;

/** Control heights per density (`data-density`): every button, input and select shares these. */
export const DENSITY_PRESETS = {
  comfortable: { "h-sm": "1.875rem", "h-md": "2.25rem", "h-lg": "2.75rem" },
  compact: { "h-sm": "1.625rem", "h-md": "2rem", "h-lg": "2.5rem" },
} as const satisfies Record<string, Record<string, string>>;
export type DensityPreset = keyof typeof DENSITY_PRESETS;

export interface Spacing {
  /** --spacing: the step every calc(var(--spacing) * n) multiplies (Tailwind's 0.25rem). */
  unit: string;
  /** --gutter: the page's side padding. */
  gutter: string;
  /** --section-y: space above and below a page section. */
  section: string;
  /** --stack: the default gap of .stack. */
  stack: string;
}

export interface Fonts {
  sans: string;
  mono: string;
  display: string;
}

/** The custom properties each part writes on :root. */
export function scaleProps(fonts: Fonts, spacing: Spacing, heights: Record<string, string>, radius: Radius) {
  const props: Record<string, string> = {
    "--font-sans": fonts.sans,
    "--font-mono": fonts.mono,
    "--font-display": fonts.display,
    "--spacing": spacing.unit,
    "--gutter": spacing.gutter,
    "--section-y": spacing.section,
    "--stack": spacing.stack,
  };
  for (const [k, v] of Object.entries(heights)) props[`--${k}`] = v;
  for (const k of RADIUS_KEYS) props[`--radius-${k}`] = radius[k];
  return props;
}
