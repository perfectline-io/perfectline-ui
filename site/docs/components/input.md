---
title: Input
description: Text inputs, textareas and selects, the same height and border as buttons.
module: input
---

Put `.input` on an `<input>`, or on a `<label class="input">` when the field needs an icon, muted prefix text or a button inside it. Pair every field with a visible label (see Field).

## Text inputs

```html preview
<div class="stack" style="max-width: 22rem">
  <input class="input" type="text" placeholder="Project name" aria-label="Project name">
  <label class="input">{{icon:search}}<input type="search" placeholder="Search projects"></label>
  <label class="input"><span class="muted">https://</span><input type="text" value="status.example.dev" aria-label="Domain"></label>
  <label class="input">{{icon:lock}}<input type="password" value="correct horse" aria-label="Password"><button class="btn btn-ghost btn-sm btn-square" type="button" aria-label="Show password">{{icon:eye}}</button></label>
</div>
```

## Select and textarea

```html preview
<div class="stack" style="max-width: 22rem">
  <select class="select" aria-label="Region">
    <option>Frankfurt (eu-central)</option>
    <option>Oregon (us-west)</option>
    <option>Singapore (ap-southeast)</option>
  </select>
  <textarea class="textarea" placeholder="What changed in this release?" aria-label="Release notes"></textarea>
</div>
```

## Sizes

Inputs line up with buttons of the same size.

```html preview
<div class="stack" style="max-width: 26rem">
  <div class="cluster" style="flex-wrap: nowrap"><input class="input input-sm" placeholder="Small" aria-label="Small"><button class="btn btn-sm" type="button">Apply</button></div>
  <div class="cluster" style="flex-wrap: nowrap"><input class="input" placeholder="Default" aria-label="Default"><button class="btn btn-primary" type="button">Save</button></div>
  <div class="cluster" style="flex-wrap: nowrap"><input class="input input-lg" placeholder="Large" aria-label="Large"><button class="btn btn-lg" type="button">Subscribe</button></div>
  <div class="join"><input class="input" type="email" placeholder="you@example.com" aria-label="Email"><button class="btn" type="button">Invite</button></div>
  <div class="cluster" style="flex-wrap: nowrap"><select class="select select-sm" aria-label="Role"><option>Admin</option><option selected>Member</option><option>Viewer</option></select><button class="btn btn-sm" type="button">Change role</button></div>
</div>
```

## States

```html preview
<div class="stack" style="max-width: 22rem">
  <input class="input" type="email" value="ana@example" aria-invalid="true" aria-label="Email">
  <input class="input" type="text" value="Archived project" disabled aria-label="Disabled">
  <label class="input"><input type="text" value="pk_live_7f3a9c21" readonly aria-label="API key"><button class="btn btn-ghost btn-sm btn-square" type="button" aria-label="Copy key">{{icon:copy}}</button></label>
</div>
```

## Classes

| Class | What it does |
|---|---|
| `input` | On an `<input>`, or on a `<label>` wrapping one plus icons, `.muted` text or a `.btn` |
| `input-sm`, `input-lg` | Heights matching `btn-sm` and `btn-lg` |
| `select-sm` | A select at `btn-sm` height, for rows and toolbars |
| `textarea` | Multi-line text; grows with its content where `field-sizing` is supported |
| `select` | A native `<select>` with our chevron; a styled picker where `appearance: base-select` works |
| `aria-invalid="true"` | Red border and focus ring; `:user-invalid` does the same after the person edits |
