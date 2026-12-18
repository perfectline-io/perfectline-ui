---
title: Button
description: Actions, in five looks and five sizes, all the same height as inputs.
module: button
---

Use one primary button per view for the main action; everything else is the default or ghost look. A button that navigates is an `<a class="btn">`.

## Looks

```html preview
<div class="cluster">
  <button class="btn btn-primary" type="button">Deploy</button>
  <button class="btn" type="button">Cancel</button>
  <button class="btn btn-outline" type="button">Outline</button>
  <button class="btn btn-soft" type="button">Soft</button>
  <button class="btn btn-ghost" type="button">Ghost</button>
  <button class="btn btn-accent" type="button">Accent</button>
  <button class="btn btn-error" type="button">Delete</button>
  <a class="btn btn-link" href="/read-the-docs">Read the docs</a>
</div>
```

## Sizes and icons

```html preview
<div class="cluster">
  <button class="btn btn-primary btn-xs" type="button">Extra small</button>
  <button class="btn btn-primary btn-sm" type="button">Small</button>
  <button class="btn btn-primary" type="button">{{icon:plus}}New project</button>
  <button class="btn btn-lg" type="button">Large{{icon:arrow-right}}</button>
  <button class="btn btn-square" aria-label="Settings" type="button">{{icon:settings}}</button>
  <button class="btn btn-circle btn-ghost" aria-label="More" type="button">{{icon:ellipsis}}</button>
</div>
```

## States

```html preview
<div class="cluster">
  <button class="btn btn-primary" aria-busy="true" type="button"><span class="spinner"></span>Saving</button>
  <button class="btn" disabled type="button">Disabled</button>
</div>
```

## Joined

```html preview
<div class="join">
  <button class="btn" type="button">Day</button>
  <button class="btn" type="button">Week</button>
  <button class="btn" type="button">Month</button>
</div>
```

## Classes

| Class | What it does |
|---|---|
| `btn` | The default button: surface fill, control border |
| `btn-primary`, `btn-accent`, `btn-neutral`, `btn-error` | Solid fills |
| `btn-outline`, `btn-soft`, `btn-ghost`, `btn-link` | Lighter looks |
| `btn-xs`, `btn-sm`, `btn-lg`, `btn-xl` | Sizes (default is `--h-md`, 36px) |
| `btn-square`, `btn-circle`, `btn-block` | Shape and width |
| `spinner` | A spinning ring in the current text colour |
| `join`, `join-vertical` | Controls joined into one, outer corners only |
