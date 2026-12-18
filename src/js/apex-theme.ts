/**
 * ApexCharts theme: builds the options object an app passes to its own
 * ApexCharts (not a dependency of this package), so line and area charts match
 * the CSS charts' tokens and mark rules. Importing this module does nothing:
 * read the tokens with `readTokens`, build the options with `apexOptions`, and
 * rebuild both inside `onThemeChange`.
 */

/** Resolved token values `apexOptions` needs; every colour is a `#rrggbb` or `#rrggbbaa` string. */
export type Tokens = {
  chartColors: string[];
  ink: string;
  chartMuted: string;
  muted: string;
  grid: string;
  baseContent: string;
  surface: string;
  border: string;
  fontSans: string;
  fontMono: string;
  scheme: string;
  reducedMotion: boolean;
};

/** Spread into an area chart's options in place of the default `fill`. */
export const areaFill = { type: "solid", opacity: 0.1 };

/** Reads the chart tokens from `el`'s computed custom properties; colours are resolved to hex through a hidden probe and a 1x1 canvas. */
export function readTokens(el: Element = document.documentElement): Tokens {
  const styles = getComputedStyle(el);
  const doc = el.ownerDocument;
  const probe = doc.createElement("div");
  probe.style.position = "absolute";
  probe.style.visibility = "hidden";
  el.append(probe);
  const canvas = doc.createElement("canvas");
  canvas.width = 1;
  canvas.height = 1;
  const ctx = canvas.getContext("2d");
  const hex = (value: number): string => value.toString(16).padStart(2, "0");
  const color = (name: string): string => {
    probe.style.color = styles.getPropertyValue(name).trim();
    const computed = getComputedStyle(probe).color;
    if (!ctx) return computed;
    ctx.fillStyle = computed;
    ctx.fillRect(0, 0, 1, 1);
    const [r = 0, g = 0, b = 0, a = 255] = ctx.getImageData(0, 0, 1, 1).data;
    return `#${hex(r)}${hex(g)}${hex(b)}${a === 255 ? "" : hex(a)}`;
  };
  const tokens: Tokens = {
    chartColors: ["--color-chart-1", "--color-chart-2", "--color-chart-3", "--color-chart-4", "--color-chart-5"].map(
      color
    ),
    ink: color("--color-chart-ink"),
    chartMuted: color("--color-chart-muted"),
    muted: color("--color-muted"),
    grid: color("--color-chart-grid"),
    baseContent: color("--color-base-content"),
    surface: color("--color-surface"),
    border: color("--color-border"),
    fontSans: styles.getPropertyValue("--font-sans").trim(),
    fontMono: styles.getPropertyValue("--font-mono").trim(),
    scheme: styles.getPropertyValue("color-scheme").trim(),
    reducedMotion: matchMedia("(prefers-reduced-motion: reduce)").matches,
  };
  probe.remove();
  return tokens;
}

/** The options object for an ApexCharts line or area chart, built from the tokens. */
export function apexOptions(t: Tokens, opts: { series?: "single" | "multi" } = {}): Record<string, unknown> {
  const multi = (opts.series ?? "multi") !== "single";
  return {
    chart: {
      fontFamily: t.fontSans,
      foreColor: t.muted,
      background: "transparent",
      toolbar: { show: false },
      zoom: { enabled: false },
      animations: { enabled: !t.reducedMotion },
    },
    colors: multi ? t.chartColors : [t.ink],
    stroke: { width: 2, curve: "smooth", lineCap: "round" },
    fill: { type: "solid", opacity: 1 },
    grid: {
      borderColor: t.grid,
      strokeDashArray: 0,
      xaxis: { lines: { show: false } },
      yaxis: { lines: { show: true } },
    },
    xaxis: {
      axisBorder: { show: false },
      axisTicks: { show: false },
      labels: { style: { colors: t.muted, fontSize: "12px" } },
    },
    yaxis: { labels: { style: { colors: t.muted, fontSize: "12px" } } },
    legend: {
      show: multi,
      position: "top",
      horizontalAlign: "left",
      fontSize: "12px",
      labels: { colors: t.muted },
      markers: { size: 5, strokeWidth: 0, shape: "square" },
    },
    markers: { size: 0, hover: { size: 5 }, strokeColors: t.surface, strokeWidth: 2 },
    dataLabels: { enabled: false },
    plotOptions: { bar: { columnWidth: "40%", borderRadius: 4, borderRadiusApplication: "end" } },
    tooltip: { theme: t.scheme === "dark" ? "dark" : "light", style: { fontFamily: t.fontSans, fontSize: "12px" } },
    states: { hover: { filter: { type: "none" } }, active: { filter: { type: "none" } } },
  };
}

/** Calls `cb` after a `pl:theme` event on the document or a change of the prefers-color-scheme query; returns the function that removes both listeners. */
export function onThemeChange(cb: () => void): () => void {
  const onPlTheme = (): void => cb();
  const media = matchMedia("(prefers-color-scheme: dark)");
  const onMedia = (): void => cb();
  document.addEventListener("pl:theme", onPlTheme);
  media.addEventListener("change", onMedia);
  return () => {
    document.removeEventListener("pl:theme", onPlTheme);
    media.removeEventListener("change", onMedia);
  };
}
