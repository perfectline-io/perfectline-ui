---
title: Legend
description: Names each series with a key in its colour, while the text stays in the normal text colour.
module: charts/legend
---

Every chart with two or more series has a legend, in series order. Items take the series colours by position; set `--key` on an item for anything else. Text is never coloured: the key beside it carries the colour.

## Keys

```html preview
<div class="stack">
  <ul class="chart-legend"><li>Team</li><li>Pro</li><li>Free</li><li>Trial</li><li>Other</li></ul>
  <ul class="chart-legend chart-legend-line"><li>This week</li><li class="chart-legend-muted">Last week</li></ul>
  <ul class="chart-legend chart-legend-stack" style="max-width: 14rem"><li>Team <span class="chart-legend-value">640</span></li><li>Pro <span class="chart-legend-value">380</span></li><li>Free <span class="chart-legend-value">264</span></li></ul>
</div>
```

## Classes

| Class | What it does |
|---|---|
| `chart-legend` | A row of keys; item n takes `--color-chart-n` |
| `chart-legend-line` | Short line keys, for line charts |
| `chart-legend-stack` | One item per line, with `chart-legend-value` pushed to the end |
| `chart-legend-ink`, `chart-legend-muted` | Keys for the single-series ink and the comparison or Other colour |
| `--key` | Any other key colour, set on the item |
