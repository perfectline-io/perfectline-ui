---
title: Stat
description: A number with its label, unit and change, for dashboards and proof sections.
module: stat
---

Keep the label short and above the number. Colour goes only on the change, and only when up or down means good or bad.

## In hairline tiles

```html preview
<div class="tiles" style="--cols: 4">
  <div class="stat"><span class="stat-label">Requests</span><span class="stat-value">1.28M</span><span class="stat-delta stat-delta-up">{{icon:arrow-up-right}}12.4% vs last week</span></div>
  <div class="stat"><span class="stat-label">Median latency</span><span class="stat-value">84<span class="stat-unit">ms</span></span><span class="stat-delta stat-delta-up">{{icon:arrow-down-right}}9 ms faster</span></div>
  <div class="stat"><span class="stat-label">Error rate</span><span class="stat-value">0.42<span class="stat-unit">%</span></span><span class="stat-delta stat-delta-down">{{icon:arrow-up-right}}0.1 points</span></div>
  <div class="stat"><span class="stat-label">Active projects</span><span class="stat-value">312</span><span class="stat-delta">No change</span></div>
</div>
```

## In a card

```html preview
<div class="card" style="max-width: 20rem">
  <div class="stat"><span class="stat-label">Monthly revenue</span><span class="stat-value">$48,210</span><span class="stat-delta stat-delta-up">{{icon:arrow-up-right}}8.1% vs November</span></div>
</div>
```

## Classes

| Class | What it does |
|---|---|
| `stat` | A column with 24px padding (`--stat-pad`) |
| `stat-label` | Muted label above |
| `stat-value` | 30px semibold, tight, tabular figures |
| `stat-unit` | A muted mono unit after the number |
| `stat-delta`, `stat-delta-up`, `stat-delta-down` | The change, neutral, good (success) or bad (error) |
