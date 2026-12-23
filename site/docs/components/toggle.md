---
title: Toggle
description: A switch for settings that apply at once, without a save button.
module: toggle
---

Put `role="switch"` on the checkbox so screen readers announce on and off; its own `checked` carries the state, so it needs no `aria-checked`. The track takes the selector radius, so it is square in the sharp preset and a pill in the soft one.

## States

```html preview
<div class="cluster">
  <input class="toggle" type="checkbox" role="switch" aria-label="Off">
  <input class="toggle" type="checkbox" role="switch" checked aria-label="On">
  <input class="toggle toggle-accent" type="checkbox" role="switch" checked aria-label="Accent">
  <input class="toggle" type="checkbox" role="switch" disabled aria-label="Disabled off">
  <input class="toggle" type="checkbox" role="switch" checked disabled aria-label="Disabled on">
</div>
```

## Settings rows

```html preview
<div class="stack" style="max-width: 26rem">
  <label class="field-row"><input class="toggle" type="checkbox" role="switch" checked><span><span class="label">Preview deployments</span><span class="hint">Build every pull request on its own URL.</span></span></label>
  <label class="field-row"><input class="toggle" type="checkbox" role="switch"><span><span class="label">Protect previews with a password</span></span></label>
</div>
```

## Classes

| Class | What it does |
|---|---|
| `toggle` | On `<input type="checkbox" role="switch">` |
| `toggle-accent` | Accent track when on |
