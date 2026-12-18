import { describe, expect, test } from "bun:test";
import { isSelectKey, nextIndex } from "../../src/js/tabs.ts";

describe("nextIndex", () => {
  test("arrows move one step and wrap round, left to right", () => {
    expect(nextIndex(0, 4, "ArrowRight", false, false)).toBe(1);
    expect(nextIndex(3, 4, "ArrowRight", false, false)).toBe(0);
    expect(nextIndex(0, 4, "ArrowLeft", false, false)).toBe(3);
    expect(nextIndex(2, 4, "ArrowLeft", false, false)).toBe(1);
  });

  test("right to left swaps the arrows", () => {
    expect(nextIndex(0, 4, "ArrowLeft", false, true)).toBe(1);
    expect(nextIndex(0, 4, "ArrowRight", false, true)).toBe(3);
  });

  test("a vertical tablist uses up and down only", () => {
    expect(nextIndex(0, 3, "ArrowDown", true, false)).toBe(1);
    expect(nextIndex(0, 3, "ArrowUp", true, false)).toBe(2);
    expect(nextIndex(1, 3, "ArrowRight", true, false)).toBeNull();
    expect(nextIndex(1, 3, "ArrowLeft", true, false)).toBeNull();
  });

  test("a horizontal tablist ignores up and down", () => {
    expect(nextIndex(1, 3, "ArrowDown", false, false)).toBeNull();
    expect(nextIndex(1, 3, "ArrowUp", false, false)).toBeNull();
  });

  test("Home and End jump to the ends", () => {
    expect(nextIndex(2, 4, "Home", false, false)).toBe(0);
    expect(nextIndex(1, 4, "End", false, false)).toBe(3);
  });

  test("keys it does not handle give null", () => {
    expect(nextIndex(1, 4, "Tab", false, false)).toBeNull();
    expect(nextIndex(1, 4, "a", false, false)).toBeNull();
  });

  test("an empty tablist gives null", () => {
    expect(nextIndex(0, 0, "ArrowRight", false, false)).toBeNull();
  });
});

describe("isSelectKey", () => {
  test("Enter and Space select", () => {
    expect(isSelectKey("Enter")).toBe(true);
    expect(isSelectKey(" ")).toBe(true);
  });

  test("other keys do not", () => {
    expect(isSelectKey("Tab")).toBe(false);
    expect(isSelectKey("ArrowRight")).toBe(false);
    expect(isSelectKey("Escape")).toBe(false);
  });
});
