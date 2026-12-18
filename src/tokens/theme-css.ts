/**
 * Writes a resolved config as CSS: the configurable part of the scale, the themes, accents and derived colour
 * tokens. The build writes it for the built-in defaults (into tokens.css); `pl-ui theme` writes it for a
 * project's perfectline.config.json (theme.css, loaded after tokens.css in the same layer, so it wins).
 */
import { type ResolvedConfig, type ResolvedTheme, resolveConfig } from "../config/resolve.ts";
import { ACCENTS, type AccentName, CHART_HUES, CHART_ORDER, COLOR_ROLES, css } from "./colors.ts";
import { DENSITY_PRESETS, RADIUS_KEYS, RADIUS_PRESETS } from "./presets.ts";

const SHADOWS = {
  light: {
    "--shadow-card": "0 1px 2px 0 oklch(20% 0.01 255 / 0.04)",
    "--shadow-xs": "0 1px 2px 0 oklch(20% 0.01 255 / 0.05)",
    "--shadow-sm": "0 1px 3px 0 oklch(20% 0.01 255 / 0.08), 0 1px 2px -1px oklch(20% 0.01 255 / 0.06)",
    "--shadow-md": "0 4px 10px -2px oklch(20% 0.01 255 / 0.08), 0 2px 4px -2px oklch(20% 0.01 255 / 0.05)",
    "--shadow-lg": "0 12px 28px -6px oklch(20% 0.01 255 / 0.14), 0 4px 10px -4px oklch(20% 0.01 255 / 0.06)",
    "--shadow-xl": "0 24px 56px -12px oklch(20% 0.01 255 / 0.24)",
    "--highlight": "inset 0 1px 0 0 oklch(100% 0 0 / 0.5)",
    "--color-scrim": "oklch(20% 0.01 255 / 0.32)",
    "--glow": "oklch(100% 0 0 / 0)",
  },
  dark: {
    "--shadow-card": "inset 0 1px 0 0 oklch(100% 0 0 / 0.035)",
    "--shadow-xs": "0 1px 2px 0 oklch(0% 0 0 / 0.35)",
    "--shadow-sm": "0 1px 3px 0 oklch(0% 0 0 / 0.4), 0 1px 2px -1px oklch(0% 0 0 / 0.35)",
    "--shadow-md": "0 4px 12px -2px oklch(0% 0 0 / 0.45), 0 2px 4px -2px oklch(0% 0 0 / 0.3)",
    "--shadow-lg": "0 16px 36px -8px oklch(0% 0 0 / 0.55), 0 4px 10px -4px oklch(0% 0 0 / 0.3)",
    "--shadow-xl": "0 28px 64px -12px oklch(0% 0 0 / 0.65)",
    "--highlight": "inset 0 1px 0 0 oklch(100% 0 0 / 0.05)",
    "--color-scrim": "oklch(8% 0.005 255 / 0.6)",
    "--glow": "oklch(100% 0 0 / 0.06)",
  },
} as const;

/** Derived tokens. Declared again on every theme root and accent switch, so a dark section inside a light page resolves them against its own colours. */
const DERIVED: Record<string, string> = {
  "--color-focus": "var(--color-accent)",
  "--color-border-soft": "color-mix(in oklch, var(--color-base-content) 6%, transparent)",
  "--color-border": "color-mix(in oklch, var(--color-base-content) 10%, transparent)",
  "--color-border-strong": "color-mix(in oklch, var(--color-base-content) 17%, transparent)",
  "--color-border-control": "color-mix(in oklch, var(--color-base-content) 22%, transparent)",
  "--color-accent-soft": "color-mix(in oklch, var(--color-accent) 12%, transparent)",
  "--color-accent-line": "color-mix(in oklch, var(--color-accent) 35%, transparent)",
  "--color-accent-text": "color-mix(in oklab, var(--color-accent) 85%, var(--color-base-content))",
  "--color-hover": "color-mix(in oklch, var(--color-base-content) 5%, transparent)",
  "--color-selected": "color-mix(in oklch, var(--color-base-content) 8%, transparent)",
  "--color-pressed": "color-mix(in oklch, var(--color-base-content) 11%, transparent)",
  "--color-primary-hover": "color-mix(in oklch, var(--color-primary) 86%, var(--color-base-100))",
  "--color-disabled": "color-mix(in oklch, var(--color-base-content) 38%, transparent)",
  "--color-info-soft": "color-mix(in oklch, var(--color-info) 12%, transparent)",
  "--color-info-text": "color-mix(in oklab, var(--color-info) 62%, var(--color-base-content))",
  "--color-success-soft": "color-mix(in oklch, var(--color-success) 12%, transparent)",
  "--color-success-text": "color-mix(in oklab, var(--color-success) 62%, var(--color-base-content))",
  "--color-warning-soft": "color-mix(in oklch, var(--color-warning) 16%, transparent)",
  "--color-warning-text": "color-mix(in oklab, var(--color-warning) 50%, var(--color-base-content))",
  "--color-error-soft": "color-mix(in oklch, var(--color-error) 12%, transparent)",
  "--color-error-text": "color-mix(in oklab, var(--color-error) 62%, var(--color-base-content))",
  // Single-series marks are ink, opaque so overlapping marks don't darken; "muted" is the comparison or Other.
  "--color-chart-ink": "color-mix(in oklab, var(--color-base-content) 78%, var(--color-surface))",
  "--color-chart-muted": "color-mix(in oklab, var(--color-base-content) 26%, var(--color-surface))",
  "--color-chart-grid": "color-mix(in oklch, var(--color-base-content) 7%, transparent)",
  "--color-chart-track": "color-mix(in oklch, var(--color-base-content) 8%, transparent)",
};

/** The mixes and soft-fill strengths above, for the checks: they must compute what browsers draw. */
export const MIXES = {
  accentText: 85,
  accentSoft: 0.12,
  statusText: { info: 62, success: 62, warning: 50, error: 62 },
  statusSoft: { info: 0.12, success: 0.12, warning: 0.16, error: 0.12 },
} as const;

const decl = (props: Record<string, string>, pad = "    ") =>
  Object.entries(props)
    .map(([k, v]) => `${pad}${k}: ${v};`)
    .join("\n");
const rule = (selector: string, props: Record<string, string>) => `  ${selector} {\n${decl(props)}\n  }`;

/** --color-chart-1..5 for a series order: the order the palette validator passed. */
function chartOrder(order: readonly string[]): Record<string, string> {
  return Object.fromEntries(order.map((h, i) => [`--color-chart-${i + 1}`, `var(--color-chart-${h})`]));
}

function themeProps(t: ResolvedTheme): Record<string, string> {
  const props: Record<string, string> = { "color-scheme": t.scheme };
  for (const role of COLOR_ROLES) props[`--color-${role}`] = t.colors[role].css;
  for (const a of ACCENTS) {
    props[`--accent-${a}`] = css(t.accents[a].fill);
    props[`--accent-${a}-content`] = css(t.accents[a].content);
  }
  const accent = t.accent;
  if (accent.kind === "custom") {
    props["--accent-custom"] = accent.fill.css;
    props["--accent-custom-content"] = accent.content.css;
  }
  for (const h of CHART_HUES) props[`--color-chart-${h}`] = css(t.chart[h]);
  if (accent.kind === "custom") props["--color-chart-custom"] = css(accent.mark);
  Object.assign(props, chartOrder(accent.kind === "custom" ? accent.order : CHART_ORDER[accent.name]));
  const name = accent.kind === "custom" ? "custom" : accent.name;
  props["--color-accent"] = name === "mono" ? "var(--color-base-content)" : `var(--accent-${name})`;
  props["--color-accent-content"] = name === "mono" ? "var(--color-base-100)" : `var(--accent-${name}-content)`;
  Object.assign(props, SHADOWS[t.scheme]);
  return props;
}

export function accentRule(a: AccentName): string {
  const fill = a === "mono" ? "var(--color-base-content)" : `var(--accent-${a})`;
  const content = a === "mono" ? "var(--color-base-100)" : `var(--accent-${a}-content)`;
  const chart = `\n${decl(chartOrder(CHART_ORDER[a]))}`;
  return `  [data-accent="${a}"],\n  [data-accent="${a}"] [data-theme] {\n    --color-accent: ${fill};\n    --color-accent-content: ${content};${chart}\n  }`;
}

const same = (a: Record<string, string>, b: Record<string, string>) => Object.entries(a).every(([k, v]) => b[k] === v);

export function themeCss(
  r: ResolvedConfig = resolveConfig(),
  header = "/* Generated from src/tokens by scripts/build.ts. Do not edit. */"
): string {
  const parts: string[] = [header, "@layer theme {"];
  parts.push(rule(":root", r.scale));

  // Corner and density switches for every preset that differs from what :root got.
  for (const [name, values] of Object.entries(RADIUS_PRESETS)) {
    if (RADIUS_KEYS.every((k) => values[k] === r.radius[k])) continue;
    parts.push(
      rule(`[data-corners="${name}"]`, Object.fromEntries(RADIUS_KEYS.map((k) => [`--radius-${k}`, values[k]])))
    );
  }
  for (const [name, values] of Object.entries(DENSITY_PRESETS)) {
    if (same(values, DENSITY_PRESETS[r.density])) continue;
    parts.push(
      rule(`[data-density="${name}"]`, Object.fromEntries(Object.entries(values).map(([k, v]) => [`--${k}`, v])))
    );
  }

  const [first, ...rest] = r.themes;
  if (!first) throw new Error("no themes to write");
  const sel = (t: ResolvedTheme) => (t === first ? `:root,\n  [data-theme="${t.name}"]` : `[data-theme="${t.name}"]`);
  const media = (scheme: string, props: Record<string, string>) =>
    `  @media (prefers-color-scheme: ${scheme}) {\n    :root:not([data-theme]) {\n${decl(props, "      ")}\n    }\n  }`;
  // A page without data-theme: in dark mode the first dark theme (or the default one when the OS is not
  // followed, or no dark theme ships); in light mode the first light one, needed only when the default is dark.
  const darkPick = (r.followSystem && r.themes.find((t) => t.scheme === "dark")) || first;
  const lightPick = r.followSystem ? r.themes.find((t) => t.scheme === "light") : undefined;
  for (const t of [first, ...rest]) {
    parts.push(rule(sel(t), themeProps(t)));
    if (t === darkPick) parts.push(media("dark", themeProps(t)));
  }
  if (first.scheme === "dark" && lightPick) parts.push(media("light", themeProps(lightPick)));

  for (const a of [...ACCENTS, "mono"] as const) parts.push(accentRule(a));
  parts.push(rule(":root,\n  [data-theme],\n  [data-accent]", DERIVED));

  // The escape hatch comes last, so it wins over everything derived.
  if (Object.keys(r.vars).length) parts.push(rule(":root,\n  [data-theme],\n  [data-accent]", r.vars));
  for (const t of r.themes) {
    if (!Object.keys(t.vars).length) continue;
    parts.push(rule(sel(t), t.vars));
    if (t === darkPick) parts.push(media("dark", t.vars));
    if (first.scheme === "dark" && t === lightPick) parts.push(media("light", t.vars));
  }
  parts.push("}");
  return `${parts.join("\n")}\n`;
}

export const DERIVED_TOKENS = DERIVED;
