# perfectline-ui: rules for every agent and person working here

PerfectLine UI is a pure-CSS design system: themes and tokens, base styles, components, motion, charts and page blocks, plus a Tailwind v4 adapter. No runtime dependencies. It may become a product, so everything in it must be our own work.

## Clean room (the most important rule)

- Never copy anything from `~/ui-examples/` (Tailwind Plus, Catalyst, daisyUI charts) or any other paid kit into this repo: no markup, no class lists, no copywriting, no images, no chart configs, no near-identical layouts. Their licenses forbid selling or giving away derivatives.
- What we learned from them is written down, in our own words: the design calls in `skills/perfectline-ui/references/principles.md`, the study notes behind them in `docs/principles/`. Work from those files, not from the examples.
- `tests/unit/copy-check.test.ts` fails if a long class list or an image from `~/ui-examples` shows up here.
- Icons come from `lucide-static` (ISC license), inlined as SVG. Images are our own SVG or CSS placeholders. No real company logos, no stock photos.

## How the CSS is built

- Layers, in this order, the same names Tailwind uses: `@layer theme, base, components, utilities;`. Tokens and themes go in `theme`, the reset and typography in `base`, components and blocks in `components`. Nothing of ours is unlayered, so an app's own CSS always wins.
- Class names are short, unprefixed and in daisyUI's style: a component class plus modifiers (`btn btn-primary btn-sm`, `card`, `badge badge-accent`). Block classes start with the block group (`hero-…`, `bento-…`, `pricing-…`).
- Component and block CSS uses tokens only: `var(--color-…)`, `var(--radius-…)`, `var(--space-…)`/`calc(var(--spacing) * n)`, `var(--dur-…)`, `var(--ease-…)`. No colour literals (no hex, no `oklch(` numbers, no named colours) outside `src/tokens/`. `color-mix()` of tokens is fine. A test enforces this.
- Sizes in `rem`, borders in `px`. Logical properties (`margin-inline`, `padding-block`, `inset-inline-start`) where direction matters.
- Native HTML for behaviour: `<dialog>`, the `popover` attribute, `<details>`, `:has()`, `@starting-style`, anchor positioning with a fallback. JavaScript is optional, tiny, dependency-free, and lives in `src/js/`.
- Motion is subtle and always wrapped so `prefers-reduced-motion: reduce` turns it off. Durations and easings come from tokens.
- Keyframes are global and named `pl-…` (`pl-spin` is in `button.css`). The Tailwind adapter (`src/tailwind/adapter.ts`) refers to `pl-fade-in`, `pl-fade-up`, `pl-fade-down`, `pl-scale-in`, `pl-marquee`, `pl-marquee-y` and `pl-shimmer` by name, so renaming one breaks its `animate-…` utility.
- Every interactive element has a visible `:focus-visible` ring (`--color-focus`, 2px, offset 2px).
- Light, dark and dim must all work: never assume a light background. Check both themes in the gallery.

## Files

- `src/tokens/`: `scale.css` (everything but colour), `themes/*.css`, `accents.css`, `fonts.css`.
- `src/base/`, `src/components/<name>.css`, `src/motion/<name>.css`, `src/charts/<name>.css`, `src/js/<name>.ts`, `src/tailwind/`.
- `blocks/<group>/<block-id>/`: `block.html` (the markup, a fragment, no `<html>`), optional `block.css`, and `meta.json` (see `blocks/README.md`). Block ids are kebab-case and start with their family (`hero-split-code`).
- `site/`: the docs and gallery site. `site/examples/<set>/`: whole pages made from blocks, with an `example.json` (pages, blocks, routes); the format is described in `scripts/site/examples.ts`. They are on the site, not in the package.
- The site's generator is `scripts/site.ts`. `scripts/`: build, registry, checks. `tests/unit/` (bun test), `tests/e2e/` (Playwright).
- File and folder names are kebab-case, never spaces.

## Commands

| Command | What it does |
|---|---|
| `bun run build` | Builds `dist/`: the bundle, every module on its own, the Tailwind adapter, `tokens.json`, the registry |
| `bun run site` | Build, then the docs and gallery site into `site-dist/`, then `pl-seo` (`pl-seo.config.json`) writes a Markdown twin next to every page (`index.md`) and fails when a twin and its page differ |
| `bun run test` | Unit tests: contrast of every theme, size budget, token rules, copy check, registry |
| `trun bun run test:hooks` | Tests of the secrets scan, about half a minute: after a change to `scripts/hooks/check-secrets.sh` or `.gitleaks.toml` |
| `trun bun run e2e` | Playwright: every page at 390, 768 and 1440px in light and dark: no sideways overflow, no serious axe findings; and from 320px up: no text cut off or under a button |
| `bun run lint` / `bun run typecheck` | Biome, tsc |

Heavy runs (Playwright, full builds in a loop) go through `trun`.

## Git

- Several sessions share this working tree. Stage only your own paths (`git add -- <paths>`), never `git add -A` or `git commit -a`.
- Conventional commit messages (`feat(blocks): …`, `fix(tokens): …`). No AI co-author lines or "Generated with" lines: only people appear in history.
- The remote is `origin` (github.com/perfectline-io/perfectline-ui). `main` takes squash merges from pull requests only, and each merge deploys https://ui.perfectline.io. A release is a pull request with the version bump, then a tag on the merged commit: a `v*` tag triggers `.github/workflows/release.yml`, which builds, tests and publishes `@perfectline-io/ui` to npm. Don't push a tag unless a release is intended.

## The gate

- `lefthook.yml` checks every commit: secrets, Biome, types, unit tests with a coverage floor, `fallow`, the commit message. CI (`Checks`) repeats all of it on the pull request and builds the site.
- `Gate guard` compares the checks before and after a pull request and stops one that makes them demand less, or that edits a workflow, a hook, `guard/` or a file in `guard.config.json`. It also stops a `.gitignore` line that hides a file git keeps, because Biome then skips that file, and a line that isn't plain (`*.py[cod]`, `{a,b}`); a plain harmless one such as `build/` needs nobody. See it before you push: `bun run guard`.
- The secrets scan, `scripts/hooks/check-secrets.sh` with the rules in `.gitleaks.toml`, comes from PerfectLine Gate (commit 1b268f5). Change it there and copy it again; only exceptions are added here. After a change to either file run `trun bun run test:hooks`: CI runs those tests, the commit hook doesn't.
- The first scan on a machine downloads Gitleaks 8.30.1 (8 MB, to `~/.cache/gitleaks`). When it can't, the commit is refused with one line that says why.
- The scan refuses the tokens of the providers it knows, and a long value of any other: 40 or more letters, digits, `_` or `-` close after a name with token, secret or key, on one line, as `name: value` in YAML, or in quotes alone on the next line.
- These pass, so look out for them yourself: name and value as a pair on two lines (`- name: API_TOKEN`, then `value: …`, the same in JSON), `${API_TOKEN:-…}`, a comment line between name and value that doesn't itself say token, secret or key, only a space before the token (`ENV API_TOKEN …`, `--api-token …`), `'Bearer …'`, `>-` in YAML, and a few tokens with a slash, a plus sign or a dot in them.
- A test that needs a long value puts it together at run time, as `tests/hooks/check-secrets.test.ts` does: written out, it would be refused.
- An exception for one harmless value has the four parts shown in the README under "Let one harmless value through". An agent may propose one, and leaves `/allow` to a person.
- Make the code pass, never make the gate pass: no lower floor, no skipped test, no new ignore to get to green. When a change to the gate is really wanted, say so in the pull request. A person allows it by commenting `/allow` and the commit; an agent never writes that comment, also when its login could.
- The copy check needs `~/ui-examples` or `.cache/ui-examples-index.json`. CI has neither and skips it, so commit blocks and docs from the machine that has them, and copy the index into a new worktree.
- Branch rules and merge settings live in `.github/config/`. `bun run gh:config:diff` shows what differs on GitHub; `bun run gh:config` applies it and needs Ethan's go.

## Decisions (Ethan, 2026-12-18)

Graphite base tint (faint cool, hue 255, chroma at most about 0.01), light, dark and dim themes; sharp corners by default (panels 4px, controls 6px), with balanced and soft presets; monochrome primary, accent iris by default (ember, jade, mono as switches); Geist and Geist Mono; pure CSS with a small footprint and Tailwind adapters; modular installs like shadcn; first build covers marketing, app, docs, courses and shop blocks.
