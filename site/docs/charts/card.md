---
title: Chart card
description: The frame every chart sits in, with a title, a line of context, the plot and the same numbers as a table.
module: charts/card
---

Wrap each chart in a `<figure class="chart-card">`. The head says what is plotted and over which period; the `chart-data` disclosure holds a table with the same numbers, which is how screen readers and anyone who wants exact values read the chart. Tick labels and gridlines for any plot come from here too.

## A card with a table view

```html preview
<figure class="chart-card" style="max-width: 30rem">
  <figcaption class="chart-head">
    <div>
      <h3 class="chart-title">Signups</h3>
      <p class="chart-sub">Last 7 days, all plans</p>
    </div>
    <button class="btn btn-ghost btn-sm" type="button">{{icon:download}}Export</button>
  </figcaption>
  <div class="column-chart" style="--max: 80; --ticks: 2; --chart-height: 7rem">
    <ol class="chart-ticks" aria-hidden="true"><li>80</li><li>40</li><li>0</li></ol>
    <div class="column-plot chart-grid">
      <!-- biome-ignore-start lint/a11y/noNoninteractiveTabindex: each column takes focus, so keyboard users get its tip too -->
      <div class="column" style="--value: 42" tabindex="0"><span class="column-tip">Mon · 42</span></div>
      <div class="column" style="--value: 51" tabindex="0"><span class="column-tip">Tue · 51</span></div>
      <div class="column" style="--value: 64" tabindex="0" aria-current="true"><span class="column-tip">Wed · 64</span></div>
      <!-- biome-ignore-end lint/a11y/noNoninteractiveTabindex: each column takes focus, so keyboard users get its tip too -->
    </div>
    <div class="column-axis" aria-hidden="true"><span>Mon</span><span>Tue</span><span>Wed</span></div>
  </div>
  <details class="chart-data" open>
    <summary>Show as table</summary>
    <table class="table table-compact">
      <thead><tr><th>Day</th><th class="num">Signups</th></tr></thead>
      <tbody><tr><td>Mon</td><td class="num">42</td></tr><tr><td>Tue</td><td class="num">51</td></tr><tr><td>Wed</td><td class="num">64</td></tr></tbody>
    </table>
  </details>
</figure>
```

## Classes

| Class | What it does |
|---|---|
| `chart-card` | The figure: surface, hairline border, padding; sets `--chart-bg` for gaps and rings |
| `chart-head`, `chart-title`, `chart-sub` | Title, one line of context, room for actions |
| `chart-ticks`, `chart-grid` | Tick labels and gridlines, shared by every plot (`--ticks`) |
| `chart-data` | A `<details>` with the numbers as a table |
