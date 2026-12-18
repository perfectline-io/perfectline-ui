---
title: Drawer
description: A full-height panel that slides in from the side, for details and settings next to the page.
module: drawer
---

Use a drawer for side work that needs room but not a new page: the details of a row, filters, settings. It opens from the inline end; `drawer-start` opens it from the start, for navigation.

## Panel

A `<div class="drawer">` draws the panel in place. Its parts are the dialog's: `modal-header`, `modal-body`, `modal-footer` and `modal-close`.

```html preview
<div class="drawer">
  <div class="modal-header">
    <h2 class="modal-title">Invoice INV-2041</h2>
    <p>Issued 3 December, due in 14 days</p>
  </div>
  <button type="button" class="btn btn-ghost btn-square btn-sm modal-close" aria-label="Close">{{icon:x}}</button>
  <div class="modal-body">
    <p>Hosting, Team plan, 12 seats. Billed monthly to the card ending 4421.</p>
    <p class="muted">Amount due: $348.00</p>
  </div>
  <div class="modal-footer">
    <button type="button" class="btn">{{icon:download}}PDF</button>
    <button type="button" class="btn btn-primary">Mark as paid</button>
  </div>
</div>
```

## Markup

Like a dialog: a `<dialog class="drawer">` with an id, opened with `command="show-modal"`. `src/js/dialog.ts` covers browsers without invoker commands or `closedby`.

```html preview
<button type="button" class="btn" commandfor="filters" command="show-modal">{{icon:sliders-horizontal}}Filters</button>

<dialog class="drawer" id="filters" closedby="any" aria-labelledby="filters-title">
  <div class="modal-header">
    <h2 class="modal-title" id="filters-title">Filters</h2>
  </div>
  <button type="button" class="btn btn-ghost btn-square btn-sm modal-close" commandfor="filters" command="close" aria-label="Close">{{icon:x}}</button>
  <div class="modal-body">Status, owner and date range go here.</div>
  <div class="modal-footer">
    <button type="button" class="btn" commandfor="filters" command="close">Cancel</button>
    <button type="button" class="btn btn-primary" commandfor="filters" command="close">Apply</button>
  </div>
</dialog>
```

## Classes

| Class | What it does |
|---|---|
| `drawer` | Full-height panel at the inline end, `--drawer-width` (26rem) wide, at most the screen less 3rem; slides in |
| `drawer-start` | Opens from the inline start instead |
| `modal-header`, `modal-title`, `modal-body`, `modal-footer`, `modal-close` | The same parts as the dialog (requires `dialog`) |
