---
title: Tooltip
description: A short hint over an element on hover and keyboard focus, from one attribute.
module: tooltip
---

Use a tooltip to name an icon-only button or show a shortcut. It is visual only: the element still needs its own accessible name, usually an `aria-label` with the same words. Anything longer than a short phrase belongs on the page or in a dropdown panel.

## Hints

```html preview
<div class="cluster" style="padding-block: 2.5rem 0.5rem">
  <button class="btn btn-ghost btn-square" data-tip="Copy link" aria-label="Copy link" type="button">{{icon:link}}</button>
  <button class="btn btn-ghost btn-square" data-tip="Notifications" aria-label="Notifications" type="button">{{icon:bell}}</button>
  <button class="btn btn-ghost btn-square tip-bottom" data-tip="Filter rows (F)" aria-label="Filter rows" type="button">{{icon:filter}}</button>
  <button class="btn" data-tip="Copies the build log to the clipboard" type="button">Copy log</button>
</div>
```

## Beside an icon rail

```html preview
<nav class="stack" style="--stack-gap: 0.25rem; width: fit-content" aria-label="Sections">
  <a class="btn btn-ghost btn-square tip-end" href="/overview" data-tip="Overview" aria-label="Overview">{{icon:layout-dashboard}}</a>
  <a class="btn btn-ghost btn-square tip-end" href="/deployments" data-tip="Deployments" aria-label="Deployments">{{icon:rocket}}</a>
  <a class="btn btn-ghost btn-square tip-end" href="/logs" data-tip="Logs" aria-label="Logs">{{icon:scroll-text}}</a>
  <a class="btn btn-ghost btn-square tip-end" href="/settings" data-tip="Settings" aria-label="Settings">{{icon:settings}}</a>
</nav>
```

## Classes

| Class or attribute | What it does |
|---|---|
| `data-tip="TEXT"` | Shows TEXT above the element on hover and focus, after a short delay, in inverse colours |
| `tip-bottom` | Shows it below instead |
| `tip-end`, `tip-start` | Shows it beside the element, after or before it in reading order (right or left in English): icon rails |
