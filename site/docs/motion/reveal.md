---
title: Reveal
description: Sections fade and rise as they scroll into view, driven by scrolling itself, with no JavaScript.
module: motion/reveal
---

Use it for sections below the fold, once per section or on a grid of cards with `reveal-stagger`. Browsers without scroll-driven animations, and people who ask for reduced motion, see the content straight away.

## A staggered grid

```html preview
<div class="auto-grid reveal-stagger">
  <div class="card"><div class="card-body"><h3 class="heading">Previews</h3><p class="muted">A link for every branch, ready before the review starts.</p></div></div>
  <div class="card"><div class="card-body"><h3 class="heading">Checks</h3><p class="muted">Each failure points at the line that caused it.</p></div></div>
  <div class="card"><div class="card-body"><h3 class="heading">Rollbacks</h3><p class="muted">Go back to any earlier release in one step.</p></div></div>
</div>
```

## Classes

| Class | What it does |
|---|---|
| `reveal` | Fades and rises while its top enters the viewport |
| `reveal-stagger` | Its children reveal a little later one after another |
| `--i` | Position in a stagger, set by hand where the markup isn't a list |
