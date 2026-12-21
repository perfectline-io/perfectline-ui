import { describe, expect, test } from "bun:test";
import { draw, lineAlpha, lineCount, options, type Pen, waveY } from "../../src/js/waves.ts";

const style = (values: Record<string, string>) => ({ getPropertyValue: (name: string) => values[name] ?? "" });

describe("waves options", () => {
  test("defaults when the custom properties are missing or no number", () => {
    expect(options(style({}))).toEqual({ gap: 14, opacity: 0.12, speed: 1 });
    expect(options(style({ "--waves-gap": "wide", "--waves-speed": "" }))).toEqual({
      gap: 14,
      opacity: 0.12,
      speed: 1,
    });
  });

  test("reads them, with or without a px unit", () => {
    const o = options(style({ "--waves-gap": " 20px", "--waves-opacity": "0.2", "--waves-speed": "0" }));
    expect(o).toEqual({ gap: 20, opacity: 0.2, speed: 0 });
  });

  test("a gap of zero can't ask for endless lines", () => {
    expect(options(style({ "--waves-gap": "0" })).gap).toBe(4);
  });
});

describe("waves geometry", () => {
  test("the line count follows the height, at least 8", () => {
    expect(lineCount(840, 14)).toBe(60);
    expect(lineCount(20, 14)).toBe(8);
  });

  test("lines are brightest through the middle", () => {
    expect(lineAlpha(30, 60, 0.12)).toBeCloseTo(0.12);
    expect(lineAlpha(0, 60, 0.12)).toBeCloseTo(0.048);
    expect(lineAlpha(45, 60, 0.12)).toBeLessThan(lineAlpha(31, 60, 0.12));
  });

  test("a line stays near its own height and moves with time", () => {
    for (let i = 0; i < 60; i++) {
      const base = (i / 59) * 840;
      expect(Math.abs(waveY(i, 60, 840, 0.4, 7) - base)).toBeLessThanOrEqual(18 + 9 + 25);
    }
    expect(waveY(30, 60, 840, 0.4, 1)).not.toBe(waveY(30, 60, 840, 0.4, 2));
  });
});

describe("waves draw", () => {
  test("clears, then strokes one line per gap in the colour it is given", () => {
    const calls: string[] = [];
    const alphas: number[] = [];
    const pen = {
      strokeStyle: "",
      globalAlpha: 1,
      lineWidth: 0,
      clearRect: () => calls.push("clear"),
      beginPath: () => undefined,
      moveTo: () => undefined,
      lineTo: () => calls.push("line"),
      stroke: () => alphas.push(pen.globalAlpha),
    };
    draw(pen as Pen, 1000, 280, 0, "oklch(95.5% 0.003 255)", { gap: 14, opacity: 0.12, speed: 1 });
    expect(calls[0]).toBe("clear");
    expect(alphas.length).toBe(20);
    expect(Math.max(...alphas)).toBeCloseTo(0.12);
    expect(calls.filter((c) => c === "line").length).toBe(20 * 50);
    expect(pen.strokeStyle).toBe("oklch(95.5% 0.003 255)");
  });
});
