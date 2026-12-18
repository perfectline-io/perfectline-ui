import { describe, expect, test } from "bun:test";
import { apexOptions, areaFill, type Tokens } from "../../src/js/apex-theme.ts";

const tokens: Tokens = {
  chartColors: ["#000001", "#000002", "#000003", "#000004", "#000005"],
  ink: "#101010",
  chartMuted: "#181818",
  muted: "#202020",
  grid: "#303030",
  baseContent: "#606060",
  surface: "#404040",
  border: "#505050",
  fontSans: "Geist, sans-serif",
  fontMono: "Geist Mono, monospace",
  scheme: "light",
  reducedMotion: false,
};

describe("apexOptions", () => {
  test("multi series (the default) uses the five chart colours and shows the legend", () => {
    const options = apexOptions(tokens);
    expect(options.colors).toEqual(["#000001", "#000002", "#000003", "#000004", "#000005"]);
    expect((options.legend as { show: boolean }).show).toBe(true);
  });

  test("single series uses the ink and hides the legend", () => {
    const options = apexOptions(tokens, { series: "single" });
    expect(options.colors).toEqual(["#101010"]);
    expect((options.legend as { show: boolean }).show).toBe(false);
  });

  test("the tooltip theme follows the scheme", () => {
    expect((apexOptions(tokens).tooltip as { theme: string }).theme).toBe("light");
    expect((apexOptions({ ...tokens, scheme: "dark" }).tooltip as { theme: string }).theme).toBe("dark");
  });

  test("animations are off with reduced motion and on without it", () => {
    const animations = (options: Record<string, unknown>): { enabled: boolean } =>
      (options.chart as { animations: { enabled: boolean } }).animations;
    expect(animations(apexOptions({ ...tokens, reducedMotion: true })).enabled).toBe(false);
    expect(animations(apexOptions(tokens)).enabled).toBe(true);
  });
});

describe("areaFill", () => {
  test("the solid 0.1 fill area charts spread in", () => {
    expect(areaFill).toEqual({ type: "solid", opacity: 0.1 });
  });
});
