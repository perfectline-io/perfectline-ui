---
title: Theme switch
description: Light, dark or match the system, as three icon buttons in one hairline frame.
module: theme-switch
---

Put one where a visitor expects page settings: the end of a header, a footer, the foot of an app sidebar, and as a labelled row in a phone menu sheet. The markup is a `<fieldset>` with a legend for screen readers and three ghost icon buttons; each button names its theme in `data-set-theme` and its state in `aria-pressed`. Pressed buttons sit on the selected tint, the others are muted. Use `btn-xs` buttons in a bar and `btn-sm` where fingers tap. Its `display` has no specificity, so `navbar-wide` or a class of your own hides it at a width; the blocks `header-simple`, `footer-simple`, `docs-shell`, `shell-sidebar` and `shell-stacked` show where it goes.

## In a bar

```html preview
<fieldset class="theme-switch">
  <legend class="sr-only">Colour theme</legend>
  <button class="btn btn-ghost btn-xs btn-square" type="button" data-set-theme="light" aria-pressed="false" aria-label="Light">{{icon:sun}}</button>
  <button class="btn btn-ghost btn-xs btn-square" type="button" data-set-theme="dark" aria-pressed="false" aria-label="Dark">{{icon:moon}}</button>
  <button class="btn btn-ghost btn-xs btn-square" type="button" data-set-theme="system" aria-pressed="true" aria-label="Match the system">{{icon:monitor}}</button>
</fieldset>
```

## As a row in a sheet

The visible word is `aria-hidden`, since the legend already names the group.

```html preview
<div class="theme-switch-row" style="max-width: 20rem">
  <span aria-hidden="true">Theme</span>
  <fieldset class="theme-switch">
    <legend class="sr-only">Colour theme</legend>
    <button class="btn btn-ghost btn-sm btn-square" type="button" data-set-theme="light" aria-pressed="false" aria-label="Light">{{icon:sun}}</button>
    <button class="btn btn-ghost btn-sm btn-square" type="button" data-set-theme="dark" aria-pressed="true" aria-label="Dark">{{icon:moon}}</button>
    <button class="btn btn-ghost btn-sm btn-square" type="button" data-set-theme="system" aria-pressed="false" aria-label="Match the system">{{icon:monitor}}</button>
  </fieldset>
</div>
```

## With dim

Products that offer the dim theme add a fourth button the same way.

```html preview
<fieldset class="theme-switch">
  <legend class="sr-only">Colour theme</legend>
  <button class="btn btn-ghost btn-xs btn-square" type="button" data-set-theme="light" aria-pressed="false" aria-label="Light">{{icon:sun}}</button>
  <button class="btn btn-ghost btn-xs btn-square" type="button" data-set-theme="dim" aria-pressed="false" aria-label="Dim">{{icon:sun-moon}}</button>
  <button class="btn btn-ghost btn-xs btn-square" type="button" data-set-theme="dark" aria-pressed="false" aria-label="Dark">{{icon:moon}}</button>
  <button class="btn btn-ghost btn-xs btn-square" type="button" data-set-theme="system" aria-pressed="true" aria-label="Match the system">{{icon:monitor}}</button>
</fieldset>
```

## Wiring

`dist/js/theme.js` wires every `[data-set-theme]` button on the page by delegation: a click stores the choice in `localStorage`, sets `data-theme` on `<html>` (none for system) and sets `aria-pressed="true"` on every button with that value and `"false"` on the rest, so a header and a footer switch stay in step. Write `aria-pressed="true"` on the system button in the markup; the script corrects it on load. Put the boot line from [Getting started](/guides/getting-started/) in `<head>` so the first paint already has the stored theme and the page doesn't flash. Without the script the buttons do nothing, so leave the switch out of pages that don't load it.

## Classes

| Class | What it does |
|---|---|
| `theme-switch` | On the `<fieldset>`: a hairline frame around the buttons, no fieldset margin or padding. Its buttons are muted; the one with `aria-pressed="true"` is ink on the selected tint |
| `theme-switch-row` | A label and the switch on one row, pushed to the two ends, for a phone sheet or a sidebar foot |
