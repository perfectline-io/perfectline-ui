---
title: Fold
description: A disclosure on phones and tablets that is always open on wide screens.
module: fold
---

A `<details class="fold">` is folded under its summary on smaller screens. From 64rem (`fold-md`: from 48rem) the summary hides and the content always shows, so one piece of markup serves a filter column beside a product grid or an order summary beside a checkout form, with no script. Browsers without `::details-content` keep it a disclosure at every width. Narrow the window to see it fold.

## Filters

```html preview
<details class="fold">
  <summary class="btn btn-block">{{icon:sliders-horizontal}}Filters<span class="badge">2</span></summary>
  <div class="stack" style="padding-block-start: 1rem">
    <label class="field-row"><input class="checkbox" type="checkbox" checked><span>Mugs</span></label>
    <label class="field-row"><input class="checkbox" type="checkbox" checked><span>Bowls</span></label>
    <label class="field-row"><input class="checkbox" type="checkbox"><span>Plates</span></label>
  </div>
</details>
```

## Summary bar

`fold-bar` draws the summary as a bar with a chevron that turns; `fold-bar-end` puts a value (a count, a total) before the chevron.

```html preview
<details class="fold fold-md" style="max-width: 26rem">
  <summary class="fold-bar">{{icon:shopping-bag}}<span>Order summary</span><span class="fold-bar-end">$148.09</span>{{icon:chevron-down}}</summary>
  <p class="muted" style="padding: 1rem">Three items, shipping free.</p>
</details>
```

## Classes

| Class | What it does |
|---|---|
| `fold` | A `<details>` that folds below 64rem and is always open, summary hidden, from 64rem |
| `fold-md` | The same from 48rem |
| `fold-bar` | A summary drawn as a bar: icon, label, a chevron at the end that turns when open |
| `fold-bar-end` | A value at the end of the bar, before the chevron |
