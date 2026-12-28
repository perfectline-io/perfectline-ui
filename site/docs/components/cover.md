---
title: Cover
description: A drawn picture in greys and one accent.
module: cover
---

An inline SVG on a faint grid, where a photo or thumbnail would go. It is always dark, like code and video, so the markup sets `data-theme="dark"`. Draw in square shapes on the 20px grid, in greys, with one thing in the accent: the thing the lesson is about.

## A drawing

```html preview
<div style="max-width: 24rem">
  <div class="cover" data-theme="dark" aria-hidden="true"><svg viewBox="0 0 320 180" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect x="0" y="140" width="100" height="40" class="cover-mid"/><rect x="180" y="100" width="60" height="80" class="cover-mid"/><path d="M80 130Q140 20 200 90" class="cover-line cover-dash"/><rect x="70" y="120" width="20" height="20" class="cover-low"/><rect x="132" y="52" width="20" height="20" class="cover-accent"/></svg></div>
</div>
```

## In another accent

Set `data-accent` on the cover or anything around it to give each subject its own colour.

```html preview
<div style="max-width: 24rem" data-accent="ember">
  <div class="cover" data-theme="dark" aria-hidden="true"><svg viewBox="0 0 320 180" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><path d="M100 40H220V140H100z" class="cover-line"/><path d="M80 140H20" class="cover-line-accent"/><rect x="80" y="20" width="40" height="40" class="cover-ink"/><rect x="200" y="20" width="40" height="40" class="cover-mid"/><rect x="200" y="120" width="40" height="40" class="cover-mid"/><rect x="80" y="120" width="40" height="40" class="cover-accent"/></svg></div>
</div>
```

A cover beside its title is decoration, so hide it from screen readers. When it carries the meaning alone, drop `aria-hidden` on the box and give it `role="img"` and an `aria-label`.

## Classes

| Class | What it does |
|---|---|
| `cover` | The 16:9 box with the grid, holding one SVG |
| `cover-ink`, `cover-mid`, `cover-low` | Fills from full contrast to faint |
| `cover-accent`, `cover-soft` | The accent, solid or as a tint |
| `cover-line`, `cover-line-accent`, `cover-dash` | Strokes: grey, accent, and dashed for a path something will take |
