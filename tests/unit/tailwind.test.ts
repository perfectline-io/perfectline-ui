import { beforeAll, describe, expect, test } from "bun:test";
import { join } from "node:path";
import { compile } from "@tailwindcss/node";
import { build } from "../../scripts/build.ts";

const ROOT = join(import.meta.dir, "../..");
let out = "";

// Compile the adapter the way an app does: Tailwind first, then ours, and ask for a few utilities.
beforeAll(async () => {
  await build();
  const compiler = await compile(`@import "tailwindcss";\n@import "./dist/tailwind.css";\n`, {
    base: ROOT,
    onDependency: () => {},
  });
  out = compiler.build([
    "bg-base-200",
    "dark:bg-base-300",
    "rounded-box",
    "text-muted",
    "border-border",
    "shadow-md",
    "shadow-card",
    "font-display",
    "animate-fade-up",
    "bg-chart-1",
    "bg-chart-ink",
  ]);
});

const rule = (selector: string) => {
  const i = out.indexOf(`${selector} {`);
  return i < 0 ? "" : out.slice(i, out.indexOf("}", i) + 1);
};

describe("Tailwind adapter", () => {
  test("colour, radius and border utilities read our live tokens", () => {
    expect(rule(".bg-base-200")).toContain("background-color: var(--color-base-200)");
    expect(rule(".text-muted")).toContain("color: var(--color-muted)");
    expect(rule(".border-border")).toContain("border-color: var(--color-border)");
    expect(rule(".rounded-box")).toContain("border-radius: var(--radius-box)");
    expect(rule(".font-display")).toContain("var(--font-display)");
  });

  test("dark: matches the dark and dim themes and the system setting", () => {
    const i = out.indexOf(".dark\\:bg-base-300");
    expect(i).toBeGreaterThan(-1);
    const block = out.slice(i, i + 400);
    expect(block).toContain('[data-theme="dark"]');
    expect(block).toContain('[data-theme="dim"]');
    expect(block).toContain("prefers-color-scheme: dark");
  });

  test("shadow utilities follow the theme instead of a frozen light value", () => {
    expect(rule(".shadow-md")).toContain("--tw-shadow: var(--shadow-md)");
    expect(rule(".shadow-card")).toContain("--tw-shadow: var(--shadow-card)");
  });

  test("our theme blocks come after Tailwind's own variables, so they win", () => {
    const tailwindVars = out.indexOf("--color-base-100");
    const darkTheme = out.search(/\[data-theme="?dark"?\]\s*\{/);
    expect(tailwindVars).toBeGreaterThan(-1);
    expect(darkTheme).toBeGreaterThan(tailwindVars);
  });

  test("chart colours follow theme and accent", () => {
    expect(rule(".bg-chart-1")).toContain("background-color: var(--color-chart-1)");
    expect(rule(".bg-chart-ink")).toContain("background-color: var(--color-chart-ink)");
  });

  test("animation utilities exist", () => {
    expect(rule(".animate-fade-up")).toContain("animation: var(--animate-fade-up)");
  });
});
