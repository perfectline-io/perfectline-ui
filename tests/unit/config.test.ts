import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { compile, tokenSources } from "../../scripts/build.ts";
import { parseColor } from "../../src/config/color.ts";
import {
  CONFIG_SCHEMA,
  ConfigError,
  checkConfig,
  configFromSwitches,
  configJson,
  DEFAULT_CONFIG,
  generateTheme,
  resolveConfig,
} from "../../src/config/index.ts";
import { apart } from "../../src/config/palette.ts";
import { validate } from "../../src/config/validate.ts";
import { toHex } from "../../src/tokens/color-math.ts";
import { propsByRule } from "./config-css.ts";

const ROOT = join(import.meta.dir, "../..");
const LAYERS = "@layer theme, base, components, utilities;\n";
/** What a stylesheet declares, after the same minifier the build uses, so readable and built CSS compare. */
const declared = (css: string) => propsByRule(compile(LAYERS + css, "test.css"));
const block = (css: string, key: string) => declared(css)[key] ?? {};

describe("default config", () => {
  test("reproduces tokens.css exactly (every declaration in every rule, as of 2026-12-19)", () => {
    // The fixture is dist/tokens.css from before the config existed, read with the same parser.
    const fixture = JSON.parse(readFileSync(join(import.meta.dir, "config-tokens.fixture.json"), "utf8"));
    const now = declared(
      tokenSources()
        .map((s) => s.css)
        .join("\n")
    );
    expect(now).toEqual(fixture);
  });

  test("the schema accepts the built-in config file", () => {
    const file = JSON.parse(readFileSync(join(ROOT, "src/tokens/perfectline.config.json"), "utf8"));
    expect(validate(file, CONFIG_SCHEMA)).toEqual([]);
    expect(validate(DEFAULT_CONFIG, CONFIG_SCHEMA)).toEqual([]);
  });

  test("passes every check", () => {
    expect(checkConfig(resolveConfig())).toEqual([]);
  });
});

describe("schema", () => {
  test("names every problem with its path", () => {
    const problems = validate(
      { accent: "blue", themes: ["light", "light"], radius: { box: "1rem;}" }, tint: { hue: 400 }, extra: 1 },
      CONFIG_SCHEMA
    );
    expect(problems).toContain("/extra: unknown field");
    expect(problems).toContain("/themes: has the same item twice");
    expect(problems).toContain("/tint/hue: must be at most 360");
    expect(problems.some((p) => p.startsWith("/accent: must be"))).toBe(true);
    expect(problems.some((p) => p.startsWith("/radius: must be"))).toBe(true);
  });

  test("custom properties must be named --like-this and hold one value", () => {
    expect(validate({ vars: { "--header-height": "4rem" } }, CONFIG_SCHEMA)).toEqual([]);
    expect(validate({ vars: { "header-height": "4rem" } }, CONFIG_SCHEMA)).toEqual([
      "/vars/header-height: unknown field",
    ]);
    expect(validate({ vars: { "--x": "1px; } body { color: red" } }, CONFIG_SCHEMA)).toHaveLength(1);
  });

  test("resolveConfig throws one ConfigError listing all of them", () => {
    expect(() => resolveConfig({ accent: "#12", density: "tight" })).toThrow(ConfigError);
    try {
      resolveConfig({ accent: "#12", density: "tight" });
    } catch (e) {
      expect((e as ConfigError).problems).toHaveLength(2);
    }
  });
});

describe("colours", () => {
  test("hex, rgb, hsl and oklch read as the same colour", () => {
    const forms = ["#5b5bd6", "rgb(91 91 214)", "rgb(91, 91, 214)", "hsl(240 60% 59.8%)"];
    const hexes = forms.map((f) => toHex(parseColor(f) as [number, number, number]));
    expect(new Set(hexes)).toEqual(new Set(["#5b5bd6"]));
    expect(parseColor("oklch(55% 0.17 277)")).toEqual([55, 0.17, 277]);
    expect(parseColor("oklch(0.55 0.17 277)")?.[0]).toBeCloseTo(55, 6);
    expect(parseColor("blue")).toBeNull();
  });
});

describe("a custom accent", () => {
  test("that passes: used as given in light, stepped for dark and dim, no warnings", () => {
    const g = generateTheme({ accent: "#5b5bd6" });
    expect(g.warnings).toEqual([]);
    const light = block(g.css, "@layer theme > :root,[data-theme=light]");
    expect(light["--accent-custom"]).toBe("#5b5bd6");
    expect(light["--color-accent"]).toBe("var(--accent-custom)");
    expect(light["--color-chart-1"]).toBe("var(--color-chart-custom)");
    const dark = g.resolved.themes.find((t) => t.name === "dark");
    expect(dark?.accent.kind === "custom" && dark.accent.fill.oklch[0]).toBe(73);
  });

  test("that fails: warns with the numbers and a nearest value that passes", () => {
    const g = generateTheme({ accent: "#ffd400" });
    const light = g.warnings.filter((w) => w.theme === "light");
    expect(light.map((w) => w.subject)).toContain("accent link text on base-200");
    const w = light[0];
    expect(w?.value).toMatch(/^\d\.\d\d:1$/);
    expect(w?.fix).toMatch(/nearest passing accent: oklch\(.+\) \(#[0-9a-f]{6}\)/);
    // The suggested colour clears the light theme's accent checks.
    const hex = /#[0-9a-f]{6}/.exec(w?.fix ?? "")?.[0];
    const again = generateTheme({ accent: hex });
    expect(again.warnings.filter((x) => x.theme === "light" && x.subject.startsWith("accent"))).toEqual([]);
  });

  test("a red accent gets a chart order whose neighbours stay apart for colour-blind readers", () => {
    const g = generateTheme({ accent: "#e5484d" });
    expect(g.warnings.filter((w) => w.subject.startsWith("chart"))).toEqual([]);
    for (const t of g.resolved.themes) {
      if (t.accent.kind !== "custom") throw new Error("expected a custom accent");
      const { mark, order } = t.accent;
      const marks = order.map((h) => (h === "custom" ? mark : t.chart[h]));
      for (let i = 1; i < marks.length; i++) expect(apart(marks[i - 1] as never, marks[i] as never)).toBe(true);
      expect(new Set(order).size).toBe(5);
    }
  });

  test("an override pins one theme's accent exactly", () => {
    const g = generateTheme({ accent: "#5b5bd6", overrides: { dark: { accent: "#a5a5ff" } } });
    expect(block(g.css, "@layer theme > [data-theme=dark]")["--accent-custom"]).toBe("#a5a5ff");
  });
});

describe("status colours, tint and overrides", () => {
  test("a status colour is used in light and stepped in dark, with readable text", () => {
    const g = generateTheme({ colors: { success: "#1a7f37" } });
    expect(block(g.css, "@layer theme > :root,[data-theme=light]")["--color-success"]).toBe("#1a7f37");
    expect(g.warnings).toEqual([]);
  });

  test("a pale warning colour warns about its soft-fill text and suggests one that passes", () => {
    const w = generateTheme({ colors: { warning: "#fde047" } }).warnings;
    expect(
      w.some((x) => x.subject.startsWith("warning text on its soft fill") && x.fix?.includes("colors.warning"))
    ).toBe(true);
  });

  test("tint moves the greys' hue and strength 0 makes them pure grey", () => {
    const g = generateTheme({ tint: { hue: 30, strength: 0 } });
    expect(block(g.css, "@layer theme > :root,[data-theme=light]")["--color-base-100"]).toBe("oklch(98.6% 0 30)");
  });

  test("a per-theme colour override is written as given, and low contrast is caught", () => {
    const g = generateTheme({ overrides: { light: { colors: { muted: "#b0b0b0" } } } });
    expect(block(g.css, "@layer theme > :root,[data-theme=light]")["--color-muted"]).toBe("#b0b0b0");
    // The worst background is named: base-200, plain or under an ink tint (pressed is the darkest).
    expect(g.warnings.map((x) => x.subject).some((x) => x.startsWith("muted text on base-200"))).toBe(true);
  });
});

describe("scale, themes and the escape hatch", () => {
  test("radius preset or values, density, spacing and fonts land on :root; switches cover the rest", () => {
    const g = generateTheme({
      radius: { preset: "balanced", box: "0.5rem" },
      density: "compact",
      spacing: { gutter: "1.5rem" },
      fonts: { sans: "Inter, sans-serif" },
    });
    const root = block(g.css, "@layer theme > :root");
    expect(root["--radius-box"]).toBe(".5rem");
    expect(root["--radius-field"]).toBe(".5rem");
    expect(root["--h-md"]).toBe("2rem");
    expect(root["--gutter"]).toBe("1.5rem");
    expect(root["--font-sans"]).toBe("Inter, sans-serif");
    const all = declared(g.css);
    expect(all["@layer theme > [data-corners=sharp]"]?.["--radius-box"]).toBe(".25rem");
    expect(all["@layer theme > [data-density=comfortable]"]?.["--h-md"]).toBe("2.25rem");
  });

  test("a dark-only config is dark by default and stays dark when the OS is light", () => {
    const all = declared(generateTheme({ themes: ["dark"] }).css);
    expect(all["@layer theme > :root,[data-theme=dark]"]?.["color-scheme"]).toBe("dark");
    expect(all["@layer theme > [data-theme=light]"]).toBeUndefined();
    expect(all["@layer theme > @media(prefers-color-scheme:dark) > :root:not([data-theme])"]?.["color-scheme"]).toBe(
      "dark"
    );
  });

  test("a light-only config stays light when the OS is dark", () => {
    const all = declared(generateTheme({ themes: ["light"] }).css);
    expect(all["@layer theme > @media(prefers-color-scheme:dark) > :root:not([data-theme])"]?.["color-scheme"]).toBe(
      "light"
    );
  });

  test("dark first with the OS followed: light mode gets the light theme", () => {
    const all = declared(generateTheme({ themes: ["dim", "light"] }).css);
    expect(all["@layer theme > :root,[data-theme=dim]"]?.["color-scheme"]).toBe("dark");
    expect(all["@layer theme > @media(prefers-color-scheme:light) > :root:not([data-theme])"]?.["color-scheme"]).toBe(
      "light"
    );
  });

  test("followSystem false: the first theme whatever the OS says", () => {
    const all = declared(generateTheme({ themes: ["light", "dark"], followSystem: false }).css);
    expect(all["@layer theme > @media(prefers-color-scheme:dark) > :root:not([data-theme])"]?.["color-scheme"]).toBe(
      "light"
    );
  });

  test("vars come after everything derived, so they win", () => {
    const css = generateTheme({
      vars: { "--color-focus": "var(--color-primary)" },
      overrides: { dark: { vars: { "--header-height": "4rem" } } },
    }).css;
    const derived = css.indexOf("--color-focus: var(--color-accent)");
    expect(css.indexOf("--color-focus: var(--color-primary)")).toBeGreaterThan(derived);
    expect(css.lastIndexOf('[data-theme="dark"]')).toBeGreaterThan(derived);
    expect(block(css, "@layer theme > [data-theme=dark]")["--header-height"]).toBe("4rem");
  });
});

describe("the site's switches as a config", () => {
  test("only what differs from the defaults", () => {
    expect(configFromSwitches({ theme: "system", accent: "iris", corners: "sharp" })).toEqual({
      $schema: "./node_modules/@perfectline-io/ui/dist/config.schema.json",
    });
    const c = configFromSwitches({ theme: "dim", accent: "ember", corners: "soft" });
    expect(c).toMatchObject({ accent: "ember", themes: ["dim", "light", "dark"], followSystem: false, radius: "soft" });
    expect(
      validate(JSON.parse(configJson({ theme: "dark", accent: "mono", corners: "balanced" })), CONFIG_SCHEMA)
    ).toEqual([]);
  });
});

describe("the theming guide", () => {
  test("its example config is valid and passes every check", () => {
    const md = readFileSync(join(ROOT, "site/docs/guides/theming.md"), "utf8");
    const example = JSON.parse(/```json\n([\s\S]*?)\n```/.exec(md)?.[1] ?? "{}");
    expect(validate(example, CONFIG_SCHEMA)).toEqual([]);
    expect(generateTheme(example).warnings).toEqual([]);
  });

  test("teal and cyan accents, narrow in sRGB, still get chart marks that pass", () => {
    for (const accent of ["#0b7a75", "#06b6d4", "#14b8a6"]) {
      const chart = generateTheme({ accent }).warnings.filter((w) => w.subject.startsWith("chart"));
      expect({ accent, chart }).toEqual({ accent, chart: [] });
    }
  });
});
