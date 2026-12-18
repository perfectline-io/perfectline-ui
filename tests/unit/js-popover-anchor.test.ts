import { describe, expect, test } from "bun:test";
import { place } from "../../src/js/popover-anchor.ts";

const button = { top: 100, left: 200, right: 300, bottom: 130, width: 100, height: 30 };
const panel = { width: 160, height: 120 };
const viewport = { width: 1000, height: 800 };
const start = { end: false, top: false, rtl: false };

describe("place", () => {
  test("below the button, start edge on the button's start edge", () => {
    expect(place(button, panel, viewport, start)).toEqual({ top: 134, left: 200 });
  });

  test("dropdown-end puts the panel's end edge on the button's end edge", () => {
    expect(place(button, panel, viewport, { ...start, end: true })).toEqual({ top: 134, left: 140 });
  });

  test("dropdown-top opens above with the 4px gap", () => {
    const up = { ...button, top: 400, bottom: 430 };
    expect(place(up, panel, viewport, { ...start, top: true })).toEqual({ top: 276, left: 200 });
  });

  test("flips up when it does not fit below", () => {
    const low = { ...button, top: 700, bottom: 730 };
    expect(place(low, panel, viewport, start)).toEqual({ top: 576, left: 200 });
  });

  test("flips down when dropdown-top does not fit above", () => {
    const high = { ...button, top: 50, bottom: 80 };
    expect(place(high, panel, viewport, { ...start, top: true })).toEqual({ top: 84, left: 200 });
  });

  test("stays on the chosen side when neither side fits, then clamps", () => {
    const mid = { ...button, top: 600, bottom: 630 };
    expect(place(mid, { width: 160, height: 700 }, viewport, start)).toEqual({ top: 92, left: 200 });
  });

  test("clamps to stay 8px inside the viewport", () => {
    const right = { ...button, left: 900, right: 980, width: 80 };
    expect(place(right, panel, viewport, start)).toEqual({ top: 134, left: 832 });
    const left = { ...button, left: 2, right: 102 };
    expect(place(left, panel, viewport, start)).toEqual({ top: 134, left: 8 });
  });

  test("rtl swaps start and end", () => {
    expect(place(button, panel, viewport, { ...start, rtl: true })).toEqual({ top: 134, left: 140 });
    expect(place(button, panel, viewport, { ...start, end: true, rtl: true })).toEqual({
      top: 134,
      left: 200,
    });
  });
});
