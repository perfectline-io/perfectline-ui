---
title: Choice
description: Radios and checkboxes drawn as cards and tiles, the checked one outlined, no script.
module: choice
---

Wrap each radio or checkbox and its text in a `<label class="choice">`. The checked card takes a 2px ink line. Put the cards in a `choices` grid: it fits as many columns as there is room for, at least 14rem each.

## Option cards

```html preview
<fieldset class="choices">
  <legend class="sr-only">Delivery</legend>
  <label class="choice"><input class="radio" type="radio" name="delivery" value="standard" checked><span class="choice-body"><span>Standard</span><span>4–6 business days</span></span><span class="choice-aside">Free</span></label>
  <label class="choice"><input class="radio" type="radio" name="delivery" value="express"><span class="choice-body"><span>Express</span><span>1–2 business days</span></span><span class="choice-aside">$18.00</span></label>
</fieldset>
```

## Tiles

`choice-tile` hides the control, which still covers the tile and takes clicks, keys and focus. `choices-sm` packs small tiles in a row.

```html preview
<fieldset class="choices choices-sm" style="max-width: 22rem">
  <legend class="sr-only">Size</legend>
  <label class="choice choice-tile"><input type="radio" name="size" value="8">8 oz<span>$26</span></label>
  <label class="choice choice-tile"><input type="radio" name="size" value="12" checked>12 oz<span>$28</span></label>
  <label class="choice choice-tile"><input type="radio" name="size" value="16" disabled>16 oz<span>Sold out</span></label>
</fieldset>
```

## Classes

| Class | What it does |
|---|---|
| `choices` | A grid of choices, as many columns as fit at 14rem (`--choice-min`) |
| `choices-sm` | Small tiles: 4.5rem columns, tighter gaps |
| `choice` | A card around a radio or checkbox and its text; hover tint, a 2px ink line when checked, dashed and faded when disabled |
| `choice-body` | Title and description stacked; the first line medium, the rest small and muted |
| `choice-aside` | A price or count at the end |
| `choice-tile` | A centred tile with the control hidden over it; a small muted `<span>` under the label |
