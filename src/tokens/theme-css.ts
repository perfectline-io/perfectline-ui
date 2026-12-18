/** Writes the themes, accents and derived colour tokens as CSS, from colors.ts. */
import {
  ACCENTS,
  type AccentName,
  CHART_HUES,
  CHART_ORDER,
  COLOR_ROLES,
  css,
  DEFAULT_ACCENT,
  THEMES,
  type Theme,
} from "./colors.ts";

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

const decl = (props: Record<string, string>, pad = "    ") =>
  Object.entries(props)
    .map(([k, v]) => `${pad}${k}: ${v};`)
    .join("\n");

function themeProps(t: Theme): Record<string, string> {
  const props: Record<string, string> = { "color-scheme": t.scheme };
  for (const role of COLOR_ROLES) props[`--color-${role}`] = css(t.colors[role]);
  for (const a of ACCENTS) {
    props[`--accent-${a}`] = css(t.accents[a].fill);
    props[`--accent-${a}-content`] = css(t.accents[a].content);
  }
  for (const h of CHART_HUES) props[`--color-chart-${h}`] = css(t.chart[h]);
  Object.assign(props, chartOrder(DEFAULT_ACCENT));
  props["--color-accent"] = `var(--accent-${DEFAULT_ACCENT})`;
  props["--color-accent-content"] = `var(--accent-${DEFAULT_ACCENT}-content)`;
  Object.assign(props, SHADOWS[t.scheme]);
  return props;
}

const SELECTOR: Record<string, string> = {
  light: ':root,\n  [data-theme="light"]',
  dark: '[data-theme="dark"]',
  dim: '[data-theme="dim"]',
};

/** --color-chart-1..5 for an accent: the series order the palette validator passed. */
function chartOrder(a: AccentName): Record<string, string> {
  return Object.fromEntries(CHART_ORDER[a].map((h, i) => [`--color-chart-${i + 1}`, `var(--color-chart-${h})`]));
}

export function accentRule(a: AccentName): string {
  const fill = a === "mono" ? "var(--color-base-content)" : `var(--accent-${a})`;
  const content = a === "mono" ? "var(--color-base-100)" : `var(--accent-${a}-content)`;
  const chart = `\n${decl(chartOrder(a))}`;
  return `  [data-accent="${a}"],\n  [data-accent="${a}"] [data-theme] {\n    --color-accent: ${fill};\n    --color-accent-content: ${content};${chart}\n  }`;
}

export function themeCss(): string {
  const parts: string[] = [
    "/* Generated from src/tokens/colors.ts by scripts/build.ts. Do not edit. */",
    "@layer theme {",
  ];
  for (const t of THEMES) {
    parts.push(`  ${SELECTOR[t.name] ?? `[data-theme="${t.name}"]`} {\n${decl(themeProps(t))}\n  }`);
    if (t.name === "dark") {
      parts.push(
        `  @media (prefers-color-scheme: dark) {\n    :root:not([data-theme]) {\n${decl(themeProps(t), "      ")}\n    }\n  }`
      );
    }
  }
  for (const a of [...ACCENTS, "mono"] as const) parts.push(accentRule(a));
  parts.push(`  :root,\n  [data-theme],\n  [data-accent] {\n${decl(DERIVED)}\n  }`);
  parts.push("}");
  return `${parts.join("\n")}\n`;
}

export const DERIVED_TOKENS = DERIVED;
