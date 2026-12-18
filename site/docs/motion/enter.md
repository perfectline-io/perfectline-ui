---
title: Enter
description: A one-time fade and rise for what is on screen when the page loads.
module: motion/enter
---

Use it on the first screen only: a hero's heading, lead and buttons, staggered 60ms apart. Everything below the fold uses Reveal instead. Under reduced motion the content is simply there.

## Staggered hero

```html preview
<div class="stack enter-stagger" style="--stack: 1rem">
  <p class="eyebrow">Release 2.4</p>
  <h2 class="title">Ship the change, not the checklist</h2>
  <p class="lead">Previews for every branch, checks that explain themselves, and one button to roll back.</p>
  <div class="cluster">
    <a class="btn btn-primary" href="#">Start a project</a>
    <a class="btn btn-ghost" href="#">Read the guide</a>
  </div>
</div>
```

## One element

```html preview
<div class="cluster">
  <span class="badge enter-fade">Fades in</span>
  <span class="badge enter-scale" style="--i: 2">Scales in, 120ms later</span>
</div>
```

## Classes

| Class | What it does |
|---|---|
| `enter` | Fade and rise by `--reveal-distance` (0.75rem) over `--dur-5` |
| `enter-fade`, `enter-scale` | Fade only, or fade from 97% scale |
| `enter-stagger` | Its children enter one after another, `--stagger` (60ms) apart |
| `--i`, `--enter-delay` | Position in a stagger, and an extra delay for the whole group |
