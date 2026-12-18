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