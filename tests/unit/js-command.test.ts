import { describe, expect, test } from "bun:test";
import { matches, step } from "../../src/js/command.ts";

describe("matches", () => {
  test("every word of the query must appear in the text", () => {
    expect(matches("dep doc", "Deploy hooks and docs")).toBe(true);
    expect(matches("dep prod", "Deploy hooks and docs")).toBe(false);
  });

  test("query and text are lower-cased", () => {
    expect(matches("DEPLOY Hooks", "deploy hooks")).toBe(true);
  });

  test("an empty query matches everything", () => {
    expect(matches("", "anything")).toBe(true);
    expect(matches("   ", "anything")).toBe(true);
  });

  test("a word matches inside a longer word", () => {
    expect(matches("dep", "independent")).toBe(true);
  });
});

describe("step", () => {
  test("ArrowDown and ArrowUp move by one and wrap", () => {
    expect(step(0, 3, "ArrowDown")).toBe(1);
    expect(step(2, 3, "ArrowDown")).toBe(0);
    expect(step(1, 3, "ArrowUp")).toBe(0);
    expect(step(0, 3, "ArrowUp")).toBe(2);
  });

  test("no options means nothing to move to", () => {
    expect(step(0, 0, "ArrowDown")).toBeNull();
    expect(step(-1, 0, "ArrowUp")).toBeNull();
  });

  test("from no active option, down takes the first and up the last", () => {
    expect(step(-1, 3, "ArrowDown")).toBe(0);
    expect(step(-1, 3, "ArrowUp")).toBe(2);
  });

  test("other keys do not move", () => {
    expect(step(0, 3, "Enter")).toBeNull();
    expect(step(0, 3, "KeyA")).toBeNull();
  });
});
