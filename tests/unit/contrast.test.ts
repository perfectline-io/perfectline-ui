import { describe, expect, test } from "bun:test";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { SUBTLE_TINTS, TEXT_TINTS, type TextTint } from "../../src/config/checks.ts";
import { contrast, inGamut, mixOklab, over, toRgb } from "../../src/tokens/color-math.ts";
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

    // Components lay ink tints over the backgrounds and put text on them: footers and table heads (2.5%), hover
    // and code (5%), selected rows, current links and segmented fills (8%), pressed (11%). Subtle text sits on
    // footers and hovered rows (SUBTLE_TINTS); on selected and pressed fills components use muted.
    const every = (tints: TextTint[]) =>
      (["base-100", "base-200", "surface"] as const).flatMap((bg) => tints.map((tint) => [bg, tint] as const));
    const onTints: Record<"base-content" | "muted" | "subtle", (readonly [ColorRole, TextTint])[]> = {
      "base-content": every(["footer", "hover", "selected", "pressed"]),
      muted: every(["footer", "hover", "selected", "pressed"]),
      subtle: [...SUBTLE_TINTS],
    };
    for (const [role, pairs] of Object.entries(onTints) as [
      keyof typeof onTints,
      (readonly [ColorRole, TextTint])[],
    ][]) {
      test(`${role} text on tinted surfaces`, () => {
        for (const [bg, tint] of pairs) {
          const r = contrast(toRgb(c(t, role)), over(c(t, "base-content"), TEXT_TINTS[tint], c(t, bg)));
          expect({ bg, tint, pass: r >= AA, r: Number(r.toFixed(2)) }).toMatchObject({ bg, tint, pass: true });
        }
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

test("the ink tints in the CSS are the ones measured above", () => {
  const allowed = new Set(Object.values(TEXT_TINTS).map((a) => `${+(a * 100).toFixed(1)}%`));
  const root = join(import.meta.dir, "../..");
  const files = ["src/components", "src/base"].flatMap((d) =>
    readdirSync(join(root, d))
      .filter((f) => f.endsWith(".css"))
      .map((f) => join(d, f))
  );
  files.push("src/tokens/theme-css.ts");
  const found: string[] = [];
  for (const f of files) {
    const text = readFileSync(join(root, f), "utf8");
    for (const m of text.matchAll(
      /background(?:-color)?: color-mix\(in (?:oklch|srgb), var\(--color-base-content\) ([\d.]+%), transparent\)/g
    ))
      found.push(`${f} ${m[1]}`);
    for (const m of text.matchAll(
      /"--color-(?:hover|selected|pressed)": "color-mix\(in (?:oklch|srgb), var\(--color-base-content\) ([\d.]+%), transparent\)"/g
    ))
      found.push(`${f} ${m[1]}`);
  }
  expect(found.length).toBeGreaterThan(5);
  expect(found.filter((x) => !allowed.has(x.split(" ")[1] as string))).toEqual([]);
});

test("tints over transparent mix in srgb: oklch drops the hue in Chrome", () => {
  const root = join(import.meta.dir, "../..");
  const files = ["src/components", "src/base"].flatMap((d) =>
    readdirSync(join(root, d))
      .filter((f) => f.endsWith(".css"))
      .map((f) => join(d, f))
  );
  files.push("src/tokens/theme-css.ts");
  const bad: string[] = [];
  for (const f of files) {
    const text = readFileSync(join(root, f), "utf8");
    for (const m of text.matchAll(/color-mix\(in oklch,[^)]*transparent\)/g)) bad.push(`${f} ${m[0]}`);
  }
  expect(bad).toEqual([]);
});
