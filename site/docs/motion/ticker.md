---
title: Ticker
description: A number that counts up to its value as it scrolls into view.
module: motion/ticker
---

Use it for one row of headline numbers, not for live data. The value lives in a visually hidden span, so screen readers and copy and paste get the real number; the counting digits are decoration. Whole numbers only.

## Stat row

```html preview
<div class="cluster" style="gap: 3rem">
  <div class="stack" style="--stack: 0.25rem">
    <span class="title ticker" style="--to: 1280" data-suffix="+"><span class="sr-only">1,280+</span></span>
    <span class="muted text-ui">teams on the paid plan</span>
  </div>
  <div class="stack" style="--stack: 0.25rem">
    <span class="title ticker" style="--to: 99" data-suffix="%"><span class="sr-only">99%</span></span>
    <span class="muted text-ui">of builds under two minutes</span>
  </div>
</div>
```

## Classes

| Class | What it does |
|---|---|
| `ticker` | Counts from 0 to `--to` while it enters the viewport (on load where scroll timelines are missing) |
| `data-suffix` | Text after the number, such as `+` or `%` |
| `--ticker-duration` | Length of the timed version (1.6s) |
