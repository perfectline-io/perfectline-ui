---
title: Beam
description: A short light that travels round a box's border, to point at one thing on a page.
module: motion/beam
---

Use it once per page at most: the featured plan, or the one call to action that matters. It takes the box's own corners. Under reduced motion the light stays still.

## Featured card

```html preview
<div class="card beam" style="max-width: 22rem">
  <div class="card-body">
    <p class="eyebrow">Most teams pick this</p>
    <h3 class="heading">Team</h3>
    <p class="muted">Unlimited previews, audit log and single sign-on.</p>
    <a class="btn btn-primary" href="#">Start a trial</a>
  </div>
</div>
```

## Classes

| Class | What it does |
|---|---|
| `beam` | Draws the travelling light on the border |
| `--beam-color`, `--beam-duration` | The light's colour (accent) and one lap (5s) |
