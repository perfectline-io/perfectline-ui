# Blocks

A block is one finished page section (a hero, a pricing table, a settings form, a product grid) built from our components. People copy it into a page with `pl-ui add <id>` or `shadcn add`, so each block must work on its own, in every theme, at every width.

Read `AGENTS.md` (clean room, CSS rules) and the design calls in `skills/perfectline-ui/references/principles.md` before writing one. Work from the study notes in `docs/principles/` and the component docs in `site/docs/`; never open `~/ui-examples` or any other kit. A block is our own composition: if you remember a layout from a kit, change it until it is ours.

## Folder

```
blocks/<group>/<id>/
  block.html   the markup: an HTML fragment
  block.css    optional: only what this block alone needs
  meta.json    what it is, for the registry, the gallery and the design skill
```

Groups: `marketing`, `app`, `docs`, `courses`, `shop`. The id is kebab-case and starts with its family: `hero-split-code`, `pricing-three-tiers`, `settings-profile-form`, `product-grid-quick-add`. Family names are short nouns (`hero`, `feature`, `bento`, `pricing`, `cta`, `testimonial`, `logos`, `stats`, `faq`, `footer`, `header`, `error`, `shell`, `list`, `table`, `form`, `detail`, `auth`, `dashboard`, `empty`, `docs`, `lesson`, `product`, `cart`, `checkout`, …).

## meta.json

```json
{
  "id": "hero-split-code",
  "group": "marketing",
  "family": "hero",
  "title": "Split hero with code",
  "description": "Headline, lead and two buttons beside a dark editor window showing the install command. For developer tools.",
  "uses": ["button", "badge", "code", "frame", "motion-enter"],
  "tags": ["dev-tool", "dark-panel", "two-column"]
}
```

- `id` equals the folder name, `group` the parent folder. `title` is sentence case, under 40 characters. `description` is one or two sentences: what is in it and when to pick it (the design skill shows this).
- `uses` lists the registry items the block needs, so `pl-ui add` installs them: component file names (`button`, `card`, `input`), motion as `motion-NAME`, charts as `chart-NAME` (`chart-bar`, `chart-card`). Leave out `base` and `tokens` (always added) and `icon`: the registry adds `icon` by itself to every block whose markup inlines one (d0a3409). The build fails on a name that doesn't exist.
- `tags`: a few lowercase words to search by (`dark-band`, `with-image`, `centered`, `dense`, `form`, `mobile-sheet`).

## block.html

- A fragment: no `<html>`, `<head>`, `<body>`, `<script>` or `<style>` (a test checks). One root element: `<section>` for page sections, `<header>`/`<footer>`/`<nav>` where that is what it is, `<div class="…">` for app pieces that sit inside a shell. App page blocks are a `.page` (14px text, its own padding and gaps; a shell's `<main>` is a `.page` too, so nothing doubles) that starts with a `.page-head` (`.page-head-text` with a `.page-title`, then `.page-head-actions`); see `site/docs/components/page.md`. Shared building blocks for app and shop pages: `.rows` (rows that share columns), `.form-section`, `.choices`, `.qty`, `.totals`, `.fold`, `.modal-stage` (a dialog or drawer shown open in place), `.checklist`, `.pill`, `.logo`, `.timeline`, `.params`, `.doc` with `.toc`, `.product` pieces for shop cards and product pages (`site/docs/components/product.md`). Every block's CSS ships in one bundle: each selector must hold a class of the block's own, and two blocks must not style one selector differently (`tests/unit/block-classes.test.ts`).
- Page sections use the layout classes: `<section class="section"><div class="contain">…</div></section>`, `.section-band` for a tinted band, `data-theme="dark"` on the section for a dark band in a light page. Then `.section-head` (eyebrow, title, lead), `.stack`, `.cluster`, `.auto-grid`, `.split`, `.tiles` (hairline tile grids), and the type classes (`display`, `title`, `heading`, `subheading`, `eyebrow`, `eyebrow-mono`, `lead`, `muted`, `subtle`, `mono`, `tabular`, `link`, `link-arrow`). Look at `src/base/layout.css` and `src/base/type.css` for what each does.
- Components first: `btn`, `badge`, `card`, `input`, `field`, `table`, `tabs`, `menu`, `navbar`, `sidebar`, `stat`, `avatar`, `code-block`, `frame`, `window`, `ph`, `bg-grid`, `chart-card`… Each one's page in `site/docs/` shows its markup and classes. Don't restyle a component inside a block; if a component lacks something many blocks need, write it down for the coordinator instead.
- Icons: `{{icon:NAME}}` or `{{icon:NAME icon-sm}}` with Lucide names (check `node_modules/lucide-static/icons/NAME.svg` exists). The build inlines them. Icon-only buttons get an `aria-label`.
- Headings: a hero starts at `<h1>`, every other block at `<h2>`, then in order. Landmarks where they fit (`<nav aria-label>`, `<main>` only in full app shells). Forms have real `<label>`s. Interactive elements are real `<button>`s and `<a href>`s.
- Behaviour comes from native HTML (`<details>`, `<dialog>` with `commandfor`, `popover`, radio-driven tabs) and our small helpers in `src/js/` (theme, tabs, copy, dialog, toast, command palette). A block never needs its own script.

## block.css

Only when the block needs layout that no component or layout class gives. Everything inside `@layer components { … }`, class names starting with the block's family (`.hero-…`, `.pricing-…`), tokens only (no colour literals; `color-mix()` of tokens is fine), rem sizes and px borders, logical properties, motion only through tokens and off under reduced motion. Keep it short: the budget is 1500 bytes gzipped per block, and most blocks need none. Two blocks of the same family may share a class only if both define it identically; prefer the layout classes.

## Content

- Pictures: no photos, no stock images, no real logos. Product shots are drawn: a `.window` or `.frame` holding a small piece of real UI made from our components (a table, a chart card, a settings form), or a `.ph` placeholder with `--ratio` where an image would go. People are initials in `.avatar`. Logo rows are invented names set in type with a Lucide icon (Northwind, Fieldnote, Larkspur, Copperline, Harbor & Co, Meridian, Tallow, Quarry); never a real company.
- Words: our own, plain and specific, written for a believable product (a deploy platform, an analytics tool, a course site, a small shop of homewares). Sentence case headings. No lorem ipsum, no "Lorem", no "Acme", no buzzwords ("revolutionize", "seamless", "unlock"). Prices, dates and numbers look real and add up.
- Accent is rare: one highlight per block (an eyebrow, a featured plan, a current item, a link). Primary buttons are ink (`btn-primary`).

## Check every block

1. `bun run build` (it fails on a bad `uses` name or icon).
2. `trun -c 2 -m 3G -- bun scripts/preview.ts blocks/<group>/<id>` (1440 wide, light above dark) and the same with `--width 390`. Shots land in `.cache/preview/`. Look at both with the Read tool: alignment, spacing rhythm, nothing cut off or overflowing sideways at 390, dark mode readable, the accent used once. Fix and look again. `bun scripts/preview.ts blocks/<group>` shoots every block in the group.
3. `bun run test` (token rules, copy check, registry, size budget) and `bunx biome check --write blocks/<group>`.
