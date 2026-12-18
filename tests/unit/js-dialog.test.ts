import { describe, expect, test } from "bun:test";
import { outside } from "../../src/js/dialog.ts";

const rect = { left: 100, top: 50, right: 300, bottom: 250 };

describe("outside", () => {
  test("a point inside the rect", () => {
    expect(outside(rect, 200, 150)).toBe(false);
  });

  test("a point on an edge counts as inside", () => {
    expect(outside(rect, 100, 150)).toBe(false);
    expect(outside(rect, 300, 250)).toBe(false);
  });

  test("a point beyond an edge is outside", () => {
    expect(outside(rect, 99, 150)).toBe(true);
    expect(outside(rect, 301, 150)).toBe(true);
    expect(outside(rect, 200, 49)).toBe(true);
    expect(outside(rect, 200, 251)).toBe(true);
  });

  test("a far corner is outside", () => {
    expect(outside(rect, 0, 0)).toBe(true);
  });
});
