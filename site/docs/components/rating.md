---
title: Rating
description: Star ratings in one element, filled to any fraction.
module: rating
---

Set `--value` (and `--max` if it isn't 5) and describe it in `aria-label`, since the stars are drawn, not text.

## Ratings

```html preview
<div class="stack">
  <span class="rating" style="--value: 4.5" role="img" aria-label="4.5 out of 5"></span>
  <div class="cluster" style="gap: 0.5rem"><span class="rating rating-sm" style="--value: 3.7" role="img" aria-label="3.7 out of 5"></span><span class="muted mono" style="font-size: var(--text-ui)">3.7 · 128 reviews</span></div>
  <span class="rating rating-lg rating-accent" style="--value: 5" role="img" aria-label="5 out of 5"></span>
  <span class="rating" style="--value: 7; --max: 10" role="img" aria-label="7 out of 10"></span>
</div>
```

## Classes

| Class | What it does |
|---|---|
| `rating` | Draws `--max` (5) stars filled to `--value` |
| `rating-sm`, `rating-lg` | 14px and 20px stars (default 16px); or set `--rating-size` |
| `rating-accent` | Accent stars instead of ink |
