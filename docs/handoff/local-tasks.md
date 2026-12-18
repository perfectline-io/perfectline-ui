# Tasks for the local session (ui-local)

Read `AGENTS.md` and `docs/handoff/build-plan.md` first. Then take the first open task in `~/handoffs/ui-local.md`, read only what it names, write it, run `bun run test` and `bun run typecheck`, commit only its files, tick it, and only then read the next one. Every task is plain TypeScript run by Bun, with no new dependencies. Tests use `bun:test`. A test that needs a temporary folder makes it with `mkdtempSync(join(tmpdir(), "pl-ui-"))` and removes it in `afterAll`.

Look at `tests/unit/contrast.test.ts` and `scripts/build.ts` for the style: small functions, `node:fs` and `node:path`, comments that say why.

## T1: token rules test

File: `tests/unit/token-rules.test.ts`. It checks the rules from AGENTS.md mechanically. Use `bun test tests/unit/token-rules.test.ts` while you work.

1. **No colour literals outside `src/tokens/`.** Scan `src/base/*.css`, `src/components/*.css`, `src/motion/*.css`, `src/charts/*.css` and `blocks/*/*/block.css`. Strip `/* … */` comments first. Inside declaration values (the text after `:` up to `;` or `}` within a rule), fail on: `#` followed by 3, 4, 6 or 8 hex digits; any of `rgb( rgba( hsl( hsla( hwb( lab( lch( oklab( oklch(`; and the CSS named colours as whole words (put the 148 names in a `Set`; `transparent`, `currentColor`, `currentcolor`, `inherit` are allowed). The failure message lists `file:line: value`.
2. **Everything is layered.** In the same files, after stripping comments, the only things allowed at brace depth 0 are: `@layer NAME { … }`, a `@layer a, b, c;` statement, `@keyframes NAME { … }`, `@property --NAME { … }`, `@font-face { … }`. Anything else at depth 0 (a plain rule, a top-level `@media`) fails with `file:line`. Write a tiny brace-depth scanner; skip braces inside strings.
3. **Kebab-case names.** Every file and folder under `src`, `blocks`, `scripts`, `tests`, `site` and `skills` matches `^[a-z0-9]+(-[a-z0-9]+)*(\.[a-z0-9]+)*$`, except `README.md` and `SKILL.md`.
4. **Block folders are complete.** For every `blocks/<group>/<id>/`: `block.html` and `meta.json` exist; `meta.json` parses and has `id` (equal to the folder name), `group` (equal to the parent folder name), `family` (string), `title` (string), `description` (string), `uses` (array of strings) and `tags` (array of strings); `block.html` contains none of `<html`, `<head`, `<body`, `<script`, `<style`.

The test must pass on the repo as it is now (some folders are still empty: then it simply checks nothing there). Prove each rule works once: put a bad file in a temporary copy (or call your checker functions on strings) and expect the failure. Export the checker functions from the test file's own helper `tests/unit/rules.ts` so both the test and those self-checks use them.

Commit: `test: enforce token, layer, naming and block-folder rules`.

## T2: icons

Files: `scripts/icons.ts`, `tests/unit/icons.test.ts`.

Blocks write icons as placeholders, `{{icon:NAME}}` or `{{icon:NAME EXTRA CLASSES}}` (for example `{{icon:arrow-right icon-sm}}`). `scripts/build.ts` already calls `expandIcons(html)` from `scripts/icons.ts` when that file exists.

- Export `iconSvg(name: string, extraClass?: string): string` and `expandIcons(html: string, file?: string): string`.
- Icons come from `node_modules/lucide-static/icons/NAME.svg` (ISC license). Read each file once (cache in a `Map`). Take only the inner children of its `<svg>` element, drop comments, and collapse whitespace between tags.
- Output exactly: `<svg class="icon EXTRA" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">INNER</svg>`; without extra classes the class is just `icon`.
- An unknown name throws `Error('Unknown icon "NAME" in FILE')` (FILE is `file` or `"(no file)"`). A name must match `^[a-z0-9-]+$`.
- Tests: one placeholder, two placeholders, extra classes, unknown icon throws, text without placeholders is unchanged, the output has no `width`/`height` attributes.

Commit: `feat(build): inline Lucide icons from {{icon:…}} placeholders`.

## T3: copy check

Files: `scripts/copy-index.ts`, `tests/unit/copy-check.test.ts`.

The repo must never contain a class list or image from the licensed examples in `~/ui-examples`. The index stores only SHA-256 hashes, never the examples' text, so it is safe to keep.

- `scripts/copy-index.ts` exports `normalizeClassList(s: string): string | null` (split on whitespace, drop empty, unique, sort, join with one space; return `null` when fewer than 4 classes), `extractClassLists(text: string): string[]` (every value of `class="…"`, `class='…'`, `className="…"`, `className='…'`, ``className={`…`}`` with no `${` inside, and `className={'…'}`/`className={"…"}`), and `buildIndex(examplesDir: string): Index` where `Index = { built: string; classLists: string[]; images: string[] }` holds sorted SHA-256 hex hashes of the normalized class lists (from `.jsx .tsx .js .ts .vue .html` files) and of the bytes of image files (`.png .jpg .jpeg .webp .avif .gif .svg`). Skip `node_modules`, `.next` and dot folders. When run as a script it writes `.cache/ui-examples-index.json` (the folder is gitignored).
- The examples folder is `process.env.UI_EXAMPLES ?? join(homedir(), "ui-examples")`.
- The test: if `.cache/ui-examples-index.json` is missing and the examples folder exists, build and write it; if neither exists, skip with a message saying so. Then scan this repo's `src`, `blocks`, `site` and `skills` (not `node_modules`, `dist`, `site-dist`) for class lists in `.html .css .ts .tsx .md` files and for image files, hash them the same way, and fail on any hash in the index with `file:line`.
- Unit tests for `normalizeClassList` and `extractClassLists` with made-up strings.

Commit: `test: fail when a class list or image from the licensed examples appears`.

## T4: size budget

Files: `size-budget.json`, `scripts/size.ts`, `tests/unit/size.test.ts`.

`size-budget.json`, exactly:

```json
{
  "gzip": {
    "perfectline-ui.css": 48000,
    "tokens.css": 3500,
    "base.css": 3000,
    "core.css": 700,
    "components.css": 22000,
    "motion.css": 3000,
    "charts.css": 3000,
    "components/*.css": 1800,
    "motion/*.css": 1200,
    "charts/*.css": 1500,
    "blocks/*/*/block.css": 1500,
    "js/*.js": 1200
  }
}
```

- `scripts/size.ts` exports `measure(distDir: string, budget: Budget): Row[]` with `Row = { file: string; gzip: number; budget: number; ok: boolean }`. A pattern's `*` matches exactly one path segment. Files that match no pattern are not listed. Size is `Bun.gzipSync(bytes, { level: 9 }).length`.
- Run as a script (`bun scripts/size.ts`): build first (`import { build } from "./build.ts"`), then print a table sorted by size (file, gzip bytes, budget, ok) and exit 1 if any row is over.
- The test builds once in `beforeAll`, then expects every row to be ok (the message lists the rows over budget), and tests the pattern matching on a temporary folder with fake files.

Commit: `test: gzip size budget for every module`.

## T5: registry

Files: `scripts/registry.ts`, `tests/unit/registry.test.ts`.

`scripts/build.ts` calls `buildRegistry(distDir)` at the end of a build, when this file exists. It writes a registry in shadcn's format, so `shadcn add <url>` works as well as our own CLI (T6). The registry reads the built files in `dist/`, never `src/`.

Items (names are unique):

| Item | type | files (path in dist → target in the user's project) | registryDependencies |
|---|---|---|---|
| `tokens` | `registry:theme` | `tokens.css` → `styles/perfectline/tokens.css` | none |
| `base` | `registry:style` | `base.css` → `styles/perfectline/base.css` | `tokens` |
| one per `dist/components/NAME.css`, named `NAME` | `registry:ui` | that file → `styles/perfectline/components/NAME.css` | `base`, plus the names in a first-line comment `/* requires: a, b */` of `src/components/NAME.css` if present |
| one per `dist/motion/NAME.css`, named `motion-NAME` | `registry:style` | → `styles/perfectline/motion/NAME.css` | `base` |
| one per `dist/charts/NAME.css`, named `chart-NAME` | `registry:ui` | → `styles/perfectline/charts/NAME.css` | `base` |
| one per block folder `dist/blocks/GROUP/ID/`, named `ID` | `registry:block` | `block.html` → `perfectline/blocks/ID.html`, and `block.css` → `styles/perfectline/blocks/ID.css` if it exists | `base` plus each name in `meta.json`'s `uses` |

- Each item file `dist/registry/NAME.json`: `{ "$schema": "https://ui.shadcn.com/schema/registry-item.json", "name", "type", "title", "description", "registryDependencies", "files": [{ "path", "type": "registry:file", "target", "content" }], "meta": { "group"? } }`. For blocks, `title` and `description` come from `meta.json` and `meta.group` is the block group; for the others, `title` is the name in sentence case and `description` is empty.
- `dist/registry/index.json`: `{ "$schema": "https://ui.shadcn.com/schema/registry.json", "name": "perfectline", "homepage": "https://ethan-perfectline-ui-docs.dev.perfectline.io", "items": [ … the same objects without `content` … ] }`, items sorted by name.
- A `uses` or `requires` name that doesn't exist as an item: throw with the block or component that asked for it.
- Tests (build first): every item file parses, names are unique, every dependency exists, no file content is empty, index and item files agree.

Commit: `feat(registry): shadcn-format registry for every module and block`.

## T6: the pl-ui CLI

Files: `src/cli/pl-ui.ts`, `tests/unit/cli.test.ts`.

`scripts/build.ts` bundles it to `dist/cli/pl-ui.js` (Node target), which `package.json` exposes as the `pl-ui` command. Node built-ins only (`node:fs`, `node:path`, `node:util` `parseArgs`, `fetch`).

- `pl-ui list [GROUP]`: one line per item from the registry index: name, type, title. GROUP filters on `type` without the `registry:` prefix or on `meta.group`.
- `pl-ui info NAME`: the item as JSON, without file contents.
- `pl-ui add NAME… [--dir PATH] [--dry-run] [--force]`: resolve `registryDependencies` recursively (each item once, dependencies before dependants), then write each file's `content` to `DIR/target` (DIR defaults to the current folder; make parent folders). An existing identical file is skipped; an existing different file is not touched unless `--force`, and it is listed. `--dry-run` only prints what would happen. The output ends with a summary line: written, skipped, conflicts.
- `--registry DIR|URL` on every command: default is the registry next to the CLI (`new URL("../registry/", import.meta.url)`). With a URL, fetch `index.json` and `NAME.json` from it.
- Unknown command or name: a clear message and exit code 1. `pl-ui --help`: usage.
- Export the functions (`loadIndex`, `resolve`, `add`) so the tests call them directly; the tests build a tiny fake registry in a temporary folder and add into another one.

Commit: `feat(cli): pl-ui list, info and add`.

## Rules for the JS helpers (T7 onward)

Each helper is one file `src/js/NAME.ts`, bundled by `scripts/build.ts` to `dist/js/NAME.js` (ESM, minified, browser). Budget: 1200 bytes gzip each (`bun scripts/size.ts`). No dependencies, no classes unless they help, no `any`.

- Importing the module wires it up once for the whole page (event delegation on `document`, so elements added later work too). A second import or call does nothing. It also exports `init(root: Document | HTMLElement = document): () => void`, which does the same and returns a cleanup that removes every listener it added (frameworks call it themselves).
- Guard the browser globals so importing in Bun's test runner doesn't throw: `if (typeof document !== "undefined") init();`.
- Keep the logic that can be tested without a browser in small exported pure functions and test those in `tests/unit/js-NAME.test.ts`. The DOM wiring is checked later by the coordinator's Playwright run; don't add a DOM library.
- Respect `prefers-reduced-motion: reduce` wherever you start a transition.

## T7: theme switcher

Files: `src/js/theme.ts`, `tests/unit/js-theme.test.ts`.

Three settings, each stored in `localStorage` and written as an attribute on `<html>`:

| Setting | Key | Values | Attribute | Default |
|---|---|---|---|---|
| theme | `pl-theme` | `light`, `dark`, `dim`, `system` | `data-theme` (removed for `system`) | `system` |
| accent | `pl-accent` | `iris`, `ember`, `jade`, `mono` | `data-accent` | `iris` |
| corners | `pl-corners` | `sharp`, `balanced`, `soft` | `data-corners` (removed for `sharp`) | `sharp` |

- Export `type Settings = { theme: Theme; accent: Accent; corners: Corners }`, `read(storage: Pick<Storage, "getItem">): Settings` (unknown or missing values fall back to the default; storage that throws counts as empty), and `attributes(s: Settings): Record<"data-theme" | "data-accent" | "data-corners", string | null>` (null means remove).
- Export `set(partial: Partial<Settings>)`: merges into the current settings, stores them (ignore storage errors), applies the attributes to `document.documentElement`, updates the controls (below), and dispatches `new CustomEvent("pl:theme", { detail: settings })` on `document`. If only the theme changes, `document.startViewTransition` exists and reduced motion is not asked for, do the attribute change inside `document.startViewTransition(() => …)`; core.css already times that crossfade.
- Controls, found by delegation: a click on `[data-set-theme]`, `[data-set-accent]` or `[data-set-corners]` calls `set` with that attribute's value; a `change` on `<select data-theme-select>` / `data-accent-select` / `data-corners-select` does the same with the select's value. After every `set`, and once at `init`, buttons get `aria-pressed="true"` when their value is the current one (else `"false"`), and selects get the current value.
- At `init`, apply the stored settings once (without the view transition). The page should also have the inline snippet below in `<head>` so there is no flash before the module loads; export it as `BOOT_SNIPPET` (a string) so the docs site can inline the same text: `try{var d=document.documentElement,s=localStorage,t=s.getItem("pl-theme"),a=s.getItem("pl-accent"),c=s.getItem("pl-corners");if(t&&t!=="system")d.dataset.theme=t;if(a)d.dataset.accent=a;if(c&&c!=="sharp")d.dataset.corners=c}catch(e){}`.
- When the theme is `system`, nothing else is needed: the CSS follows `prefers-color-scheme` when `data-theme` is absent.
- Tests: `read` with empty storage, valid values, invalid values, throwing storage; `attributes` for `system` and `sharp` (null) and for others; `BOOT_SNIPPET` is a string that `new Function(...)` can parse.

Commit: `feat(js): theme, accent and corners switcher`.

## T8: spotlight

Files: `src/js/spotlight.ts`, `tests/unit/js-spotlight.test.ts`.

Sets `--x` and `--y` (in px, relative to the element's border box) on `.spotlight` elements as a mouse pointer moves, for `src/motion/spotlight.css`.

- One passive `pointermove` listener on the root. Ignore events whose `pointerType` isn't `"mouse"`. Throttle with `requestAnimationFrame`: remember the latest event, handle it once per frame.
- The element is `event.target.closest(".spotlight")`. If the target is inside a `.spotlight-group`, update every `.spotlight` inside that group instead (each relative to its own rect), so the light spills into neighbouring cards.
- Export `localPoint(rect: { left: number; top: number }, clientX: number, clientY: number): { x: string; y: string }` returning e.g. `{ x: "12px", y: "40px" }` (rounded to whole px), and use it for every element.
- Tests: `localPoint` with a few rects and points (negative values allowed when the pointer is outside the element, which is what makes the group spill work).

Commit: `feat(js): pointer spotlight`.

## T9: tabs

Files: `src/js/tabs.ts`, `tests/unit/js-tabs.test.ts`. The markup contract is the "Markup" section of `site/docs/components/tabs.md`; read it first.

- Delegated `click` and `keydown` on the root. A tab is `target.closest('[role="tab"]')` inside a `[role="tablist"]`; skip tabs with `aria-disabled="true"` or `disabled`.
- Selecting a tab: in its tablist, the chosen tab gets `aria-selected="true"` and loses `tabindex`; every other tab gets `aria-selected="false"` and `tabindex="-1"`. The panel named by each tab's `aria-controls` gets `hidden` removed (chosen) or set (others). Then dispatch `new CustomEvent("pl:tab", { bubbles: true, detail: { tab, panel } })` on the tablist.
- Click selects. Keys move focus only (manual activation): ArrowRight/ArrowLeft (ArrowDown/ArrowUp when the tablist has `aria-orientation="vertical"`), wrapping round, plus Home and End; Enter and Space select the focused tab and `preventDefault()`. In a right-to-left context (`getComputedStyle(tablist).direction === "rtl"`) left and right swap.
- Export the pure parts and test them: `nextIndex(current: number, count: number, key: string, vertical: boolean, rtl: boolean): number | null` (null for keys it doesn't handle; skip-disabled is done by the caller by trying again) and `isSelectKey(key: string): boolean`.

Commit: `feat(js): keyboard and click handling for ARIA tabs`.
