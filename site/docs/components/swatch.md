---
title: Swatch
description: Colour choices as radio buttons, or a plain colour chip.
module: swatch
---

Give each swatch an `aria-label` with the colour's name, and set the colour with `--swatch`. On a `<span>` it only shows a colour.

## Colour choice

```html preview
<fieldset class="fieldset">
  <legend class="legend">Colour</legend>
  <div class="cluster" style="gap: 0.75rem">
    <input class="swatch" type="radio" name="colour" checked aria-label="Ink" style="--swatch: var(--color-neutral)">
    <input class="swatch" type="radio" name="colour" aria-label="Paper" style="--swatch: var(--color-surface)">
    <input class="swatch" type="radio" name="colour" aria-label="Iris" style="--swatch: var(--accent-iris)">
    <input class="swatch" type="radio" name="colour" aria-label="Ember" style="--swatch: var(--accent-ember)">
    <input class="swatch" type="radio" name="colour" aria-label="Jade" style="--swatch: var(--accent-jade)">
    <input class="swatch" type="radio" name="colour" disabled aria-label="Sold out" style="--swatch: var(--color-warning)">
  </div>
</fieldset>
```

## Small chips

```html preview
<div class="cluster" style="gap: 0.375rem">
  <span class="swatch swatch-sm" style="--swatch: var(--color-neutral)"></span>
  <span class="swatch swatch-sm" style="--swatch: var(--accent-iris)"></span>
  <span class="swatch swatch-sm" style="--swatch: var(--accent-jade)"></span>
  <span class="muted">+2 colours</span>
</div>
```

## Classes

| Class | What it does |
|---|---|
| `swatch` | On `<input type="radio">` (or a `<span>`); colour from `--swatch` |
| `swatch-sm` | 20px, for product cards |
