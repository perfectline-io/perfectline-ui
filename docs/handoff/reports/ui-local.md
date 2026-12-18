# ui-local report — T1–T6

Written 2026-12-18 14:31 by ui-local (OpenCode).

## Done

All six coding tasks from `docs/handoff/local-tasks.md` are committed on main; `bun run test` (68 tests, 7 files) and `bun run typecheck` pass at the end of the work.

- T1 `aeda0db` test: enforce token, layer, naming and block-folder rules (`tests/unit/rules.ts`, `tests/unit/token-rules.test.ts`).
- T2 `88fd483` feat(build): inline Lucide icons from {{icon:…}} placeholders (`scripts/icons.ts`, `tests/unit/icons.test.ts`).
- T3 `7066e32` test: fail when a class list or image from the licensed examples appears (`scripts/copy-index.ts`, `tests/unit/copy-check.test.ts`; the index cache `.cache/ui-examples-index.json` holds 5739 class lists and 268 image hashes built from `~/ui-examples`; the repo scan found nothing).
- T4 `963fa04` test: gzip size budget for every module (`size-budget.json`, `scripts/size.ts`, `tests/unit/size.test.ts`; every module is under budget; `bun scripts/size.ts` works standalone).
- T5 `6ee4d63` feat(registry): shadcn-format registry for every module and block (`scripts/registry.ts`, `tests/unit/registry.test.ts`; the `requires:` comment path and the unknown-dependency throw verified on a fake tree).
- T6 `ac434f4` feat(cli): pl-ui list, info and add (`src/cli/pl-ui.ts`, `tests/unit/cli.test.ts`; the bundled CLI was checked by hand: `node dist/cli/pl-ui.js --help|list|info`).

Mid-session the coordinator committed `e719e8d` (icon, icon tile, button, spinner, join components) and `025f486` (docs): my size, registry and CLI tests pass with them, and the components are under budget.

## Defaults I applied

- T1: the 148 named colours are the CSS Color 4 list including rebeccapurple, excluding system colours; the block.html check forbids `<html|head|body|script|style` only when not followed by a letter; a `:` at paren depth 0 is a declaration colon. (Already reported in the old handoff.)
- T2: whitespace between tags collapses to one space; an invalid name (not `^[a-z0-9-]+$`) throws the same `Unknown icon "NAME" in FILE` error.
- T3: the test builds and writes the index on first use when the cache is missing; class-list failures are reported as `file:line`, image failures as the file alone; the index is rebuilt only by `bun scripts/copy-index.ts`.
- T4: `measure` returns rows sorted by file path; the script prints them by gzip size descending; the first matching pattern wins (patterns are disjoint by design).
- T5: sentence case means first letter up, rest untouched (`motion-accordion` → `Motion-accordion`); dependencies are deduplicated (`base` plus `requires`/`uses`); index items are the item objects minus `content` only (they keep `$schema`).
- T6: `pl-ui` with no command prints usage and exits 1 (`--help` exits 0); the summary line prints even on `--dry-run`; targets are trusted (no path-traversal guard beyond `resolve`).

## Outside my files

`bun run lint` fails repo-wide and is not part of my done-criteria: the repo has no `biome.json`, so Biome's defaults (tabs, 80 columns) flag the coordinator's own files (`src/base/*.css`, `dist/`, `scripts/build.ts`). My files follow the existing repo style (spaces, long lines), so they are not the cause. A decision on lint config (or dropping the lint script) belongs to the coordinator/Ethan.

## Needs Ethan

None.

# ui-local report — T7–T15

Written 2026-12-18 14:56 by ui-local (OpenCode).

## Done

All nine coding tasks from `docs/handoff/local-tasks.md` (T7 onward) are committed on main; `bun run test` (148 tests, 18 files) and `bun run typecheck` pass at the end of the work.

- T7 `d4ffb04` feat(js): theme, accent and corners switcher (`src/js/theme.ts`, `tests/unit/js-theme.test.ts`).
- T8 `0587d56` feat(js): pointer spotlight (`src/js/spotlight.ts`, `tests/unit/js-spotlight.test.ts`).
- T9 `6ab9658` feat(js): keyboard and click handling for ARIA tabs (`src/js/tabs.ts`, `tests/unit/js-tabs.test.ts`).
- T10 `bca06ca` feat(js): copy buttons for code blocks (`src/js/copy.ts`, `tests/unit/js-copy.test.ts`).
- T11 `39150f2` feat(js): invoker command and light-dismiss fallback for dialogs (`src/js/dialog.ts`, `tests/unit/js-dialog.test.ts`).
- T12 `ae08dec` feat(js): place dropdowns where anchor positioning is missing (`src/js/popover-anchor.ts`, `tests/unit/js-popover-anchor.test.ts`).
- T13 `36f4a4a` feat(js): toasts (`src/js/toast.ts`, `tests/unit/js-toast.test.ts`); the coordinator gave `js/toast.js` its own 1500 B gzip ceiling in `6dfb52e` because the five inline icons put it just over the shared 1200, so it fits as written.
- T14 `ae94e95` feat(js): command palette filtering and keys (`src/js/command.ts`, `tests/unit/js-command.test.ts`).
- T15 `896b4be` feat(js): ApexCharts options from our tokens (`src/js/apex-theme.ts`, `tests/unit/js-apex-theme.test.ts`).

Mid-session the token-rules test failed once on another session's untracked `blocks/app/shell-sidebar` WIP (missing `meta.json`); it was green again by the end of this session, so it was not mine to fix and nothing was touched.

## Defaults I applied

- T8 spotlight: the pointermove handler takes `Event` and narrows with `instanceof PointerEvent`; a group spill updates every `.spotlight` descendant of the group, not the group itself; no `.spotlight` ancestor does nothing.
- T9 tabs: a vertical tablist ignores Left/Right; `count < 1` gives null; `current` is normalized by modulo; Enter/Space on a disabled tab is skipped entirely; re-selecting the chosen tab is not guarded; the skip-disabled retry runs in the same direction at most `tabs.length` times.
- T10 copy: `data-copied` is set valueless; one module-level lazily created `span.sr-only[aria-live=polite]` on `<body>`, cleared before each write; a missing `navigator.clipboard` announces "Copy failed"; null or empty text does nothing; an invalid selector in `data-copy` is not guarded.
- T11 dialog: feature checks run inside `init`; the click listener is registered only when at least one fallback is needed; light dismiss needs the event target to be the dialog element itself; a point exactly on the rect edge counts as inside.
- T12 popover anchor: `place(button, panel, viewport, {end, top, rtl})` is pure and exported; `GAP = 4`, `MARGIN = 8`; end alignment is `end !== rtl`; flip only when the other side fits, then clamp; `init` no-ops when `CSS.supports("position-area: block-end")`; while open it re-places on document scroll (capture, passive) and window resize, with inline `margin: 0`.
- T13 toasts: durations default 5000 (8000 with an action), `0` stays; pause on pointerenter/focusin, resume with the time left on pointerleave/focusout; the oldest toast is the first `.toast:not([data-leaving])` in the toaster and is dismissed by clicking its `.toast-close`; max 3; the toaster is the first `.toaster`, else a new `section.toaster` (`aria-live="polite"`, `aria-label="Notifications"`) appended to `<body>`; only fixed icon strings go through `innerHTML`, every option text uses `textContent`; `toast()` returns the dismiss function and there is no `init`.
- T14 command palette: `matches` splits on spaces and drops empty words (an empty or whitespace-only query matches everything); `step` returns the first/last visible option when nothing is active (`current < 0`) and null for non-arrow keys or zero options; the active index is derived from `aria-selected="true"` in the DOM (no per-dialog state map); `aria-activedescendant` is removed when no option is active; Cmd/Ctrl+K `preventDefault()`s only when it actually opens, and any open `dialog[open]` in the document blocks it; the key is matched case-insensitively.
- T15 ApexCharts: `Tokens.muted` comes from `--color-muted` (the chart CSS uses it for axis and legend label text) and `chartMuted` from `--color-chart-muted`, kept for apps; the hidden probe is removed after reading (the only thing removed); a null `getContext("2d")` falls back to the computed colour string; `onThemeChange` watches `(prefers-color-scheme: dark)`; `apexOptions` always returns `fill` opacity 1 — area charts spread in the exported `areaFill` (`opts` has no area flag); `scheme` is the raw `color-scheme` string.

## Outside my files

T13 doc mismatch: the spec's toast error icon is `circle-x` while `site/docs/components/toast.md` examples show `{{icon:circle-alert}}`; the spec won in the code, the doc belongs to whoever owns `site/`.

## Needs Ethan

None: the gzip question is settled (the coordinator committed `js/toast.js: 1500` in `6dfb52e`).