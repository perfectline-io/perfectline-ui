---
title: Toolbar
description: "A row of small controls above a list, table or board: search, selects, buttons."
module: toolbar
---

Put a toolbar right above the thing it filters. Use the small sizes (`input-sm`, `select-sm`, `btn-sm`) and wrap filters in a `<search>`. Below 40rem the search takes the first row and the selects share the second, and what stands at the end comes last.

## Filters

```html preview
<search class="toolbar">
  <label class="input input-sm">{{icon:search}}<input type="search" placeholder="Search tickets" aria-label="Search tickets"></label>
  <select class="select select-sm" aria-label="Kind"><option>All kinds</option><option>Bug</option><option>Feature</option></select>
  <select class="select select-sm" aria-label="Sprint"><option>All sprints</option><option>Sprint 4</option><option>Sprint 5</option></select>
  <button class="btn btn-ghost btn-sm" type="button">Clear</button>
  <div class="toolbar-end"><span class="muted text-ui tabular">3 of 12</span></div>
</search>
```

## Classes

| Class | What it does |
|---|---|
| `toolbar` | The row, with a hairline below; it wraps when there is no room |
| `toolbar-end` | The controls at the end of the row |

| Variable | Default | What it sets |
|---|---|---|
| `--toolbar-pad` | `0.625rem 1rem` | Padding of the row |
