---
title: Badge
description: Small labels for status, counts and categories, and chips for filters.
module: badge
---

Use a badge to label something that is already on screen: a status, a plan, a count. Use a hue only when the colour carries meaning; most badges stay neutral.

## Hues

```html preview
<div class="cluster">
  <span class="badge">Draft</span>
  <span class="badge badge-primary">New</span>
  <span class="badge badge-accent">Beta</span>
  <span class="badge badge-success">Paid</span>
  <span class="badge badge-warning">Pending</span>
  <span class="badge badge-error">Failed</span>
  <span class="badge badge-info">Scheduled</span>
</div>
```

## Outline and dot

A hue class on an outline badge colours only the dot.

```html preview
<div class="cluster">
  <span class="badge badge-outline">v2.4.0</span>
  <span class="badge badge-outline badge-dot badge-success">Operational</span>
  <span class="badge badge-outline badge-dot badge-warning">Degraded</span>
  <span class="badge badge-dot badge-error">Down</span>
  <span class="badge badge-lg badge-outline">{{icon:git-branch}}main</span>
</div>
```

## Chips

Filter chips are buttons with `aria-pressed`. A chip with a remove button holds a filter that is already applied.

```html preview
<div class="cluster">
  <button type="button" class="chip" aria-pressed="true">All</button>
  <button type="button" class="chip" aria-pressed="false">Open</button>
  <button type="button" class="chip" aria-pressed="false">Closed</button>
  <span class="chip">Region: Europe<button type="button" aria-label="Remove filter Region: Europe">{{icon:x}}</button></span>
</div>
```

## HTTP methods and versions

`badge-mono` sets the label in mono. For HTTP methods, use the hues most API docs use: GET success, POST info, PUT and PATCH warning, DELETE error.

```html preview
<div class="cluster">
  <span class="badge badge-success badge-mono">GET</span>
  <span class="badge badge-info badge-mono">POST</span>
  <span class="badge badge-warning badge-mono">PATCH</span>
  <span class="badge badge-error badge-mono">DELETE</span>
  <span class="badge badge-outline badge-mono">v2.8.0</span>
</div>
```

## On a picture

`badge-overlay` gives the badge a solid backing and a small shadow so it reads on any image, and places it in the top start corner of the nearest positioned box. A `.ph` placeholder is positioned; for an `<img>`, wrap it in a box with `position: relative`.

```html preview
<div class="auto-grid">
  <div class="ph" style="--ratio: 4 / 3"><span class="badge badge-accent badge-overlay">Sale</span></div>
  <div class="ph" style="--ratio: 4 / 3"><span class="badge badge-overlay">Sold out</span></div>
</div>
```

## Classes

| Class | What it does |
|---|---|
| `badge` | A neutral label, 22px tall |
| `badge-primary`, `badge-accent`, `badge-success`, `badge-warning`, `badge-error`, `badge-info` | Tinted badges; on an outline badge only the dot takes the hue |
| `badge-outline` | Transparent with a hairline border |
| `badge-dot` | A small dot before the label |
| `badge-lg` | 28px tall, for headers |
| `badge-mono` | The label in mono, a little smaller: methods, versions, codes |
| `badge-overlay` | For a badge over a picture: a solid backing, a small shadow, placed in the top start corner of the nearest positioned box |
| `chip` | A filter pill; `aria-pressed="true"` fills it, a `<button>` inside removes it |
