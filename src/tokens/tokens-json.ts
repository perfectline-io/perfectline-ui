/** tokens.json: every theme colour (OKLCH and hex) and every scale token, for JS, charts, canvas and video (Remotion). */

import { resolveConfig } from "../config/resolve.ts";
import { toHex } from "./color-math.ts";
import { ACCENTS, CHART_HUES, CHART_ORDER, COLOR_ROLES, css, DEFAULT_ACCENT, THEMES } from "./colors.ts";

/** Reads the custom properties of the first :root block in scale.css. */
export function parseScale(scaleCss: string): Record<string, string> {
  const start = scaleCss.indexOf(":root {");
  const end = scaleCss.indexOf("\n  }", start);
  const block = scaleCss.slice(start, end).replace(/\/\*[\s\S]*?\*\//g, "");
  const out: Record<string, string> = {};
  for (const m of block.matchAll(/--([\w-]+):\s*([^;]+);/g)) {
    const [, name, value] = m;
    if (name && value) out[name] = value.trim();
  }
  return out;
}

export function tokensJson(scaleCss: string) {
  const themes = Object.fromEntries(
    THEMES.map((t) => [
      t.name,
      {
        scheme: t.scheme,
        colors: Object.fromEntries(COLOR_ROLES.map((r) => [r, { oklch: css(t.colors[r]), hex: toHex(t.colors[r]) }])),
        accents: Object.fromEntries(
          ACCENTS.map((a) => [
            a,
            {
              fill: { oklch: css(t.accents[a].fill), hex: toHex(t.accents[a].fill) },
              content: { oklch: css(t.accents[a].content), hex: toHex(t.accents[a].content) },
            },
          ])
        ),
        chart: Object.fromEntries(CHART_HUES.map((h) => [h, { oklch: css(t.chart[h]), hex: toHex(t.chart[h]) }])),
      },
    ])
  );
  return {
    name: "perfectline-ui",
    defaultAccent: DEFAULT_ACCENT,
    chartOrder: CHART_ORDER,
    themes,
    // scale.css plus the configurable part (fonts, spacing, control heights, corners) from the default config.
    scale: {
      ...parseScale(scaleCss),
      ...Object.fromEntries(Object.entries(resolveConfig().scale).map(([k, v]) => [k.replace(/^--/, ""), v])),
    },
  };
}
