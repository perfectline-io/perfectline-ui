---
title: Sidebar
description: App navigation down the side, with section labels, counts and folding groups.
module: sidebar
---

Use the sidebar for an app's main navigation when it has more than five places to go. On phones, put the same `.sidebar` inside a drawer.

## App navigation

```html preview
<nav class="sidebar" aria-label="Main">
  <p class="sidebar-label">Workspace</p>
  <a class="sidebar-link" href="#" aria-current="page">{{icon:layout-dashboard}}Overview</a>
  <a class="sidebar-link" href="#">{{icon:inbox}}Inbox<span class="sidebar-count">12</span></a>
  <a class="sidebar-link" href="#">{{icon:chart-column}}Reports</a>
  <details class="sidebar-group" open>
    <summary class="sidebar-link">{{icon:folder}}Projects</summary>
    <a class="sidebar-link" href="#">Marketing site</a>
    <a class="sidebar-link" href="#" aria-current="page">Mobile app</a>
    <a class="sidebar-link" href="#">Billing service</a>
  </details>
  <p class="sidebar-label">Account</p>
  <a class="sidebar-link" href="#">{{icon:users}}Team<span class="sidebar-count">8</span></a>
  <a class="sidebar-link" href="#">{{icon:settings}}Settings</a>
  <div class="sidebar-footer">
    <a class="sidebar-link" href="#">{{icon:circle-help}}Help and docs</a>
  </div>
</nav>
```

## Classes

| Class | What it does |
|---|---|
| `sidebar` | The column, `--sidebar-width` wide |
| `sidebar-sticky` | Sticks to the top and scrolls on its own when taller than the screen |
| `sidebar-label` | A small muted section heading |
| `sidebar-link` | A link with an optional icon; `aria-current="page"` gives it the selected fill |
| `sidebar-count` | A number at the end of a link, in mono |
| `sidebar-group` | On `<details>`: its `<summary class="sidebar-link">` folds the links under it, which hang off a hairline; the current one marks the line in the accent |
| `sidebar-footer` | Pushed to the bottom, with a hairline above |
