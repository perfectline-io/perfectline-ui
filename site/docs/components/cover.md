---
title: Cover
description: A course's picture with waves, a diagram and its name.
module: cover
---

Layered waves in the subject's colour, a white diagram or icon, and the course's name. Give every course in a subject the same colour and its own diagram, so a list reads as a set. Everything inside scales with the box, and the colours are the same in light and dark.

## A cover

```html preview
<div style="max-width: 24rem">
  <div class="cover" data-cover="cobalt">
    <svg class="cover-waves" viewBox="0 0 320 180" preserveAspectRatio="none" aria-hidden="true"><path d="M0 50.7C40 50.7 40 27.1 80 27.1C120 27.1 120 20.7 160 20.7C200 20.7 200 33.8 240 33.8C280 33.8 280 18.4 320 18.4V180H0z"/><path d="M0 64C40 64 40 57.7 80 57.7C120 57.7 120 65.4 160 65.4C200 65.4 200 60.9 240 60.9C280 60.9 280 72.8 320 72.8V180H0z"/><path d="M0 77.1C40 77.1 40 96 80 96C120 96 120 91.7 160 91.7C200 91.7 200 77.3 240 77.3C280 77.3 280 103.5 320 103.5V180H0z"/><path d="M0 133.6C40 133.6 40 140.9 80 140.9C120 140.9 120 131.5 160 131.5C200 131.5 200 135.6 240 135.6C280 135.6 280 114.6 320 114.6V180H0z"/><path d="M0 153.6C40 153.6 40 150.1 80 150.1C120 150.1 120 140 160 140C200 140 200 159.2 240 159.2C280 159.2 280 161.9 320 161.9V180H0z"/></svg>
    <div class="cover-body">
      <svg class="cover-art" viewBox="0 0 96 50" aria-hidden="true"><path d="M2 46H34V34H62V22H94"/><path d="M12 32Q26 -8 42 20" stroke-dasharray="3 5"/><rect class="cover-solid" x="6" y="34" width="10" height="10"/><rect class="cover-solid" x="72" y="10" width="10" height="10"/></svg>
      <p class="cover-title">Build a 2D platformer</p>
    </div>
  </div>
</div>
```

## Colours

`data-cover` picks the subject's colour: `cobalt` (the default), `iris`, `jade`, `ember` or `slate`.

```html preview
<div class="auto-grid" style="--min: 13rem">
  <div class="cover" data-cover="iris">
    <svg class="cover-waves" viewBox="0 0 320 180" preserveAspectRatio="none" aria-hidden="true"><path d="M0 29.5C40 29.5 40 26.1 80 26.1C120 26.1 120 25.1 160 25.1C200 25.1 200 30.9 240 30.9C280 30.9 280 44.9 320 44.9V180H0z"/><path d="M0 64.7C40 64.7 40 62.5 80 62.5C120 62.5 120 54.5 160 54.5C200 54.5 200 54 240 54C280 54 280 56 320 56V180H0z"/><path d="M0 86.3C40 86.3 40 93.1 80 93.1C120 93.1 120 110.3 160 110.3C200 110.3 200 99.6 240 99.6C280 99.6 280 94.4 320 94.4V180H0z"/><path d="M0 123.1C40 123.1 40 112.8 80 112.8C120 112.8 120 140.2 160 140.2C200 140.2 200 135.1 240 135.1C280 135.1 280 110.6 320 110.6V180H0z"/><path d="M0 149.2C40 149.2 40 150 80 150C120 150 120 137.1 160 137.1C200 137.1 200 154.2 240 154.2C280 154.2 280 159.8 320 159.8V180H0z"/></svg>
    <div class="cover-body">
      <svg class="cover-art" viewBox="0 0 96 50" aria-hidden="true"><path d="M18 24H78M48 24V8M48 24V40"/><circle class="cover-solid" cx="48" cy="24" r="8"/><circle class="cover-solid" cx="14" cy="24" r="5"/><circle class="cover-solid" cx="82" cy="24" r="5"/><circle class="cover-solid" cx="48" cy="6" r="5"/><circle class="cover-solid" cx="48" cy="42" r="5"/></svg>
      <p class="cover-title">Program with agents</p>
    </div>
  </div>
  <div class="cover" data-cover="jade">
    <svg class="cover-waves" viewBox="0 0 320 180" preserveAspectRatio="none" aria-hidden="true"><path d="M0 38.7C40 38.7 40 42 80 42C120 42 120 28.3 160 28.3C200 28.3 200 27.2 240 27.2C280 27.2 280 35.8 320 35.8V180H0z"/><path d="M0 60.7C40 60.7 40 56.5 80 56.5C120 56.5 120 77.1 160 77.1C200 77.1 200 68.7 240 68.7C280 68.7 280 60.9 320 60.9V180H0z"/><path d="M0 79.6C40 79.6 40 104.5 80 104.5C120 104.5 120 93.2 160 93.2C200 93.2 200 89.8 240 89.8C280 89.8 280 105.2 320 105.2V180H0z"/><path d="M0 120.3C40 120.3 40 121.6 80 121.6C120 121.6 120 108 160 108C200 108 200 122.9 240 122.9C280 122.9 280 113.8 320 113.8V180H0z"/><path d="M0 154.2C40 154.2 40 152.5 80 152.5C120 152.5 120 152 160 152C200 152 200 140.7 240 140.7C280 140.7 280 142.3 320 142.3V180H0z"/></svg>
    <div class="cover-body">
      <svg class="cover-art" viewBox="0 0 96 50" aria-hidden="true"><path d="M48 8L28 24M48 8L68 24M28 24L18 41M28 24L38 41M68 24L78 41"/><circle class="cover-solid" cx="48" cy="7" r="6"/><circle class="cover-solid" cx="28" cy="24" r="6"/><circle class="cover-solid" cx="68" cy="24" r="6"/><circle class="cover-solid" cx="18" cy="41" r="6"/><circle class="cover-solid" cx="38" cy="41" r="6"/><circle class="cover-solid" cx="78" cy="41" r="6"/></svg>
      <p class="cover-title">Data structures</p>
    </div>
  </div>
  <div class="cover" data-cover="ember">
    <svg class="cover-waves" viewBox="0 0 320 180" preserveAspectRatio="none" aria-hidden="true"><path d="M0 19.4C40 19.4 40 36.5 80 36.5C120 36.5 120 25.1 160 25.1C200 25.1 200 33.7 240 33.7C280 33.7 280 17.9 320 17.9V180H0z"/><path d="M0 66.5C40 66.5 40 66 80 66C120 66 120 77.5 160 77.5C200 77.5 200 79.9 240 79.9C280 79.9 280 72.5 320 72.5V180H0z"/><path d="M0 90.6C40 90.6 40 107.7 80 107.7C120 107.7 120 102 160 102C200 102 200 81.7 240 81.7C280 81.7 280 110.2 320 110.2V180H0z"/><path d="M0 109.7C40 109.7 40 110.1 80 110.1C120 110.1 120 136.8 160 136.8C200 136.8 200 111.3 240 111.3C280 111.3 280 111.2 320 111.2V180H0z"/><path d="M0 166.5C40 166.5 40 157.3 80 157.3C120 157.3 120 161.4 160 161.4C200 161.4 200 142.2 240 142.2C280 142.2 280 150.1 320 150.1V180H0z"/></svg>
    <div class="cover-body">
      <svg class="cover-art" viewBox="0 0 96 50" aria-hidden="true"><path d="M6 14H90V34H6zM27 14V34M48 14V34M69 14V34"/><rect class="cover-solid" x="27" y="14" width="21" height="20"/><path d="M37 46V38M58 2V10"/></svg>
      <p class="cover-title">Memory</p>
    </div>
  </div>
  <div class="cover" data-cover="slate">
    <svg class="cover-waves" viewBox="0 0 320 180" preserveAspectRatio="none" aria-hidden="true"><path d="M0 39.7C40 39.7 40 29.9 80 29.9C120 29.9 120 34.9 160 34.9C200 34.9 200 37 240 37C280 37 280 25.6 320 25.6V180H0z"/><path d="M0 79.9C40 79.9 40 56.2 80 56.2C120 56.2 120 65.6 160 65.6C200 65.6 200 54.2 240 54.2C280 54.2 280 66.8 320 66.8V180H0z"/><path d="M0 109.5C40 109.5 40 77.6 80 77.6C120 77.6 120 88.8 160 88.8C200 88.8 200 89.9 240 89.9C280 89.9 280 93.8 320 93.8V180H0z"/><path d="M0 134.1C40 134.1 40 140.6 80 140.6C120 140.6 120 113.8 160 113.8C200 113.8 200 136.2 240 136.2C280 136.2 280 118.3 320 118.3V180H0z"/><path d="M0 152C40 152 40 150 80 150C120 150 120 149.8 160 149.8C200 149.8 200 144.8 240 144.8C280 144.8 280 148.8 320 148.8V180H0z"/></svg>
    <div class="cover-body">
      <svg class="cover-art" viewBox="0 0 96 50" aria-hidden="true"><path d="M14 8H46M24 18H78M24 28H64M34 38H82M14 48H38"/></svg>
      <p class="cover-title">Your first 1,000 lines</p>
    </div>
  </div>
</div>
```

## As a banner

`cover-wide` is low and wide with the diagram beside the name, for the top of a course's page. On phones it is the normal cover. The `cover-kicker` is a short line above the name, such as its place in a series.

```html preview
<div style="max-width: none">
  <div class="cover cover-wide" data-cover="cobalt">
    <svg class="cover-waves" viewBox="0 0 320 180" preserveAspectRatio="none" aria-hidden="true"><path d="M0 27C40 27 40 50.7 80 50.7C120 50.7 120 27.9 160 27.9C200 27.9 200 18.1 240 18.1C280 18.1 280 17.5 320 17.5V180H0z"/><path d="M0 47.5C40 47.5 40 58.8 80 58.8C120 58.8 120 67.3 160 67.3C200 67.3 200 74.5 240 74.5C280 74.5 280 47.7 320 47.7V180H0z"/><path d="M0 82.9C40 82.9 40 81.1 80 81.1C120 81.1 120 87.7 160 87.7C200 87.7 200 101.4 240 101.4C280 101.4 280 105.5 320 105.5V180H0z"/><path d="M0 128.6C40 128.6 40 117 80 117C120 117 120 132.4 160 132.4C200 132.4 200 116 240 116C280 116 280 131.9 320 131.9V180H0z"/><path d="M0 152.1C40 152.1 40 137.2 80 137.2C120 137.2 120 139.6 160 139.6C200 139.6 200 139.5 240 139.5C280 139.5 280 153.4 320 153.4V180H0z"/></svg>
    <div class="cover-body">
      <svg class="cover-art" viewBox="0 0 96 50" aria-hidden="true"><path d="M4 44H92" /><path d="M8 40C22 40 24 6 40 6S56 40 62 40 70 24 76 24 84 40 88 40"/><circle class="cover-solid" cx="40" cy="6" r="4"/></svg>
      <p class="cover-title"><span class="cover-kicker">Course 3</span>Game feel</p>
    </div>
  </div>
</div>
```

## The waves

`js/cover.js` draws them from a name: the same name always gives the same five waves, and it needs no browser, so call it where you build the page.

```js
import { waves } from "@perfectline-io/ui/js/cover.js";

const paths = waves("Game feel").map((d) => `<path d="${d}"/>`).join("");
```

Draw the diagram as strokes in a viewBox 50 units high, and put `cover-solid` on the parts to fill. The name can be a heading: use the level the page needs. When a cover only repeats a name that is written beside it, leave the name out and add `aria-hidden="true"`.

## Classes

| Class | What it does |
|---|---|
| `cover` | The 16:9 box; `data-cover` sets the colour |
| `cover-wide` | A 3:1 banner from 48rem, the diagram beside the name |
| `cover-waves` | The SVG with the five waves, back to front |
| `cover-body` | Holds the diagram and the name |
| `cover-art`, `cover-solid` | The diagram in white strokes, and its filled parts |
| `cover-title`, `cover-kicker` | The name, and a short line above it |
