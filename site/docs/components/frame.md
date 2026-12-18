---
title: Frame
description: Double-rule frames and plain app windows for screenshots, and hatched placeholders for images you don't have yet.
module: frame
---

Put a product screenshot in a `.frame` (or a `.window` inside one) instead of giving it big rounded corners; use `.ph` wherever a real image will go later.

## Frame

```html preview
<div class="frame">
  <div class="ph" style="--ratio: 16 / 10">Screenshot, 1600 × 1000</div>
</div>
```

## Window

The bar draws three neutral dots; whatever it holds is centred. `.window-plain` leaves the dots out.

```html preview
<div class="window">
  <div class="window-bar"><span>dashboard / overview</span></div>
  <div class="ph" style="--ratio: 16 / 9">Screenshot</div>
</div>
```

## Window in a frame

```html preview
<div class="frame frame-lg">
  <div class="window">
    <div class="window-bar window-plain"><span>~/projects/site</span></div>
    <div class="ph ph-plain" style="--ratio: 21 / 9">Terminal output</div>
  </div>
</div>
```

## Placeholders

```html preview
<div class="auto-grid" style="--min: 10rem">
  <div class="ph" style="--ratio: 1">1 : 1</div>
  <div class="ph" style="--ratio: 4 / 3">4 : 3</div>
  <div class="ph ph-plain" style="--ratio: 3 / 4">Portrait</div>
</div>
```

## Classes

| Class | What it does |
|---|---|
| `frame` | Outer hairline, padding, and the child gets an inner hairline and a shadow |
| `frame-lg` | More padding (up to 1rem on wide screens) |
| `window` | A plain app window: border, shadow, clipped corners |
| `window-bar` | Title bar with three neutral dots; its content is centred |
| `window-plain` | A bar without the dots |
| `ph` | Hatched placeholder; `--ratio` sets the aspect ratio (16 / 9 by default) |
| `ph-plain` | A placeholder without the hatch |
