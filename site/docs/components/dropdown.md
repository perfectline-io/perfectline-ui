---
title: Dropdown
description: A floating panel under a button, on the native popover API, for menus and small forms.
module: dropdown
---

Use a dropdown for a menu of actions behind a button, or with `popover-panel` for a small piece of content: a share box, a date, a quick form. It closes on a click outside or Escape without any script.

## Panel

Without the `popover` attribute the panel draws in place; this is how it looks when open.

```html preview
<div class="cluster" style="align-items: flex-start">
  <div class="dropdown">
    <div class="menu" role="menu" aria-label="Sort by">
      <p class="menu-label">Sort by</p>
      <button class="menu-item" role="menuitemradio" aria-checked="true" type="button">Last deployed</button>
      <button class="menu-item" role="menuitemradio" aria-checked="false" type="button">Name</button>
      <button class="menu-item" role="menuitemradio" aria-checked="false" type="button">Created</button>
    </div>
  </div>
  <div class="dropdown popover-panel">
    <p style="margin: 0 0 0.75rem; font-weight: 500">Share preview</p>
    <div class="join" style="width: 100%">
      <input class="input" value="https://preview.example.dev/a81f" aria-label="Preview link" readonly style="flex: 1">
      <button class="btn" aria-label="Copy link" type="button">{{icon:copy}}</button>
    </div>
  </div>
</div>
```

## Markup

The button names the panel with `popovertarget`. Anchor positioning puts the panel under the button, aligned to its start edge, and flips it above or to the other side when there is no room. `dropdown-end` aligns it to the button's end edge, `dropdown-top` opens it above.

```html preview
<button class="btn" popovertarget="project-actions" type="button">Actions{{icon:chevron-down}}</button>
<div popover class="dropdown dropdown-end" id="project-actions">
  <div class="menu" role="menu">
    <button class="menu-item" role="menuitem" type="button">{{icon:pencil}}Rename</button>
    <button class="menu-item" role="menuitem" type="button">{{icon:copy}}Duplicate</button>
    <hr class="menu-divider">
    <button class="menu-item menu-item-danger" role="menuitem" type="button">{{icon:trash-2}}Delete</button>
  </div>
</div>
```

Keep the `.menu` inside the panel rather than on it. Items with `role="menuitem"`, `menuitemradio` or `menuitemcheckbox` need a `role="menu"` parent; radio and checkbox items each carry `aria-checked`, `"true"` on the chosen one and `"false"` on the rest (it also draws the check). In browsers without anchor positioning the panel opens in the middle of the screen; `src/js/popover-anchor.ts` places it under its button there instead. To anchor to another element than the button, give that element `style="anchor-name: --NAME"` and the panel `style="position-anchor: --NAME"`.

| What `popover-anchor.ts` relies on | Meaning |
|---|---|
| `<div popover class="dropdown" id="ID">` | A panel to place; it runs only when `CSS.supports("position-area: block-end")` is false |
| `<button popovertarget="ID" type="button">` | The element it goes under, found by the panel's id |
| `dropdown-end`, `dropdown-top` on the panel | Align to the button's end edge, or open above |
| Inline `top`, `left` and `margin: 0` on the panel | What it sets on each `toggle` to open, and on scroll and resize while open; 4px from the button, kept 8px inside the viewport, flipped above when there is no room below |

## Classes

| Class | What it does |
|---|---|
| `dropdown` | The floating panel: surface, hairline border, shadow; fades and drops in, at least `--menu-width` wide |
| `dropdown-end`, `dropdown-top` | Align to the button's end edge; open above |
| `popover-panel` | Padding and a 20rem width for content that isn't a menu |
