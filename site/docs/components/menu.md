---
title: Menu
description: A vertical list of actions or links, for dropdowns, the command palette and side panels.
module: menu
---

Use a menu for a short list of actions on one thing; the first example sits in a dropdown panel, the second on the page. Group items with a label or a divider, put a shortcut at the end with `menu-kbd`, and mark the destructive one with `menu-item-danger`.

## Actions

```html preview
<div class="dropdown">
<div class="menu" role="menu" aria-label="Project">
  <button class="menu-item" role="menuitem" type="button">{{icon:pencil}}Rename<span class="menu-kbd">R</span></button>
  <button class="menu-item" role="menuitem" type="button">{{icon:copy}}Duplicate<span class="menu-kbd">⌘D</span></button>
  <button class="menu-item" role="menuitem" type="button">{{icon:share-2}}Share<span class="menu-kbd">⌘⇧S</span></button>
  <button class="menu-item" role="menuitem" aria-disabled="true" type="button">{{icon:archive}}Archive</button>
  <hr class="menu-divider">
  <button class="menu-item menu-item-danger" role="menuitem" type="button">{{icon:trash-2}}Delete</button>
</div>
</div>
```

## Links with groups

```html preview
<ul class="menu" style="max-width: 16rem">
  <li><p class="menu-label">Workspace</p></li>
  <li><a class="menu-item" href="/projects" aria-current="page">{{icon:folder}}Projects</a></li>
  <li><a class="menu-item" href="/documents">{{icon:file-text}}Documents</a></li>
  <li><p class="menu-label">Account</p></li>
  <li><a class="menu-item" href="/profile">{{icon:user}}Profile</a></li>
  <li><a class="menu-item" href="/billing">{{icon:credit-card}}Billing</a></li>
  <li><a class="menu-item" href="/sign-out">{{icon:log-out}}Sign out</a></li>
</ul>
```

## Classes

| Class | What it does |
|---|---|
| `menu` | The list: a column of items with a small inset; works on `<div>`, `<nav>` or `<ul>` |
| `menu-item` | One row, `<a>` or `<button type="button">`: icon, text and an optional `menu-kbd`; hover fill, `aria-current` or `aria-checked="true"` selected, `aria-selected="true"` highlighted |
| `menu-item-danger` | A destructive item in the error colour |
| `menu-label` | A small group heading |
| `menu-divider` | A hairline between groups, on an `<hr>` |
| `menu-kbd` | A keyboard shortcut at the end of the row |
