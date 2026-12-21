---
title: Waves
description: Slow, thin lines that move behind a section, drawn in the theme's own text colour.
module: motion/waves
---

Put `<canvas class="waves" aria-hidden="true"></canvas>` first inside a section and load `js/waves.js`. The section becomes the frame the lines fill, and they fade out at its bottom. They are decoration: nothing shows without the script, they hold one still frame under reduced motion, and they stop while the section is off screen or the tab is hidden. Use them once on a page, in the opening section.

## Behind a section

```html preview
<section class="section">
  <canvas class="waves" aria-hidden="true"></canvas>
  <div class="contain">
    <h3 class="title">Quiet water</h3>
    <p class="lead">The lines take the theme's text colour, in light, dark and dim.</p>
  </div>
</section>
```

```html
<script type="module" src="/js/waves.js"></script>
```

## Calm beside the text

`waves-start` also quiets the lines on the side the text starts. The `hero-waves` block uses it.

```html preview
<section class="section" data-theme="dark">
  <canvas class="waves waves-start" aria-hidden="true"></canvas>
  <div class="contain">
    <h3 class="title">Text on the left</h3>
    <p class="lead">The lines are at full strength on the other side.</p>
  </div>
</section>
```

## In an app

The script starts every `canvas.waves` it finds when it loads. For a canvas that a framework adds later, call `start` and keep what it returns, which stops the lines:

```js
import { start } from "@perfectline-io/ui/js/waves.js";

const stop = start(canvas);
```

## Classes

| Class | What it does |
|---|---|
| `waves` | On a `<canvas>`: the lines, behind the rest of its parent |
| `waves-start` | Quieter on the side the text starts |
| `--waves-opacity` | Strength of the brightest line (0.12) |
| `--waves-gap` | Space between two lines (14px) |
| `--waves-speed` | 1 is the normal pace, 0 holds them still |
