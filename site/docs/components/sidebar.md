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
  <a class="sidebar-link" href="/overview" aria-current="page">{{icon:layout-dashboard}}Overview</a>
  <a class="sidebar-link" href="/inbox">{{icon:inbox}}Inbox<span class="sidebar-count">12</span></a>
  <a class="sidebar-link" href="/reports">{{icon:chart-column}}Reports</a>
  <details class="sidebar-group" open>
    <summary class="sidebar-link">{{icon:folder}}Projects</summary>
    <a class="sidebar-link" href="/marketing-site">Marketing site</a>
    <a class="sidebar-link" href="/mobile-app" aria-current="page">Mobile app</a>
    <a class="sidebar-link" href="/billing-service">Billing service</a>
  </details>
  <p class="sidebar-label">Account</p>
  <a class="sidebar-link" href="/team">{{icon:users}}Team<span class="sidebar-count">8</span></a>
  <a class="sidebar-link" href="/settings">{{icon:settings}}Settings</a>
  <div class="sidebar-footer">
    <a class="sidebar-link" href="/help-and-docs">{{icon:circle-help}}Help and docs</a>
  </div>
</nav>
```

## A sheet on phones

Add `sidebar-sheet`, an id and `popover`: below 48rem the sidebar leaves the page and opens as a sheet from the start edge, from a button with `popovertarget` and `sidebar-sheet-toggle`. From 48rem it stands in the page and the toggle hides. Narrow the window to try it.

```html preview
<div>
  <button class="btn btn-sm sidebar-sheet-toggle" type="button" popovertarget="sb-sheet">{{icon:menu}}Menu</button>
  <nav class="sidebar sidebar-sheet" id="sb-sheet" popover aria-label="Main">
    <div class="cluster" style="justify-content: space-between">
      <p class="sidebar-label">Workspace</p>
      <button class="btn btn-ghost btn-sm btn-square sidebar-sheet-toggle" type="button" popovertarget="sb-sheet" popovertargetaction="hide" aria-label="Close navigation">{{icon:x}}</button>
    </div>
    <a class="sidebar-link" href="/overview" aria-current="page">{{icon:layout-dashboard}}Overview</a>
    <a class="sidebar-link" href="/deployments">{{icon:rocket}}Deployments</a>
    <a class="sidebar-link" href="/settings">{{icon:settings}}Settings</a>
  </nav>
</div>
```

## Classes

| Class | What it does |
|---|---|
| `sidebar` | The column, `--sidebar-width` wide |
| `sidebar-sticky` | Sticks to the top and scrolls on its own when taller than the screen |
| `sidebar-label` | A small muted section heading |
| `sidebar-link` | A link with an optional icon; `aria-current="page"` gives it the selected fill |
| `sidebar-count` | A number at the end of a link, in mono; on the current link it steps up to muted so it keeps AA on the selected fill (so does `.subtle` text there) |
| `sidebar-group` | On `<details>`: its `<summary class="sidebar-link">` folds the links under it, which hang off a hairline; the current one marks the line in the accent |
| `sidebar-sheet` | With `popover` and an id: a sheet from the start edge below 48rem, in the page from 48rem |
| `sidebar-sheet-toggle` | On the `popovertarget` buttons that open and close it; hidden from 48rem |
| `sidebar-footer` | Pushed to the bottom, with a hairline above |
