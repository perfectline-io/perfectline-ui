import { describe, expect, test } from "bun:test";
import { cellNumber, sortOrder } from "../../src/js/sort.ts";

describe("cellNumber", () => {
  test("reads numbers with units, currency and separators", () => {
    expect(cellNumber("$1,240.00")).toBe(1240);
    expect(cellNumber(" 12 ms")).toBe(12);
    expect(cellNumber("0.02%")).toBe(0.02);
    expect(cellNumber("−3.5")).toBe(-3.5);
  });

  test("words are not numbers", () => {
    expect(cellNumber("us-east")).toBeNull();
    expect(cellNumber("")).toBeNull();
  });
});

describe("sortOrder", () => {
  test("numbers sort by size, not by their first digit", () => {
    expect(sortOrder(["9 ms", "112 ms", "64 ms"], false)).toEqual([0, 2, 1]);
    expect(sortOrder(["9 ms", "112 ms", "64 ms"], true)).toEqual([1, 2, 0]);
  });

  test("one word in the column makes it sort as text", () => {
    expect(sortOrder(["b", "10", "a"], false)).toEqual([1, 2, 0]);
  });

  test("empty cells stay last in both directions", () => {
    expect(sortOrder(["", "2", "1"], false)).toEqual([2, 1, 0]);
    expect(sortOrder(["", "2", "1"], true)).toEqual([1, 2, 0]);
  });

  test("dates, times and versions sort as text, not by their first number", () => {
    expect(sortOrder(["2026-12-09", "2026-12-12", "2026-11-30"], false)).toEqual([2, 0, 1]);
    expect(sortOrder(["03:50", "03:05"], false)).toEqual([1, 0]);
    expect(sortOrder(["1.10.0", "1.2.0"], false)).toEqual([1, 0]);
  });

  test("equal values keep their order in both directions", () => {
    expect(sortOrder(["1", "1", "0"], false)).toEqual([2, 0, 1]);
    expect(sortOrder(["1", "1", "0"], true)).toEqual([0, 1, 2]);
  });
});
