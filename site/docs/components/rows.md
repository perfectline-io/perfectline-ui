---
title: Rows
description: A list whose rows share columns, so names, values and actions line up like a table's but wrap like a list's.
module: rows
---

Use rows for members, environment variables, API keys, domains: a handful of things per row that should line up from row to row, where a table would be too rigid on a phone. Set the columns once on `.rows` with `--rows-cols`; each row takes them through subgrid, so a long name in one row widens that column for every row. Change `--rows-cols` at a breakpoint to fold columns away on small screens, or add `rows-fold` for the common case: name, value, action.

## Members

```html preview
<ul class="rows rows-fold rows-panel text-sm" style="--rows-cols: minmax(0, 1fr) auto auto">
  <li>
    <div class="cluster" style="--cluster-gap: 0.75rem; flex-wrap: nowrap"><span class="avatar">MO</span><div><p><strong>Maya Okafor</strong></p><p class="muted text-ui">maya@northwind.dev</p></div></div>
    <span class="badge">Owner</span>
    <button class="btn btn-ghost btn-sm btn-square" type="button" aria-label="More actions for Maya Okafor">{{icon:ellipsis}}</button>
  </li>
  <li>
    <div class="cluster" style="--cluster-gap: 0.75rem; flex-wrap: nowrap"><span class="avatar">JL</span><div><p><strong>Jonas Lindqvist</strong></p><p class="muted text-ui">jonas@northwind.dev</p></div></div>
    <span class="badge">Admin</span>
    <button class="btn btn-ghost btn-sm btn-square" type="button" aria-label="More actions for Jonas Lindqvist">{{icon:ellipsis}}</button>
  </li>
  <li>
    <div class="cluster" style="--cluster-gap: 0.75rem; flex-wrap: nowrap"><span class="avatar">{{icon:bot}}</span><div><p><strong>Deploy bot</strong></p><p class="muted text-ui">Added by Maya, Dec 2</p></div></div>
    <span class="badge">Viewer</span>
    <button class="btn btn-ghost btn-sm btn-square" type="button" aria-label="More actions for Deploy bot">{{icon:ellipsis}}</button>
  </li>
</ul>
```

## Key and value

Below 40rem `rows-fold` moves each value under its name, and the action stays at the end of the row.

```html preview
<ul class="rows rows-fold rows-panel text-sm" style="--rows-cols: minmax(0, 12rem) minmax(0, 1fr) auto">
  <li><span class="mono">DATABASE_URL</span><span class="mono muted">postgres://••••••••@db.internal:5432/app</span><button class="btn btn-ghost btn-sm" type="button">Edit</button></li>
  <li><span class="mono">STRIPE_KEY</span><span class="mono muted">sk_live_••••••••4f2a</span><button class="btn btn-ghost btn-sm" type="button">Edit</button></li>
  <li><span class="mono">LOG_LEVEL</span><span class="mono">info</span><button class="btn btn-ghost btn-sm" type="button">Edit</button></li>
</ul>
```

## In a card

```html preview
<div class="card">
  <div class="card-body">
    <h3 class="card-title">API keys</h3>
    <p>Keys work in every project of this workspace.</p>
  </div>
  <ul class="rows text-sm">
    <li><div><p class="label">Deploy bot</p><p class="muted">Used 12 minutes ago</p></div><button class="btn btn-sm" type="button">Revoke</button></li>
    <li><div><p class="label">Status page</p><p class="muted">Never used</p></div><button class="btn btn-sm" type="button">Revoke</button></li>
  </ul>
</div>
```

## With a filter

Point a field at the list with `data-filter` and load `js/filter.js`: it hides every `data-filter-item` that doesn't hold all the typed words. Words to find an item by that don't show in it go in the attribute's value. A `data-filter-group` with nothing left hides too, and `data-filter-empty` shows when nothing matches. With `aria-keyshortcuts="/"` the `/` key moves to the field.

```html preview
<div class="stack">
  <label class="input">{{icon:search}}<input type="search" placeholder="Search projects" aria-label="Search projects" aria-keyshortcuts="/" data-filter="#projects-list"><kbd class="kbd">/</kbd></label>
  <div id="projects-list">
    <ul class="rows rows-panel text-sm">
      <li data-filter-item="typescript"><span class="label">api</span><span class="muted">Dec 9</span></li>
      <li data-filter-item="astro"><span class="label">docs</span><span class="muted">Dec 12</span></li>
      <li data-filter-item="react"><span class="label">web</span><span class="muted">Nov 30</span></li>
    </ul>
    <p class="muted text-sm" data-filter-empty hidden>No project matches.</p>
  </div>
</div>
```

## Classes

| Class | What it does |
|---|---|
| `rows` | The list: a grid whose columns come from `--rows-cols` (default: the rest, then the action); every child is one row on subgrid, with a soft hairline between rows |
| `rows-fold` | Below 40rem: the middle children drop under the first, the last child stays at the end of the row |
| `rows-panel` | Puts the list on a card surface with a border and shadow |

| Variable | Default | What it sets |
|---|---|---|
| `--rows-cols` | `minmax(0, 1fr) auto` | The shared columns |
| `--rows-gap` | `1rem` | Space between columns |
| `--rows-pad` | `0.75rem 1rem` | Padding of each row |
