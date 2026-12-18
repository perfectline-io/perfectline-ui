---
title: Marquee
description: A row that scrolls forever, for logo walls and short quotes, with faded edges.
module: motion/marquee
---

Put the same items in two groups and mark the second `aria-hidden="true"`: the loop is seamless and screen readers hear the list once. It pauses on hover and focus, and under reduced motion it becomes a plain wrapped row. Set the speed with `--marquee-duration`.

## Logo row

```html preview
<div class="marquee" style="--marquee-duration: 30s">
  <div class="marquee-track">
    <ul class="marquee-group">
      <li class="cluster muted">{{icon:hexagon}} Northwind</li>
      <li class="cluster muted">{{icon:triangle}} Fieldnote</li>
      <li class="cluster muted">{{icon:circle-dot}} Larkspur</li>
      <li class="cluster muted">{{icon:square}} Copperline</li>
      <li class="cluster muted">{{icon:diamond}} Harbor &amp; Co</li>
    </ul>
    <ul class="marquee-group" aria-hidden="true">
      <li class="cluster muted">{{icon:hexagon}} Northwind</li>
      <li class="cluster muted">{{icon:triangle}} Fieldnote</li>
      <li class="cluster muted">{{icon:circle-dot}} Larkspur</li>
      <li class="cluster muted">{{icon:square}} Copperline</li>
      <li class="cluster muted">{{icon:diamond}} Harbor &amp; Co</li>
    </ul>
  </div>
</div>
```

## Classes

| Class | What it does |
|---|---|
| `marquee` | The masked, clipped frame |
| `marquee-track` | Holds both groups and moves |
| `marquee-group` | One copy of the items; the second has `aria-hidden="true"` |
| `marquee-y`, `marquee-reverse` | Vertical, or the other direction |
| `--marquee-duration`, `--marquee-gap`, `--marquee-fade` | Speed (40s), space between items (3rem), edge fade (10%) |
