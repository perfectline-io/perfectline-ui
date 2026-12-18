import { describe, expect, test } from "bun:test";
import { textToCopy } from "../../src/js/copy.ts";

describe("textToCopy", () => {
  test("strips one trailing newline", () => {
    expect(textToCopy("const a = 1;\n")).toBe("const a = 1;");
  });

  test("leaves text without a trailing newline alone", () => {
    expect(textToCopy("const a = 1;")).toBe("const a = 1;");
  });

  test("strips only one", () => {
    expect(textToCopy("line\n\n")).toBe("line\n");
  });

  test("keeps inner newlines", () => {
    expect(textToCopy("a\nb\nc")).toBe("a\nb\nc");
  });

  test("empty text stays empty", () => {
    expect(textToCopy("")).toBe("");
  });
});
