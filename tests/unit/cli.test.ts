import { afterAll, describe, expect, test } from "bun:test";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { check, collapseIcons, findIcons, iconSvg, inlineIconsInFiles, search, show } from "../../src/cli/agent.ts";
import { add, loadIndex, parseRegistry, resolve } from "../../src/cli/pl-ui.ts";

let root = "";
let registryDir = "";
let projectDir = "";

const reg = () => parseRegistry(registryDir);

const item = (name: string, type: string, deps: string[], target: string, content: string, group?: string) => ({
  name,
  type,
  title: name,
  description: "",
  registryDependencies: deps,
  files: [{ path: `${name}.css`, type: "registry:file", target, content }],
  ...(group ? { meta: { group } } : {}),
});

const TOKENS = item("tokens", "registry:theme", [], "styles/perfectline/tokens.css", ":root { --x: 1; }");
const BASE = item("base", "registry:style", ["tokens"], "styles/perfectline/base.css", "* { box-sizing: border-box; }");
const BUTTON = item(
  "button",
  "registry:ui",
  ["base"],
  "styles/perfectline/components/button.css",
  ".btn { color: red; }"
);
const HERO = item(
  "hero",
  "registry:block",
  ["button"],
  "perfectline/blocks/hero.html",
  `<div class="hero">hi</div>`,
  "marketing"
);

afterAll(() => {
  if (root) rmSync(root, { recursive: true, force: true });
});

// A tiny fake registry in a temporary folder; projects are added into another folder.
root = mkdtempSync(join(tmpdir(), "pl-ui-"));
registryDir = join(root, "registry");
projectDir = join(root, "project");
mkdirSync(registryDir);
for (const it of [TOKENS, BASE, BUTTON, HERO]) writeFileSync(join(registryDir, `${it.name}.json`), JSON.stringify(it));
writeFileSync(
  join(registryDir, "index.json"),
  JSON.stringify({
    $schema: "https://ui.shadcn.com/schema/registry.json",
    name: "perfectline",
    homepage: "https://example.com",
    items: [TOKENS, BASE, BUTTON, HERO],
  })
);

describe("pl-ui", () => {
  test("loadIndex reads the index", async () => {
    const index = await loadIndex(reg());
    expect(index.items.map((i) => i.name)).toEqual(["tokens", "base", "button", "hero"]);
  });

  test("resolve puts dependencies before dependants, each item once", async () => {
    const items = await resolve(reg(), ["hero", "tokens"]);
    expect(items.map((i) => i.name)).toEqual(["tokens", "base", "button", "hero"]);
  });

  test("an unknown name throws", async () => {
    await expect(resolve(reg(), ["nope"])).rejects.toThrow('unknown registry item "nope"');
  });

  test("add writes the item and its dependencies into the project", async () => {
    const lines: string[] = [];
    const result = await add(reg(), ["button"], { dir: projectDir, log: (l) => lines.push(l) });
    expect(result.written).toHaveLength(3);
    expect(result.conflicts).toHaveLength(0);
    expect(readFileSync(join(projectDir, "styles/perfectline/tokens.css"), "utf8")).toBe(":root { --x: 1; }");
    expect(readFileSync(join(projectDir, "styles/perfectline/components/button.css"), "utf8")).toBe(
      ".btn { color: red; }"
    );
    expect(lines.at(-1)).toBe("3 written, 0 skipped, 0 conflicts");
  });

  test("an identical file is skipped, a different one conflicts unless --force", async () => {
    const lines: string[] = [];
    const again = await add(reg(), ["button"], { dir: projectDir, log: (l) => lines.push(l) });
    expect({ written: again.written.length, skipped: again.skipped.length }).toEqual({ written: 0, skipped: 3 });

    writeFileSync(join(projectDir, "styles/perfectline/base.css"), "* { box-sizing: content-box; }");
    const conflict = await add(reg(), ["base"], { dir: projectDir, log: (l) => lines.push(l) });
    expect(conflict.conflicts).toHaveLength(1);
    expect(readFileSync(join(projectDir, "styles/perfectline/base.css"), "utf8")).toBe(
      "* { box-sizing: content-box; }"
    );
    expect(lines.at(-1)).toBe("0 written, 1 skipped, 1 conflicts");

    const forced = await add(reg(), ["base"], { dir: projectDir, force: true, log: () => {} });
    expect(forced.written).toHaveLength(1);
    expect(readFileSync(join(projectDir, "styles/perfectline/base.css"), "utf8")).toBe("* { box-sizing: border-box; }");
  });

  test("dry-run prints what would happen and writes nothing", async () => {
    const fresh = join(root, "fresh");
    const lines: string[] = [];
    const result = await add(reg(), ["hero"], { dir: fresh, dryRun: true, log: (l) => lines.push(l) });
    expect(result.written).toHaveLength(4);
    expect(existsSync(fresh)).toBe(false);
    expect(lines.at(-1)).toBe("4 written, 0 skipped, 0 conflicts");
  });

  test("a target outside the project is refused before anything is written", async () => {
    for (const target of ["../escape.css", "/etc/escape.css", "styles/../../escape.css"]) {
      const bad = item("bad", "registry:ui", ["base"], target, "x");
      writeFileSync(join(registryDir, "bad.json"), JSON.stringify(bad));
      const dir = join(root, "guarded");
      await expect(add(reg(), ["bad"], { dir, log: () => {} })).rejects.toThrow("outside the project");
      expect(existsSync(dir)).toBe(false);
    }
    rmSync(join(registryDir, "bad.json"));
  });

  test("an item name that is not kebab-case is refused", async () => {
    await expect(resolve(reg(), ["../tokens"])).rejects.toThrow("invalid item name");
  });
});

describe("pl-ui theme", () => {
  const CLI = join(import.meta.dir, "../../src/cli/pl-ui.ts");
  const run = (dir: string, ...args: string[]) => {
    const p = Bun.spawnSync(["bun", CLI, ...args, "--dir", dir], { stdout: "pipe", stderr: "pipe" });
    return { code: p.exitCode, out: `${p.stdout.toString()}${p.stderr.toString()}` };
  };
  const themeDir = () => {
    const d = join(root, `theme-${Math.random().toString(36).slice(2, 8)}`);
    mkdirSync(d);
    return d;
  };

  test("--init writes a starter config with the $schema line, then theme.css, and the checks pass", () => {
    const dir = themeDir();
    const r = run(dir, "theme", "--init");
    expect(r.code).toBe(0);
    const config = JSON.parse(readFileSync(join(dir, "perfectline.config.json"), "utf8"));
    expect(config.$schema).toBe("./node_modules/@perfectline-io/ui/dist/config.schema.json");
    const css = readFileSync(join(dir, "styles/perfectline/theme.css"), "utf8");
    expect(css).toStartWith("/* Generated by `pl-ui theme` from perfectline.config.json.");
    expect(css).toContain("@layer theme, base, components, utilities;\n@layer theme {");
    expect(r.out).toContain("checks passed");
    expect(run(dir, "theme", "--init").code).toBe(1); // never overwrites a config
  });

  test("without a config it says how to start", () => {
    const r = run(themeDir(), "theme");
    expect(r.code).toBe(1);
    expect(r.out).toContain("pl-ui theme --init");
  });

  test("a failing check warns but still writes; --strict exits 1", () => {
    const dir = themeDir();
    writeFileSync(join(dir, "perfectline.config.json"), JSON.stringify({ accent: "#ffd400" }));
    const loose = run(dir, "theme");
    expect(loose.code).toBe(0);
    expect(loose.out).toMatch(
      /light: accent link text on base-200: \d\.\d\d:1 \(needs 4\.5:1\); nearest passing accent: oklch/
    );
    expect(existsSync(join(dir, "styles/perfectline/theme.css"))).toBe(true);
    expect(run(dir, "theme", "--strict").code).toBe(1);
  });

  test("a config with mistakes lists them all and writes nothing", () => {
    const dir = themeDir();
    writeFileSync(join(dir, "cfg.json"), JSON.stringify({ accent: "blue", radius: "round" }));
    const r = run(dir, "theme", "--config", "cfg.json", "--out", "theme.css");
    expect(r.code).toBe(1);
    expect(r.out).toContain("2 problem(s)");
    expect(existsSync(join(dir, "theme.css"))).toBe(false);
  });

  test("add writes theme.css too when the project has a config", async () => {
    const dir = themeDir();
    writeFileSync(join(dir, "perfectline.config.json"), JSON.stringify({ accent: "ember" }));
    const p = Bun.spawnSync(["bun", CLI, "add", "tokens", "--dir", dir, "--registry", registryDir], { stdout: "pipe" });
    expect(p.exitCode).toBe(0);
    expect(readFileSync(join(dir, "styles/perfectline/theme.css"), "utf8")).toContain(
      "--color-accent: var(--accent-ember);"
    );
  });
});

describe("pl-ui show, search, icon and check", () => {
  // A tiny fake dist: one stylesheet, one block with an inlined icon, one docs page, two icons.
  const dist = join(root, "dist");
  const SUN = '<circle cx="12" cy="12" r="4" />';
  const svg = (inner: string, extra?: string) => iconSvg("sun", inner, extra);
  mkdirSync(join(dist, "blocks/marketing/hero-test"), { recursive: true });
  mkdirSync(join(dist, "docs/components"), { recursive: true });
  mkdirSync(join(dist, "icons"), { recursive: true });
  writeFileSync(join(dist, "perfectline-ui.css"), ".btn{}.btn-primary{}.card{}.icon{}.section{}.hero-test-copy{}");
  writeFileSync(
    join(dist, "blocks/marketing/hero-test/block.html"),
    `<section class="section hero-test"><p class="hero-test-copy">${svg(SUN, "icon-sm")}Hello</p></section>\n`
  );
  writeFileSync(
    join(dist, "blocks/marketing/hero-test/meta.json"),
    JSON.stringify({ id: "hero-test", uses: ["button"], tags: ["test"] })
  );
  writeFileSync(join(dist, "docs/components/button.md"), "---\ntitle: Button\n---\n\nUse {{icon:sun}} buttons.\n");
  writeFileSync(join(dist, "icons/lucide.json"), JSON.stringify({ sun: SUN, moon: '<path d="M1 1" />' }));
  const entry = (name: string, kind: string, title: string, path: string, words: string) => ({
    name,
    kind,
    title,
    description: `${title}.`,
    path,
    words,
  });
  writeFileSync(
    join(dist, "docs/index.json"),
    JSON.stringify([
      entry("button", "component", "Button", "components/button.md", "button actions btn btn-primary"),
      entry("hero-test", "block:marketing", "Test hero", "blocks/marketing/hero-test", "hero-test marketing hero test"),
    ])
  );
  const page = (name: string, html: string) => {
    const f = join(root, name);
    writeFileSync(f, html);
    return f;
  };
  const HEAD = '<link rel="stylesheet" href="node_modules/@perfectline-io/ui/dist/perfectline-ui.css">';

  test("iconSvg matches what the build inlines", async () => {
    const { iconSvg: buildSvg } = await import("../../scripts/icons.ts");
    const lucide = readFileSync(join(import.meta.dir, "../../node_modules/lucide-static/icons/sun.svg"), "utf8");
    const inner = lucide
      .slice(lucide.indexOf(">", lucide.indexOf("<svg")) + 1, lucide.lastIndexOf("</svg>"))
      .replace(/<!--[\s\S]*?-->/g, "")
      .replace(/\s+/g, " ")
      .trim();
    expect(iconSvg("sun", inner, "icon-sm")).toBe(buildSvg("sun", "icon-sm"));
  });

  test("a solid icon has its own wrapper, and goes back to its name", () => {
    const other = join(root, "solid");
    mkdirSync(join(other, "icons"), { recursive: true });
    writeFileSync(join(other, "icons/phosphor.json"), JSON.stringify({ "ph-cube": '<path d="M2 2" />' }));
    const cube = iconSvg("ph-cube", '<path d="M2 2" />', "cover-icon");
    expect(cube).toContain('viewBox="0 0 256 256" fill="currentColor"');
    expect(collapseIcons(cube, other)).toBe("{{icon:ph-cube cover-icon}}");
  });

  test("show prints a block with its header and icons as placeholders, or inlined", () => {
    const text = show(dist, "hero-test") ?? "";
    expect(text).toContain("<!-- hero-test (marketing block): Test hero");
    expect(text).toContain("Uses: button");
    expect(text).toContain("{{icon:sun icon-sm}}Hello");
    expect(show(dist, "blocks/marketing/hero-test", { inline: true })).toContain(svg(SUN, "icon-sm"));
  });

  test("show prints a docs page, by name or path, and null for an unknown name", () => {
    expect(show(dist, "button")).toContain("Use {{icon:sun}} buttons.");
    expect(show(dist, "components/button.md", { inline: true })).toContain(`Use ${svg(SUN)} buttons.`);
    expect(show(dist, "nothing-here")).toBeNull();
  });

  test("search needs every word when it can, and ranks name hits first", () => {
    expect(search(dist, "hero").map((e) => e.name)).toEqual(["hero-test"]);
    expect(search(dist, "btn-primary").map((e) => e.name)).toEqual(["button"]);
    expect(search(dist, "hero nothing").map((e) => e.name)).toEqual(["hero-test"]);
    expect(search(dist, "zzz")).toEqual([]);
  });

  test("icon placeholders inline in files; unknown names are reported and left", () => {
    const f = page("icons.html", "<p>{{icon:sun}} {{icon:moon icon-lg}} {{icon:nope}}</p>");
    const [r] = inlineIconsInFiles(dist, [f]);
    expect(r?.count).toBe(2);
    expect(r?.unknown).toEqual(["nope"]);
    const out = readFileSync(f, "utf8");
    expect(out).toContain(svg(SUN));
    expect(out).toContain(svg('<path d="M1 1" />', "icon-lg"));
    expect(collapseIcons(out, dist)).toBe("<p>{{icon:sun}} {{icon:moon icon-lg}} {{icon:nope}}</p>");
    expect(findIcons(dist, "su")).toEqual(["sun"]);
  });

  test("check is silent on a clean page", () => {
    const f = page(
      "clean.html",
      `<html><head>${HEAD}<style>.mine { gap: var(--space-2); color: var(--color-muted); }</style></head>
<body><section class="section hero-test mine"><button class="btn" aria-label="Light">${svg(SUN)}</button>
<a class="btn btn-primary" href="/start">Start</a><img src="a.svg" alt=""></section></body></html>`
    );
    expect(check(dist, [f])).toEqual([]);
  });

  test("check reports unknown classes, colours, a missing stylesheet and markup slips, with lines", () => {
    const f = page(
      "messy.html",
      `<html><head><style>
.mine { color: #ff0000; border-color: rgb(0 0 0); white-space: nowrap; }
</style></head>
<body class="btn-primry mine" style="background: white">
<button class="btn">${svg(SUN)}</button>
<a href="/x"><svg class="icon"></svg></a>
<img src="a.png">
<p id="dup">{{icon:sun}}</p><p id="dup"></p>
</body></html>`
    );
    const lines = check(dist, [f]).map((p) => `${p.line}: ${p.message}`);
    expect(lines).toContain(
      "1: no PerfectLine stylesheet: link node_modules/@perfectline-io/ui/dist/perfectline-ui.css in <head>"
    );
    expect(lines.some((l) => l.startsWith("2: colour value in your CSS (color: #ff0000)"))).toBe(true);
    expect(lines.some((l) => l.startsWith("2: colour value in your CSS (border-color: rgb(0 0 0))"))).toBe(true);
    expect(lines.some((l) => l.includes("white-space"))).toBe(false);
    expect(lines).toContain('4: class "btn-primry" is not in the package or your CSS; did you mean "btn-primary"?');
    expect(lines.some((l) => l.startsWith("4: colour value in a style attribute (background: white)"))).toBe(true);
    expect(lines.some((l) => l.startsWith("5: <button> has no accessible name"))).toBe(true);
    expect(lines.some((l) => l.startsWith("6: <a> has no accessible name"))).toBe(true);
    expect(lines.some((l) => l.startsWith("7: <img> without alt"))).toBe(true);
    expect(lines.some((l) => l.startsWith('8: id "dup" is used twice'))).toBe(true);
    expect(lines.some((l) => l.startsWith("8: icons not inlined ({{icon:sun}})"))).toBe(true);
  });

  test("check reads linked stylesheets of the page and CSS files given directly", () => {
    writeFileSync(join(root, "site.css"), ".own-thing {\n  color: oklch(0.5 0.1 200);\n}\n");
    const f = page("linked.html", `${HEAD}<link rel="stylesheet" href="site.css"><div class="own-thing"></div>`);
    const problems = check(dist, [f]);
    expect(problems.map((p) => [p.file.endsWith("site.css"), p.line])).toEqual([[true, 2]]);
    expect(check(dist, [join(root, "site.css")]).length).toBe(1);
  });

  test("check --bundled leaves the bundled stylesheet alone and still finds the rest", () => {
    writeFileSync(join(root, "Base.a1b2.css"), ":root { --color-muted: oklch(46% 0.01 255); }");
    const f = page(
      "bundled.html",
      `<html><head><link rel="stylesheet" href="/Base.a1b2.css"></head>
<body class="btn-primry"></body></html>`
    );
    const messages = (bundled: boolean) => check(dist, [f], { bundled }).map((p) => p.message);
    expect(messages(false).some((m) => m.startsWith("no PerfectLine stylesheet"))).toBe(true);
    expect(messages(true)).toEqual([
      'class "btn-primry" is not in the package or your CSS; did you mean "btn-primary"?',
    ]);
  });

  test("the CLI prints check problems as file:line and exits 1, and 0 with nothing when clean", () => {
    const CLI = join(import.meta.dir, "../../src/cli/pl-ui.ts");
    const run = (...args: string[]) => {
      const p = Bun.spawnSync(["bun", CLI, ...args], {
        stdout: "pipe",
        stderr: "pipe",
        env: { ...process.env, PL_UI_DIST: dist },
      });
      return { code: p.exitCode, out: p.stdout.toString() + p.stderr.toString() };
    };
    const clean = page("cli-clean.html", `${HEAD}<p class="btn">x</p>`);
    expect(run("check", clean)).toEqual({ code: 0, out: "" });
    const bad = page("cli-bad.html", `${HEAD}\n<p class="nope-x">x</p>`);
    const r = run("check", bad);
    expect(r.code).toBe(1);
    expect(r.out).toContain(`${bad}:2: class "nope-x" is not in the package or your CSS`);
    expect(run("show", "hero-test").out).toContain("{{icon:sun icon-sm}}");
    expect(run("search", "hero").out).toContain("hero-test");
    expect(run("icon", "sun").out.trim()).toBe(svg(SUN));
  });
});
