---
title: Divider
description: Hairline rules between sections, labelled rules, and short vertical rules between groups.
module: divider
---

Prefer space to rules; use a divider when two groups would otherwise run together.

## Horizontal

```html preview
<div>
  <p class="text-ui muted">Profile</p>
  <hr class="divider">
  <p class="text-ui muted">Notifications</p>
  <hr class="divider divider-soft">
  <p class="text-ui muted">Billing</p>
</div>
```

## With a label

```html preview
<div style="max-width: 22rem">
  <button class="btn btn-block" type="button">Continue with a passkey</button>
  <div class="divider-label">or</div>
  <button class="btn btn-primary btn-block" type="button">Continue with email</button>
</div>
```

## Vertical

```html preview
<div class="cluster" style="--cluster-gap: 0.75rem">
  <button class="btn btn-ghost btn-sm" type="button">Bold</button>
  <button class="btn btn-ghost btn-sm" type="button">Italic</button>
  <hr class="divider divider-vertical">
  <button class="btn btn-ghost btn-sm" type="button">Link</button>
  <button class="btn btn-ghost btn-sm" type="button">Quote</button>
</div>
```

## Classes

| Class | What it does |
|---|---|
| `divider` | A 1px rule with 16px above and below (`--divider-space`) |
| `divider-soft` | A fainter rule |
| `divider-vertical` | A 20px vertical rule (`--divider-length`) for rows |
| `divider-label` | Text between two rules |
