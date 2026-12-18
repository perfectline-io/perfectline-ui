import { describe, expect, test } from "bun:test";
import { contrast, toRgb } from "../../src/tokens/color-math.ts";
import { CHART_ORDER, type Oklch, THEMES } from "../../src/tokens/colors.ts";

/*
 * The categorical chart palette must stay readable: every series hue inside a lightness band with real chroma,
 * at least 3:1 against the chart surface, and each pair of neighbours in the series order far enough apart for
 * normal vision (OKLab distance x100 >= 15) and for red-green colour blindness (>= 8 after simulation).
 * The simulation is Machado, Oliveira and Fernandes (2009) at full severity, applied in linear sRGB.
 */
const BAND = { light: [43, 78], dark: [48, 70] } as const;
const CHROMA_FLOOR = 0.1;
const NORMAL_MIN = 15;
const CVD_MIN = 8;

const MACHADO = {
  protan: [
    [0.152286, 1.052583, -0.204868],
    [0.114503, 0.786281, 0.099216],
    [-0.003882, -0.048116, 1.051998],
  ],
  deutan: [
    [0.367322, 0.860646, -0.227968],
    [0.280085, 0.672501, 0.047413],
    [-0.01182, 0.04294, 0.968881],
  ],
} as const;

type V3 = [number, number, number];
const decode = (v: number) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
const linear = (c: Oklch): V3 => toRgb(c).map(decode) as V3;
const clamp = (x: number) => Math.min(1, Math.max(0, x));

function oklab([r, g, b]: V3): V3 {
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ];
}
const simulate = (rgb: V3, m: readonly (readonly number[])[]): V3 =>
  m.map((row) => clamp((row[0] ?? 0) * rgb[0] + (row[1] ?? 0) * rgb[1] + (row[2] ?? 0) * rgb[2])) as V3;
const dE = (a: V3, b: V3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) * 100;

describe("chart palette", () => {
  for (const t of THEMES) {
    const surface = toRgb(t.colors.surface);
    test(`${t.name}: every hue in the band, chromatic, and 3:1 on the surface`, () => {
      const [lo, hi] = BAND[t.scheme];
      for (const [name, c] of Object.entries(t.chart)) {
        const L = oklab(linear(c))[0] * 100;
        expect({ name, inBand: L >= lo && L <= hi }).toEqual({ name, inBand: true });
        expect({ name, chroma: c[1] >= CHROMA_FLOOR }).toEqual({ name, chroma: true });
        expect({ name, contrast: contrast(toRgb(c), surface) >= 3 }).toEqual({ name, contrast: true });
      }
    });

    for (const [accent, order] of Object.entries(CHART_ORDER)) {
      test(`${t.name} / ${accent}: neighbours stay apart, also for colour-blind readers`, () => {
        for (let i = 1; i < order.length; i++) {
          const a = linear(t.chart[order[i - 1] as keyof typeof t.chart]);
          const b = linear(t.chart[order[i] as keyof typeof t.chart]);
          const pair = `${order[i - 1]}-${order[i]}`;
          expect({ pair, normal: dE(oklab(a), oklab(b)) >= NORMAL_MIN }).toEqual({ pair, normal: true });
          const cvd = Math.min(
            dE(oklab(simulate(a, MACHADO.protan)), oklab(simulate(b, MACHADO.protan))),
            dE(oklab(simulate(a, MACHADO.deutan)), oklab(simulate(b, MACHADO.deutan)))
          );
          expect({ pair, cvd: cvd >= CVD_MIN }).toEqual({ pair, cvd: true });
        }
      });
    }
  }
});
