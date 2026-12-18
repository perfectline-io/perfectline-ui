---
title: Range
description: The native slider in the theme's colours, with optional tick labels.
module: range
---

Use a range when the exact value matters less than the position; show the value next to it when it does.

## Range

```html preview
<div class="stack" style="max-width: 22rem">
  <div class="field">
    <label class="label" for="r-vol">Volume</label>
    <input class="range" id="r-vol" type="range" min="0" max="100" value="60">
  </div>
  <div class="field">
    <label class="label" for="r-seats">Seats</label>
    <input class="range range-accent" id="r-seats" type="range" min="1" max="50" value="12">
    <div class="range-labels" aria-hidden="true"><span>1</span><span>10</span><span>25</span><span>50</span></div>
  </div>
  <input class="range" type="range" value="30" disabled aria-label="Disabled">
</div>
```

## Classes

| Class | What it does |
|---|---|
| `range` | On `<input type="range">`, ink coloured |
| `range-accent` | Accent coloured |
| `range-labels` | A row of small mono labels under the slider |
