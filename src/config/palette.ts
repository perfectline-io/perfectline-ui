/**
 * The chart palette rules (the same ones tests/unit/chart-palette.test.ts holds the built-in palette to):
 * every mark inside a lightness band with real chroma and 3:1 on the surface, and neighbours in the series
 * order far enough apart for normal vision and for red-green colour blindness.
 */
import { contrast, deltaE, oklabOf, simulateCvd, toRgb } from "../tokens/color-math.ts";
import type { Oklch } from "../tokens/colors.ts";

export const CHART_RULES = {
  /** OKLab lightness x100 per scheme. */
  band: { light: [43, 78], dark: [48, 70] },
  chromaFloor: 0.1,
  surface: 3,
  /** OKLab distance x100 between neighbours, for normal vision and after a protan or deutan simulation. */
  normalMin: 15,
  cvdMin: 8,
} as const;

/** What is wrong with one mark, as short phrases; empty when it passes. */
export function markProblems(mark: Oklch, scheme: "light" | "dark", surface: Oklch): string[] {
  const out: string[] = [];
  const [lo, hi] = CHART_RULES.band[scheme];
  const L = oklabOf(mark)[0] * 100;
  if (L < lo || L > hi) out.push(`lightness ${L.toFixed(1)} is outside ${lo}–${hi}`);
  if (mark[1] < CHART_RULES.chromaFloor) out.push(`chroma ${mark[1].toFixed(3)} is below ${CHART_RULES.chromaFloor}`);
  const r = contrast(toRgb(mark), toRgb(surface));
  if (r < CHART_RULES.surface) out.push(`${r.toFixed(2)}:1 on the surface is below ${CHART_RULES.surface}:1`);
  return out;
}

/** OKLab distance x100 for normal vision, and the smaller of the protan and deutan simulations. */
export function separation(a: Oklch, b: Oklch): { normal: number; cvd: number } {
  const normal = deltaE(oklabOf(a), oklabOf(b));
  const cvd = Math.min(
    ...(["protan", "deutan"] as const).map((k) =>
      deltaE(oklabOf(simulateCvd(a, k), true), oklabOf(simulateCvd(b, k), true))
    )
  );
  return { normal, cvd };
}

export const apart = (a: Oklch, b: Oklch) => {
  const s = separation(a, b);
  return s.normal >= CHART_RULES.normalMin && s.cvd >= CHART_RULES.cvdMin;
};

/** Every order of a list (24 for the four hues after a custom accent). */
export function permutations<T>(items: readonly T[]): T[][] {
  if (items.length <= 1) return [[...items]];
  return items.flatMap((x, i) =>
    permutations([...items.slice(0, i), ...items.slice(i + 1)]).map((rest) => [x, ...rest])
  );
}
