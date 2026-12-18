---
title: Decoration
description: Grid lines, dots, hatch, an accent glow, "+" corner marks and fades: quiet structure behind content.
module: decor
---

Use at most one pattern per section, behind a hero or a feature band; the content on top stays crisp because the pattern is drawn on `::before` and only it is masked.

## Grid with a glow

The pattern fades out from the top by default. Add `.bg-glow` for one soft accent glow.

```html preview
<div class="bg-grid bg-glow" style="padding: 5rem 1.5rem; text-align: center">
  <p class="eyebrow-mono">Release 2.0</p>
  <p class="title" style="margin-block-start: 0.75rem">Ship the page, not the plumbing</p>
</div>
```

## Dots from the centre

```html preview
<div class="bg-dots bg-center" style="padding: 5rem 1.5rem; text-align: center">
  <p class="heading">Everything in one place</p>
  <p class="muted">Dots fade out from the middle with <code class="code">.bg-center</code>.</p>
</div>
```

## Hatch, unmasked

```html preview
<div class="bg-hatch bg-full" style="padding: 2.5rem 1.5rem; border: 1px solid var(--color-border)">
  <p class="muted">A hatched band marks an area that is reserved or empty.</p>
</div>
```

## Corner marks

```html preview
<div class="rule-cross" style="padding: 2.5rem; border: 1px solid var(--color-border)">
  <p class="eyebrow-mono">Schema</p>
  <p class="subheading">Marks sit on the corners, half outside the box.</p>
</div>
```

## Fades

The element itself melts into the page; `--fade` sets how far.

```html preview
<div class="auto-grid" style="--min: 14rem">
  <div class="ph fade-b" style="--ratio: 4 / 3">fade-b</div>
  <div class="ph fade-x" style="--ratio: 4 / 3; --fade: 25%">fade-x</div>
  <div class="ph fade-radial" style="--ratio: 4 / 3">fade-radial</div>
</div>
```

## Classes

| Class | What it does |
|---|---|
| `bg-grid` | 1px grid lines at 5% ink; `--grid-size` sets the cell (3rem) |
| `bg-dots` | A dot grid; `--grid-size` sets the step (1.25rem) |
| `bg-hatch` | Diagonal hatch lines |
| `bg-glow` | One soft accent glow; `--glow-color`, `--glow-at` move and tint it |
| `bg-center` | The pattern and glow fade out from the centre instead of the top |
| `bg-full` | No fade: the pattern covers the whole box |
| `rule-cross` | "+" marks on the four corners; `--cross` and `--cross-ink` size and tint them |
| `fade-b`, `fade-t`, `fade-y`, `fade-x`, `fade-radial` | Mask the element itself at its edges |
