import { describe, expect, test } from "bun:test";
import { iconFor, remaining } from "../../src/js/toast.ts";

describe("remaining", () => {
  test("the time left when paused partway through", () => {
    expect(remaining(5000, 1000, 3000)).toBe(3000);
  });

  test("the full total when paused at once", () => {
    expect(remaining(5000, 1000, 1000)).toBe(5000);
  });

  test("clamps at zero when more than the total has passed", () => {
    expect(remaining(5000, 1000, 7000)).toBe(0);
  });
});

describe("iconFor", () => {
  test("one icon per tone", () => {
    expect(iconFor("success")).toBe("circle-check");
    expect(iconFor("warning")).toBe("triangle-alert");
    expect(iconFor("error")).toBe("circle-x");
    expect(iconFor("info")).toBe("info");
  });

  test("no tone and unknown tones fall back to info", () => {
    expect(iconFor()).toBe("info");
    expect(iconFor("nonsense")).toBe("info");
  });
});
