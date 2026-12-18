---
title: Tooltip
description: A short hint over an element on hover and keyboard focus, from one attribute.
module: tooltip
---

Use a tooltip to name an icon-only button or show a shortcut. It is visual only: the element still needs its own accessible name, usually an `aria-label` with the same words. Anything longer than a short phrase belongs on the page or in a dropdown panel.

## Hints

```html preview
<div class="cluster" style="padding-block: 2.5rem 0.5rem">
  <button class="btn btn-ghost btn-square" data-tip="Copy link" aria-label="Copy link">{{icon:link}}</button>
  <button class="btn btn-ghost btn-square" data-tip="Notifications" aria-label="Notifications">{{icon:bell}}</button>
  <button class="btn btn-ghost btn-square tip-bottom" data-tip="Filter rows (F)" aria-label="Filter rows">{{icon:filter}}</button>
  <button class="btn" data-tip="Copies the build log to the clipboard">Copy log</button>
</div>
```

## Classes

| Class or attribute | What it does |
|---|---|
| `data-tip="TEXT"` | Shows TEXT above the element on hover and focus, after a short delay, in inverse colours |
| `tip-bottom` | Shows it below instead |
