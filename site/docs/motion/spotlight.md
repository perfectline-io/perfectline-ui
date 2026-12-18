---
title: Spotlight
description: A soft light that follows the pointer across cards and tiles.
module: motion/spotlight
---

Add `spotlight` to cards in a grid and load `js/spotlight.js`, which sets `--x` and `--y` as the pointer moves. It is at most 5% ink, so text contrast never changes, and nothing shows on touch screens or without the script.

## Card grid

```html preview
<div class="auto-grid">
  <div class="card spotlight" style="--x: 30%; --y: 40%"><div class="card-body"><h3 class="heading">Edge cache</h3><p class="muted">Pages served from the nearest region.</p></div></div>
  <div class="card spotlight spotlight-accent" style="--x: 70%; --y: 30%"><div class="card-body"><h3 class="heading">Accent light</h3><p class="muted">The same light in the accent colour.</p></div></div>
</div>
```

```html
<script type="module" src="/js/spotlight.js"></script>
```

## Classes

| Class | What it does |
|---|---|
| `spotlight` | The light, shown on hover where `--x` and `--y` are set |
| `spotlight-accent` | Accent-coloured light (10%) |
| `--spotlight-size`, `--spotlight-color` | Radius (22rem) and colour of the light |
