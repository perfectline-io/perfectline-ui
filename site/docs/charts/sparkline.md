---
title: Sparkline
description: A small trend line for stat tiles and table rows, with the latest point marked.
module: charts/sparkline
---

Use it beside a number to show which way it is going, not to be read exactly. The line is muted ink and the last point an accent dot; keep the SVG's viewBox the same shape as the box so the dot stays round, and hide it from screen readers (the number next to it says it).

## In a stat

```html preview
<div class="cluster" style="gap: 2rem">
  <div class="stat">
    <span class="stat-label">Requests per minute</span>
    <span class="stat-value">4,812</span>
    <svg class="sparkline" viewBox="0 0 120 32" aria-hidden="true">
      <path class="sparkline-area" d="M0 26 L12 24 L24 25 L36 20 L48 22 L60 16 L72 18 L84 12 L96 14 L108 8 L120 6 L120 32 L0 32 Z"/>
      <path class="sparkline-line" d="M0 26 L12 24 L24 25 L36 20 L48 22 L60 16 L72 18 L84 12 L96 14 L108 8 L120 6"/>
      <circle class="sparkline-dot" cx="120" cy="6" r="3"/>
    </svg>
  </div>
  <div class="stat">
    <span class="stat-label">Error rate</span>
    <span class="stat-value">0.42%</span>
    <svg class="sparkline sparkline-accent" viewBox="0 0 120 32" aria-hidden="true">
      <path class="sparkline-line" d="M0 8 L12 10 L24 9 L36 14 L48 12 L60 18 L72 16 L84 22 L96 20 L108 24 L120 25"/>
      <circle class="sparkline-dot" cx="120" cy="25" r="3"/>
    </svg>
  </div>
</div>
```

## Classes

| Class | What it does |
|---|---|
| `sparkline` | The SVG box (7.5rem by 2rem; `--sparkline-width`, `--sparkline-height`) |
| `sparkline-line`, `sparkline-area`, `sparkline-dot` | The 1.5px line, its 10% wash, and the last point with a ring |
| `sparkline-accent` | Draws the line in the accent instead of ink |
