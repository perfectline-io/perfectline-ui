---
title: Getting started
description: Install the package, link the stylesheet, set the theme before first paint, and add components or whole blocks with the CLI.
---

PerfectLine UI is plain CSS. There is nothing to configure before the first page works: link one stylesheet, write the classes, and the page follows the visitor's light or dark setting. Everything else on this page is optional.

## Install

```bash
npm install @perfectline-io/ui
# or
bun add @perfectline-io/ui
```

The package has no runtime dependencies. It holds the CSS in `dist/`, small optional scripts in `dist/js/`, the blocks in `dist/blocks/`, a registry in `dist/registry/` and the `pl-ui` command.

## Link the stylesheet

The bundle has the tokens, the base styles, every component, motion, the charts and the block styles, in about 42 kB gzipped:

```html
<link rel="stylesheet" href="/node_modules/@perfectline-io/ui/dist/perfectline-ui.css">
```

With a bundler, import it instead: `@import "@perfectline-io/ui";` in CSS or `import "@perfectline-io/ui/perfectline-ui.css"` in JavaScript. The Geist fonts come along from `dist/fonts/`; leave out `fonts.css` (or override `--font-sans` and `--font-mono`) to use your own.

To ship less, import the layers you need and one file per component:

```css
@import "@perfectline-io/ui/tokens.css";
@import "@perfectline-io/ui/base.css";
@import "@perfectline-io/ui/components/button.css";
@import "@perfectline-io/ui/components/card.css";
```

Everything sits in the cascade layers `theme`, `base`, `components` and `utilities`, declared in that order. Your own CSS, written outside a layer, always wins without `!important`.

## Theme, accent and corners

Three attributes on `<html>` choose the look. Without them the page uses the light or dark theme the system asks for, the iris accent and sharp corners.

| Attribute | Values |
|---|---|
| `data-theme` | `light`, `dark`, `dim` (leave it out to follow the system) |
| `data-accent` | `iris`, `ember`, `jade`, `mono` |
| `data-corners` | `balanced`, `soft` (leave it out for sharp) |

Any element can carry `data-theme` to switch a part of the page: code blocks use `data-theme="dark"` to stay dark in the light theme.

To let visitors choose, load `dist/js/theme.js` and give buttons `data-set-theme`, `data-set-accent` or `data-set-corners`. It stores the choice and marks the pressed button. Put its boot line in `<head>` so the first paint already has the stored theme:

```html
<script>try{var d=document.documentElement,s=localStorage,t=s.getItem("pl-theme"),a=s.getItem("pl-accent"),c=s.getItem("pl-corners");if(t&&t!=="system")d.dataset.theme=t;if(a)d.dataset.accent=a;if(c&&c!=="sharp")d.dataset.corners=c}catch(e){}</script>
<script type="module" src="/node_modules/@perfectline-io/ui/dist/js/theme.js"></script>

<button class="btn btn-sm" data-set-theme="dark">Dark</button>
```

The [Theming guide](/guides/theming/) covers your own accent colour, radius and fonts.

## Add pieces with the CLI

`pl-ui` copies components and blocks into your project, with what they depend on, so you own the files and can change them:

```bash
npx pl-ui list              # everything in the registry
npx pl-ui list marketing    # one block group
npx pl-ui info pricing-three-tiers
npx pl-ui add button card   # components
npx pl-ui add hero-split-code
```

```bash
npx pl-ui show button           # a component's docs page (a motion, chart or guide works too)
npx pl-ui show hero-split-code  # a block's markup, ready to paste
npx pl-ui search pricing        # components and blocks that match, best first
npx pl-ui check page.html       # problems in your pages; silent when clean
npx pl-ui check --bundled dist/index.html   # the same for pages Vite, Astro or Next.js built
```

CSS lands in `styles/perfectline/` (tokens, base, `components/`, `motion/`, `blocks/`), block markup in `perfectline/blocks/`. Import the CSS files in that order: tokens, base, then the rest. `--dir` adds into another folder and `--dry-run` shows what would be written.

## Use a block

A block is a section of a page: markup that uses the components, plus a little block CSS when its layout needs it. Open one under Blocks, check it at phone width with the width buttons, then copy its markup or add it with the CLI. Change the copy, links and images; keep the class names, since the block CSS hangs on them.

The code samples on this site fold each icon's SVG into `…` to stay readable. The copy button copies the whole SVG.

## Icons

Icons are inline SVG from Lucide, drawn with `class="icon"` so they take the text colour and size. Size one with `--icon-size` (for example `style="--icon-size: 1.25rem"`), and keep `aria-hidden="true"` on icons next to a text label. Icon-only buttons need an `aria-label`.

## Tailwind CSS v4

The adapter maps the tokens to Tailwind theme variables, so `bg-base-200`, `text-muted`, `border-border`, `rounded-box`, `shadow-card` and `animate-fade-up` exist and follow the theme. It brings our layers without our reset, since Tailwind has its own.

```css
@import "tailwindcss";
@import "@perfectline-io/ui/tailwind.css";
```

## Scripts

Behaviour comes from HTML first: `<dialog>`, the `popover` attribute, `<details>` and invoker commands. The scripts in `dist/js/` are small ES modules without dependencies that fill gaps. Each wires the page when imported:

| Script | What it does |
|---|---|
| `theme.js` | Theme, accent and corner buttons; remembers the choice |
| `tabs.js` | Arrow keys, Home and End for `role="tablist"`, and switching panels |
| `dialog.js` | `commandfor`/`command` and `closedby` where the browser lacks them |
| `popover-anchor.js` | Places popovers under their button where anchor positioning is missing |
| `copy.js` | Copy buttons (`data-copy`) for code blocks |
| `sort.js` | Sorts a table by the column whose `.th-sort` button is clicked |
| `filter.js` | A search field (`data-filter`) that narrows a list as you type |
| `toast.js` | `toast({ title, text, tone })` shows a toast in the page's `.toaster` |
| `command.js` | Filtering and keys for the command palette, ⌘K or Ctrl K to open |
| `spotlight.js` | Follows the pointer for `.spotlight` cards |
| `waves.js` | Draws the wave lines on `canvas.waves` |
| `cover.js` | Gives the waves of a course cover, for your build; it wires nothing |
| `apex-theme.js` | Reads the tokens into ApexCharts options, if you use ApexCharts |

```html
<script type="module" src="/node_modules/@perfectline-io/ui/dist/js/tabs.js"></script>
```
