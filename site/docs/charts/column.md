---
title: Column chart
description: Columns over time or categories, with tick labels, recessive gridlines and a tip on hover and focus.
module: charts/column
---

Use columns for a measure over days, weeks or months. One series is ink, with today or the current period in the accent; a stacked column splits each total into up to five parts in the series colours, with a legend. Each column is focusable so keyboard users get the same tips, and the table view holds every number.

## One series

```html preview
<figure class="chart-card" style="max-width: 36rem">
  <figcaption class="chart-head">
    <div>
      <h3 class="chart-title">Deploys per day</h3>
      <p class="chart-sub">This week</p>
    </div>
  </figcaption>
  <div class="column-chart" style="--max: 40; --ticks: 4">
    <ol class="chart-ticks" aria-hidden="true"><li>40</li><li>30</li><li>20</li><li>10</li><li>0</li></ol>
    <div class="column-plot chart-grid">
      <!-- biome-ignore-start lint/a11y/noNoninteractiveTabindex: each column takes focus, so keyboard users get its tip too -->
      <div class="column" style="--value: 18" tabindex="0"><span class="column-tip">Mon · 18</span></div>
      <div class="column" style="--value: 26" tabindex="0"><span class="column-tip">Tue · 26</span></div>
      <div class="column" style="--value: 31" tabindex="0"><span class="column-tip">Wed · 31</span></div>
      <div class="column" style="--value: 22" tabindex="0"><span class="column-tip">Thu · 22</span></div>
      <div class="column" style="--value: 35" tabindex="0" aria-current="true"><span class="column-tip">Fri · 35</span></div>
      <div class="column" style="--value: 6" tabindex="0"><span class="column-tip">Sat · 6</span></div>
      <div class="column" style="--value: 4" tabindex="0"><span class="column-tip">Sun · 4</span></div>
      <!-- biome-ignore-end lint/a11y/noNoninteractiveTabindex: each column takes focus, so keyboard users get its tip too -->
    </div>
    <div class="column-axis" aria-hidden="true"><span>Mon</span><span>Tue</span><span>Wed</span><span>Thu</span><span>Fri</span><span>Sat</span><span>Sun</span></div>
  </div>
</figure>
```

## Stacked

```html preview
<figure class="chart-card" style="max-width: 36rem">
  <figcaption class="chart-head">
    <div>
      <h3 class="chart-title">Seats by plan</h3>
      <p class="chart-sub">End of each quarter</p>
    </div>
    <ul class="chart-legend"><li>Team</li><li>Pro</li><li>Free</li></ul>
  </figcaption>
  <div class="column-chart" style="--max: 1600; --ticks: 4">
    <ol class="chart-ticks" aria-hidden="true"><li>1,600</li><li>1,200</li><li>800</li><li>400</li><li>0</li></ol>
    <div class="column-plot chart-grid">
      <!-- biome-ignore-start lint/a11y/noNoninteractiveTabindex: each column takes focus, so keyboard users get its tip too -->
      <div class="column column-stack" tabindex="0"><span class="column-seg" style="--value: 320"></span><span class="column-seg" style="--value: 240"></span><span class="column-seg" style="--value: 180"></span><span class="column-tip">Q1 · 740 seats</span></div>
      <div class="column column-stack" tabindex="0"><span class="column-seg" style="--value: 410"></span><span class="column-seg" style="--value: 300"></span><span class="column-seg" style="--value: 210"></span><span class="column-tip">Q2 · 920 seats</span></div>
      <div class="column column-stack" tabindex="0"><span class="column-seg" style="--value: 520"></span><span class="column-seg" style="--value: 330"></span><span class="column-seg" style="--value: 260"></span><span class="column-tip">Q3 · 1,110 seats</span></div>
      <div class="column column-stack" tabindex="0"><span class="column-seg" style="--value: 640"></span><span class="column-seg" style="--value: 380"></span><span class="column-seg" style="--value: 264"></span><span class="column-tip">Q4 · 1,284 seats</span></div>
      <!-- biome-ignore-end lint/a11y/noNoninteractiveTabindex: each column takes focus, so keyboard users get its tip too -->
    </div>
    <div class="column-axis" aria-hidden="true"><span>Q1</span><span>Q2</span><span>Q3</span><span>Q4</span></div>
  </div>
</figure>
```

## Classes

| Class | What it does |
|---|---|
| `column-chart` | The grid: ticks, plot and axis; `--max` is the top of the scale, `--chart-height` the plot height (11rem) |
| `chart-ticks`, `chart-grid` | Tick labels (`--ticks` + 1, top to bottom) and the gridlines they sit on (from `chart-card`) |
| `column-plot`, `column-axis` | The columns and their labels, in the same order |
| `column` | One column; `--value` sets its height. `aria-current="true"` or `column-accent` uses the accent |
| `column-stack`, `column-seg` | A stacked column: segments bottom to top in series order, 2px apart |
| `column-tip` | The tip shown on hover and focus |
| `--column-width` | Column width cap (1.5rem) |
