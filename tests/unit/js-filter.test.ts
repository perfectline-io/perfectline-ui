import { expect, test } from "bun:test";
import { matches } from "../../src/js/filter.ts";

test("every word has to be there, in any order and any case", () => {
  expect(matches("Harbor Coffee, paid", "PAID harbor")).toBe(true);
  expect(matches("Harbor Coffee, paid", "harbor due")).toBe(false);
});

test("an empty or blank query matches everything", () => {
  expect(matches("Harbor Coffee", "")).toBe(true);
  expect(matches("Harbor Coffee", "  ")).toBe(true);
});
