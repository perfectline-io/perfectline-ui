---
title: Bar chart
description: Horizontal bars for ranking categories, one series in ink with the row that matters in the accent.
module: charts/bar
---

Use bars when the labels are words and the order matters: regions, plans, pages. Sort them, keep one series, and point at one row with `aria-current="true"`. Values sit just past each bar's tip; the table view carries them too.

## Ranked regions

```html preview
<figure class="chart-card" style="max-width: 32rem">
  <figcaption class="chart-head">
    <div>
      <h3 class="chart-title">Builds by region</h3>
      <p class="chart-sub">Last 30 days</p>
    </div>
  </figcaption>
  <ul class="bar-chart" style="--max: 1200">
    <li class="bar-row" style="--value: 1180"><span class="bar-label">us-east</span><span class="bar-track"><span class="bar"></span><span class="bar-value">1,180</span></span></li>
    <li class="bar-row" aria-current="true" style="--value: 940"><span class="bar-label">eu-west</span><span class="bar-track"><span class="bar"></span><span class="bar-value">940</span></span></li>
    <li class="bar-row" style="--value: 610"><span class="bar-label">ap-south</span><span class="bar-track"><span class="bar"></span><span class="bar-value">610</span></span></li>
    <li class="bar-row" style="--value: 320"><span class="bar-label">sa-east</span><span class="bar-track"><span class="bar"></span><span class="bar-value">320</span></span></li>
    <li class="bar-row" style="--value: 85"><span class="bar-label">af-south</span><span class="bar-track"><span class="bar"></span><span class="bar-value">85</span></span></li>
  </ul>
  <details class="chart-data">
    <summary>Show as table</summary>
    <table class="table table-compact">
      <thead><tr><th>Region</th><th class="num">Builds</th></tr></thead>
      <tbody>
        <tr><td>us-east</td><td class="num">1,180</td></tr>
        <tr><td>eu-west</td><td class="num">940</td></tr>
        <tr><td>ap-south</td><td class="num">610</td></tr>
        <tr><td>sa-east</td><td class="num">320</td></tr>
        <tr><td>af-south</td><td class="num">85</td></tr>
      </tbody>
    </table>
  </details>
</figure>
```

## Classes

| Class | What it does |
|---|---|
| `bar-chart` | The list; `--max` is the value of a full-length bar |
| `bar-row` | One category; `--value` sets its length. `aria-current="true"` or `bar-row-accent` colours it with the accent |
| `bar-label`, `bar-track`, `bar`, `bar-value` | Name, the lane, the bar, and the number at its tip |
| `--bar-size`, `--bar-room` | Bar thickness (0.875rem) and the room kept for the number (3.5rem) |
