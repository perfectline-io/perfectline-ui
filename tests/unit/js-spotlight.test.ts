import { describe, expect, test } from "bun:test";
import { localPoint } from "../../src/js/spotlight.ts";

describe("localPoint", () => {
  test("a point inside the element", () => {
    expect(localPoint({ left: 100, top: 50 }, 112, 90)).toEqual({ x: "12px", y: "40px" });
  });

  test("negative when the pointer is left of or above the element", () => {
    expect(localPoint({ left: 100, top: 100 }, 90, 95)).toEqual({ x: "-10px", y: "-5px" });
  });

  test("zero at the element's own origin", () => {
    expect(localPoint({ left: 7, top: 9 }, 7, 9)).toEqual({ x: "0px", y: "0px" });
  });

  test("rounds to whole pixels", () => {
    expect(localPoint({ left: 0, top: 0 }, 10.2, 20.6)).toEqual({ x: "10px", y: "21px" });
  });
});
