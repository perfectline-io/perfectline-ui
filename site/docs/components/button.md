---
title: Button
description: Actions, in five looks and five sizes, all the same height as inputs.
module: button
---

Use one primary button per view for the main action; everything else is the default or ghost look. A button that navigates is an `<a class="btn">`.

## Looks

```html preview
<div class="cluster">
  <button class="btn btn-primary">Deploy</button>
  <button class="btn">Cancel</button>
  <button class="btn btn-outline">Outline</button>
  <button class="btn btn-soft">Soft</button>
  <button class="btn btn-ghost">Ghost</button>
  <button class="btn btn-accent">Accent</button>
  <button class="btn btn-error">Delete</button>
  <a class="btn btn-link" href="#">Read the docs</a>
</div>
```

## Sizes and icons

```html preview
<div class="cluster">
  <button class="btn btn-primary btn-xs">Extra small</button>
  <button class="btn btn-primary btn-sm">Small</button>
  <button class="btn btn-primary">{{icon:plus}}New project</button>
  <button class="btn btn-lg">Large{{icon:arrow-right}}</button>
  <button class="btn btn-square" aria-label="Settings">{{icon:settings}}</button>
  <button class="btn btn-circle btn-ghost" aria-label="More">{{icon:ellipsis}}</button>
</div>
```

## States

```html preview
<div class="cluster">
  <button class="btn btn-primary" aria-busy="true"><span class="spinner"></span>Saving</button>
  <button class="btn" disabled>Disabled</button>
</div>
```

## Joined

```html preview
<div class="join">
  <button class="btn">Day</button>
  <button class="btn">Week</button>
  <button class="btn">Month</button>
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
