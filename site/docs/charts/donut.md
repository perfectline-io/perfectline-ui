---
title: Donut
description: The share of one whole in up to five parts, with the total in the middle.
module: charts/donut
---

Use it sparingly: for one whole with two to five parts, where the total is the headline. Ranked bars compare parts better. Always pair it with a legend that carries the numbers, and give the donut `role="img"` with the shares in its `aria-label`.

## Plan mix

```html preview
<figure class="chart-card" style="max-width: 26rem">
  <figcaption class="chart-head"><h3 class="chart-title">Seats by plan</h3></figcaption>
  <div class="cluster" style="gap: 2rem; align-items: center">
    <div class="donut" role="img" aria-label="1,284 seats: Team 50%, Pro 30%, Free 20%" style="--p1: 50%; --p2: 80%; --p3: 100%">
      <span class="donut-value">1,284</span>
      <span class="donut-label">seats</span>
    </div>
    <ul class="chart-legend chart-legend-stack" style="flex: 1">
      <li>Team <span class="chart-legend-value">640</span></li>
      <li>Pro <span class="chart-legend-value">380</span></li>
      <li>Free <span class="chart-legend-value">264</span></li>
    </ul>
  </div>
</figure>
```

## Classes

| Class | What it does |
|---|---|
| `donut` | The ring; `--p1`…`--p5` are running totals in percent where each part ends |
| `donut-value`, `donut-label` | The number and its unit in the middle |
| `--donut-size`, `--donut-thickness` | Diameter (9rem) and ring width (1.125rem) |
| `--chart-bg` | The colour of the gaps between parts (the card's surface) |
