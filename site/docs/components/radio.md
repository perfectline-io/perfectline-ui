---
title: Radio
description: A native radio button; checked, an inset ring leaves a dot.
module: radio
---

Use radios for two to five choices that are all worth seeing at once; for more, use a select.

## A group

```html preview
<fieldset class="fieldset">
  <legend class="legend">Billing period</legend>
  <label class="field-row"><input class="radio" type="radio" name="period" checked><span><span class="label">Monthly</span><span class="hint">Cancel at any time.</span></span></label>
  <label class="field-row"><input class="radio" type="radio" name="period"><span><span class="label">Yearly</span><span class="hint">Two months free.</span></span></label>
</fieldset>
```

## States

```html preview
<div class="cluster">
  <input class="radio" type="radio" name="r-states" aria-label="Off">
  <input class="radio" type="radio" name="r-states" checked aria-label="On">
  <input class="radio radio-accent" type="radio" checked aria-label="Accent">
  <input class="radio" type="radio" aria-invalid="true" aria-label="Invalid">
  <input class="radio" type="radio" checked disabled aria-label="Disabled">
</div>
```

## Classes

| Class | What it does |
|---|---|
| `radio` | On `<input type="radio">` |
| `radio-accent` | Accent fill instead of the ink primary |
