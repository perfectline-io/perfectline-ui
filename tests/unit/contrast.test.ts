import { describe, expect, test } from "bun:test";
import { contrast, inGamut, mixOklab, mixOklch, over, toRgb } from "../../src/tokens/color-math.ts";
import { ACCENTS, COLOR_ROLES, type ColorRole, type Oklch, THEMES, type Theme } from "../../src/tokens/colors.ts";

const AA = 4.5;
const UI = 3;

const c = (t: Theme, role: ColorRole) => t.colors[role];
const ratio = (fg: Oklch, bg: Oklch) => contrast(toRgb(fg), toRgb(bg));
/** Text drawn on a soft fill (fill at `alpha` over the page). */
const onSoft = (text: Oklch, fill: Oklch, alpha: number, page: Oklch) => contrast(toRgb(text), over(fill, alpha, page));

for (const t of THEMES) {
  describe(`theme ${t.name}`, () => {
    test("every colour is inside sRGB", () => {
      for (const role of COLOR_ROLES) expect({ role, ok: inGamut(c(t, role)) }).toEqual({ role, ok: true });
      for (const a of ACCENTS) expect({ a, ok: inGamut(t.accents[a].fill) }).toEqual({ a, ok: true });
    });

    const backgrounds: ColorRole[] = ["base-100", "base-200", "base-300", "surface"];
    for (const bg of backgrounds) {
      test(`body, muted and subtle text on ${bg}`, () => {
        expect(ratio(c(t, "base-content"), c(t, bg))).toBeGreaterThanOrEqual(11);
        expect(ratio(c(t, "muted"), c(t, bg))).toBeGreaterThanOrEqual(AA);
        if (bg !== "base-300") expect(ratio(c(t, "subtle"), c(t, bg))).toBeGreaterThanOrEqual(AA);
      });
    }

    test("filled roles have readable content", () => {
      for (const role of ["primary", "secondary", "neutral", "info", "success", "warning", "error"] as const) {
        const r = ratio(c(t, `${role}-content`), c(t, role));
        expect({ role, pass: r >= AA, r: Number(r.toFixed(2)) }).toMatchObject({ role, pass: true });
      }
    });

    test("primary stands out from the page as a control", () => {
      expect(ratio(c(t, "primary"), c(t, "base-100"))).toBeGreaterThanOrEqual(UI);
    });

    for (const a of ACCENTS) {
      test(`accent ${a}: content, focus ring and links`, () => {
        const { fill, content } = t.accents[a];
        expect(ratio(content, fill)).toBeGreaterThanOrEqual(AA);
        for (const bg of ["base-100", "surface", "base-200"] as const) {
          expect(ratio(fill, c(t, bg))).toBeGreaterThanOrEqual(UI);
          const linkText = mixOklab(fill, c(t, "base-content"), 85);
          expect(ratio(linkText, c(t, bg))).toBeGreaterThanOrEqual(AA);
        }
        // Accent text on its own soft badge fill.
        const text = mixOklab(fill, c(t, "base-content"), 85);
        expect(onSoft(text, fill, 0.12, c(t, "base-100"))).toBeGreaterThanOrEqual(AA);
      });
    }

    test("status text on its soft fill (alerts, badges)", () => {
      const mixes = { info: 62, success: 62, warning: 50, error: 62 } as const;
      const alphas = { info: 0.12, success: 0.12, warning: 0.16, error: 0.12 } as const;
      for (const s of ["info", "success", "warning", "error"] as const) {
        const text = mixOklab(c(t, s), c(t, "base-content"), mixes[s]);
        for (const bg of ["base-100", "surface"] as const) {
          const r = onSoft(text, c(t, s), alphas[s], c(t, bg));
          expect({ s, bg, pass: r >= AA, r: Number(r.toFixed(2)) }).toMatchObject({ s, bg, pass: true });
        }
      }
    });
  });
}
