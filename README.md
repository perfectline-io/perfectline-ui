# PerfectLine UI

A pure-CSS design system: Graphite themes in light, dark and dim, sharp corners by default, about fifty components, motion, CSS charts and more than a hundred ready-made page blocks for marketing sites, apps, docs, courses and shops. No runtime dependencies, a Tailwind CSS v4 adapter, and a CLI that copies pieces into your project shadcn-style.

**Building with an AI agent? Have it read `node_modules/@perfectline-io/ui/dist/AGENTS.md` first.** That one file holds the page skeleton, the rules, page recipes and every component and block in a line each; `pl-ui show`, `pl-ui search` and `pl-ui check` do the rest.

Docs and live examples: https://ui.perfectline.io

## Install

```bash
bun add @perfectline-io/ui
# or
npm install @perfectline-io/ui
```

Link the stylesheet. It holds the tokens, base styles, components, motion, charts and the block styles; the Geist fonts come along.

```html
<link rel="stylesheet" href="/node_modules/@perfectline-io/ui/dist/perfectline-ui.css">
```

With a bundler, `@import "@perfectline-io/ui";` in CSS or `import "@perfectline-io/ui/perfectline-ui.css"` in JavaScript. To ship less, import the layers and only the components you use (`@perfectline-io/ui/tokens.css`, `base.css`, `components/button.css` …). Everything sits in the cascade layers `theme, base, components, utilities`, so your own unlayered CSS always wins.

Then write the classes:

```html
<a class="btn btn-primary" href="/start">Start building</a>
<div class="card"><div class="card-body"><h2 class="heading">Deploys</h2><p class="muted">12 today</p></div></div>
```

## Themes

`data-theme="light|dark|dim"` on `<html>` picks a theme; without it the page follows the system. `data-accent` (iris, ember, jade, mono) and `data-corners` (balanced, soft) change the accent and the corners. `dist/js/theme.js` and a one-line boot script let visitors switch and remember their choice (Getting started guide on the docs site).

Your own look goes in one file, `perfectline.config.json`: accent colour, status colours, grey tint, corners, density, spacing, fonts, which themes ship, per-theme overrides. `pl-ui theme` turns it into `styles/perfectline/theme.css` and checks text contrast and the chart palette for colour-blind readers, with the nearest passing value when something fails (`--strict` exits 1). The `$schema` line gives editors autocomplete.

```bash
npx pl-ui theme --init   # a starter perfectline.config.json
npx pl-ui theme          # writes styles/perfectline/theme.css; link it after the package's CSS
```

## Tailwind CSS v4

```css
@import "tailwindcss";
@import "@perfectline-io/ui/tailwind.css";
```

The adapter maps the tokens to Tailwind's theme variables (`bg-base-200`, `text-muted`, `border-border`, `rounded-box`, `shadow-card`, `animate-fade-up`), so utilities follow the theme and the config. It brings our layers without our reset, since Tailwind has its own.

## The CLI

| Command | What it does |
|---|---|
| `pl-ui show NAME` | A block's markup, or a component's docs page with examples |
| `pl-ui search WORDS` | Find components and blocks |
| `pl-ui check FILE…` | Problems in a page: classes the package doesn't have, colour values, missing stylesheet, unnamed icon buttons, images without alt, duplicate ids; `--bundled` for pages a bundler built |
| `pl-ui icon NAME…` | Lucide icons as inline SVG; `--inline FILE` swaps `{{icon:NAME}}` placeholders |
| `pl-ui list [GROUP]` | Everything in the registry, or one block group |
| `pl-ui add NAME…` | Copy components and blocks, with what they depend on, into your project as files you own |
| `pl-ui theme` | Build and check `theme.css` from `perfectline.config.json` |

The registry is in the shadcn format (`dist/registry/`), so `shadcn add` works with it too.

## JavaScript

Behaviour comes from HTML first: `<dialog>`, the `popover` attribute, `<details>`, invoker commands. Small dependency-free ES modules in `dist/js/` fill the gaps: theme switching, ARIA tabs, dialog and popover fallbacks, copy buttons, toasts, the command palette, a pointer spotlight and wave lines. Each wires the page when imported:

```html
<script type="module" src="/node_modules/@perfectline-io/ui/dist/js/theme.js"></script>
```

## Working on this repo

`bun run build` builds `dist/`, `bun run site` the docs site into `site-dist/`, `bun run test` the unit tests, `bun run e2e` the Playwright checks, `bun run lint` and `bun run typecheck` the rest. Rules for contributors and agents working here: `AGENTS.md`.

Icons are Lucide (ISC licence, `dist/icons/LICENSE`).

The PerfectLine logo (`@perfectline-io/ui/brand/logo.svg` and `favicon.svg`) is for PerfectLine's own sites. The MIT licence does not cover it (`dist/brand/LICENSE`).

### Let one harmless value through

This is for people who commit to this repo. Every commit and every pull request is scanned for secrets, and the scan can stop something that is no secret, such as the commit hash of a model next to the word tokenizer. Skipping the hook doesn't help, because CI finds the value again. Write an exception instead:

1. Look at what the scan printed: `SECRET DETECTED in config/model.json:3 (long-value-beside-a-secret-word)`. That is the file, the line and the rule, never the value.
2. Add an exception for that rule, that file and that exact value at the end of `.gitleaks.toml`:

   ```toml
   [[allowlists]]
   description = "The commit of the tokenizer model we use"
   targetRules = ["long-value-beside-a-secret-word"]
   condition = "AND"
   paths = ['''(?:^|/)config/model\.json$''']
   regexes = ['''^0123456789abcdef0123456789abcdef01234567$''']
   ```

3. Stage both files and commit them together. If the scan now prints another rule for the same value, such as `generic-api-key`, add it to `targetRules` too: a value that two rules find needs both.
4. `Gate guard` stops the pull request until a person has looked at the value and commented `/allow` with the commit.

Keep all four parts. Without `targetRules` the whole file is skipped, real keys included. Without `condition = "AND"` the file alone is enough, and so is the value alone. Without `^` and `$` a longer value that contains yours passes too.
