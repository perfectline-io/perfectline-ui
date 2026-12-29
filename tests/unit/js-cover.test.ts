import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { HEIGHT, WIDTH, waves } from "../../src/js/cover.ts";
import { contrast, toRgb } from "../../src/tokens/color-math.ts";

describe("cover waves", () => {
  test("a name always gives the same five waves, another name others", () => {
    expect(waves("Game systems")).toHaveLength(5);
    expect(waves("Game systems")).toEqual(waves("Game systems"));
    expect(waves("Game systems")).not.toEqual(waves("First games"));
  });

  test("every wave spans the drawing and closes at the bottom, whatever the name", () => {
    for (const name of ["", "C++", "Été 🎮"]) {
      for (const d of waves(name)) {
        expect(d).toMatch(new RegExp(`^M0 [\\d.-]+(C[\\d. -]+){4}V${HEIGHT}H0z$`));
        expect(d).toContain(` ${WIDTH} `);
      }
    }
  });
});

describe("cover colours", () => {
  test("the name reads on both ends of every subject (4.5:1)", () => {
    const css = readFileSync(join(import.meta.dir, "../../src/tokens/covers.css"), "utf8");
    const colours = new Map(
      [...css.matchAll(/--cover-([\w-]+): oklch\(([\d.]+)% ([\d.]+) ([\d.]+)\)/g)].map(([, name, l, c, h]) => [
        name,
        toRgb([Number(l), Number(c), Number(h)]),
      ])
    );
    const ink = colours.get("ink");
    if (!ink) throw new Error("no --cover-ink");
    colours.delete("ink");
    expect(colours.size).toBe(10);
    for (const [name, rgb] of colours) expect(contrast(ink, rgb), name).toBeGreaterThan(4.5);
  });
});
