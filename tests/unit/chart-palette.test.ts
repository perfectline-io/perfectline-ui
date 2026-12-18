import { describe, expect, test } from "bun:test";
import { CHART_RULES, markProblems, separation } from "../../src/config/palette.ts";
import { CHART_ORDER, THEMES } from "../../src/tokens/colors.ts";

/*
 * The categorical chart palette must stay readable: every series hue inside a lightness band with real chroma,
 * at least 3:1 against the chart surface, and each pair of neighbours in the series order far enough apart for
 * normal vision (OKLab distance x100 >= 15) and for red-green colour blindness (>= 8 after simulation).
 * The rules and the Machado (2009) simulation live in src/config/palette.ts, so `pl-ui theme` checks a
 * project's custom accent with exactly the same code.
 */
describe("chart palette", () => {
  for (const t of THEMES) {
    test(`${t.name}: every hue in the band, chromatic, and 3:1 on the surface`, () => {
      for (const [name, c] of Object.entries(t.chart)) {
        expect({ name, problems: markProblems(c, t.scheme, t.colors.surface) }).toEqual({ name, problems: [] });
      }
    });

    for (const [accent, order] of Object.entries(CHART_ORDER)) {
      test(`${t.name} / ${accent}: neighbours stay apart, also for colour-blind readers`, () => {
        for (let i = 1; i < order.length; i++) {
          const pair = `${order[i - 1]}-${order[i]}`;
          const s = separation(
            t.chart[order[i - 1] as keyof typeof t.chart],
            t.chart[order[i] as keyof typeof t.chart]
          );
          expect({ pair, normal: s.normal >= CHART_RULES.normalMin }).toEqual({ pair, normal: true });
          expect({ pair, cvd: s.cvd >= CHART_RULES.cvdMin }).toEqual({ pair, cvd: true });
        }
      });
    }
  }
});
