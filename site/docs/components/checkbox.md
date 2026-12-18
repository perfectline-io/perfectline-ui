---
title: Checkbox
description: A native checkbox with a drawn tick, an indeterminate bar and an accent variant.
module: checkbox
---

Use a checkbox for an option that is saved with the form; for a setting that applies at once, use a toggle.

## States

```html preview
<div class="cluster">
  <input class="checkbox" type="checkbox" aria-label="Unchecked">
  <input class="checkbox" type="checkbox" checked aria-label="Checked">
  <input class="checkbox" type="checkbox" aria-label="Some selected" data-indeterminate><script>for (const el of document.querySelectorAll("[data-indeterminate]")) el.indeterminate = true;</script>
  <input class="checkbox checkbox-accent" type="checkbox" checked aria-label="Accent">
  <input class="checkbox" type="checkbox" aria-invalid="true" aria-label="Invalid">
  <input class="checkbox" type="checkbox" checked disabled aria-label="Disabled">
</div>
```

## With labels

```html preview
<div class="stack">
  <label class="field-row"><input class="checkbox" type="checkbox" checked><span class="label">Remember this device</span></label>
  <label class="field-row"><input class="checkbox" type="checkbox"><span><span class="label">I agree to the terms</span><span class="hint">You can read them before you sign up.</span></span></label>
</div>
```

## Classes

| Class | What it does |
|---|---|
| `checkbox` | On `<input type="checkbox">`; set `indeterminate` from script for the bar |
| `checkbox-accent` | Accent fill instead of the ink primary |
