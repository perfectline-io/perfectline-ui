import { describe, expect, test } from "bun:test";
import { attributes, BOOT_SNIPPET, read } from "../../src/js/theme.ts";

const empty = { getItem: () => null };
const fromMap = (map: Record<string, string | null>) => ({ getItem: (key: string) => map[key] ?? null });
const throwing = {
  getItem: (): never => {
    throw new Error("storage denied");
  },
};

describe("theme read", () => {
  test("empty storage gives the defaults", () => {
    expect(read(empty)).toEqual({ theme: "system", accent: "iris", corners: "sharp" });
  });

  test("valid values are kept", () => {
    const storage = fromMap({ "pl-theme": "dark", "pl-accent": "ember", "pl-corners": "soft" });
    expect(read(storage)).toEqual({ theme: "dark", accent: "ember", corners: "soft" });
  });

  test("invalid values fall back to the defaults", () => {
    const storage = fromMap({ "pl-theme": "banana", "pl-accent": "nope", "pl-corners": "round" });
    expect(read(storage)).toEqual({ theme: "system", accent: "iris", corners: "sharp" });
  });

  test("a missing value falls back, a present one is kept", () => {
    const storage = fromMap({ "pl-theme": "dim", "pl-accent": null, "pl-corners": "balanced" });
    expect(read(storage)).toEqual({ theme: "dim", accent: "iris", corners: "balanced" });
  });

  test("a throwing storage counts as empty", () => {
    expect(read(throwing)).toEqual({ theme: "system", accent: "iris", corners: "sharp" });
  });
});

describe("theme attributes", () => {
  test("system theme and sharp corners remove their attribute", () => {
    expect(attributes({ theme: "system", accent: "iris", corners: "sharp" })).toEqual({
      "data-theme": null,
      "data-accent": "iris",
      "data-corners": null,
    });
  });

  test("a real theme and corners set the attribute", () => {
    expect(attributes({ theme: "dim", accent: "jade", corners: "balanced" })).toEqual({
      "data-theme": "dim",
      "data-accent": "jade",
      "data-corners": "balanced",
    });
  });

  test("every setting always has a key", () => {
    const attrs = attributes({ theme: "light", accent: "mono", corners: "soft" });
    expect(Object.keys(attrs).sort()).toEqual(["data-accent", "data-corners", "data-theme"]);
  });
});

describe("BOOT_SNIPPET", () => {
  test("is a string new Function can parse", () => {
    expect(typeof BOOT_SNIPPET).toBe("string");
    expect(() => new Function(BOOT_SNIPPET)).not.toThrow();
  });
});
