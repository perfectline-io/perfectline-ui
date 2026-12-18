---
title: Dialog
description: A modal panel for one short task, on the native dialog element; a bottom sheet on phones.
module: dialog
---

Use a dialog for a short task that blocks the page: confirm a delete, rename something, fill a small form. For longer side work that should keep the page in view, use a drawer.

## Panel

A `<div class="modal">` draws the panel in place; this is how it looks when open.

```html preview
<div class="modal">
  <div class="modal-header">
    <h2 class="modal-title">Delete this project?</h2>
    <p>The project, its 14 deployments and their logs are removed for everyone on the team. This can't be undone.</p>
  </div>
  <button type="button" class="btn btn-ghost btn-square btn-sm modal-close" aria-label="Close">{{icon:x}}</button>
  <div class="modal-footer">
    <button type="button" class="btn">Cancel</button>
    <button type="button" class="btn btn-error">Delete project</button>
  </div>
</div>
```

## With a form

```html preview
<div class="modal modal-sm">
  <div class="modal-header">
    <h2 class="modal-title">Rename project</h2>
  </div>
  <button type="button" class="btn btn-ghost btn-square btn-sm modal-close" aria-label="Close">{{icon:x}}</button>
  <div class="modal-body">
    <label class="field">
      <span class="label">Name</span>
      <input class="input" value="northwind-api">
    </label>
  </div>
  <div class="modal-footer">
    <button type="button" class="btn">Cancel</button>
    <button type="button" class="btn btn-primary">Save</button>
  </div>
</div>
```

## Markup

A real dialog is a `<dialog class="modal">` with an id. Buttons open and close it with invoker commands, and `closedby="any"` closes it on a click outside or Escape. `src/js/dialog.ts` does the same in browsers that lack `commandfor` or `closedby`; with neither, `dialog.showModal()` and `dialog.close()` work everywhere.

```html preview
<button type="button" class="btn" commandfor="rename-dialog" command="show-modal">Rename</button>

<dialog class="modal modal-sm" id="rename-dialog" closedby="any" aria-labelledby="rename-title">
  <form method="dialog">
    <div class="modal-header">
      <h2 class="modal-title" id="rename-title">Rename project</h2>
    </div>
    <button type="button" class="btn btn-ghost btn-square btn-sm modal-close" commandfor="rename-dialog" command="close" aria-label="Close">{{icon:x}}</button>
    <div class="modal-body">
      <label class="field">
        <span class="label">Name</span>
        <input class="input" name="name" value="northwind-api" autofocus>
      </label>
    </div>
    <div class="modal-footer">
      <button type="button" class="btn" commandfor="rename-dialog" command="close">Cancel</button>
      <button type="submit" class="btn btn-primary" value="save">Save</button>
    </div>
  </form>
</dialog>
```

The page behind an open dialog doesn't scroll. Focus moves into the dialog (to the `autofocus` element if there is one) and back to the button when it closes; the browser does both.

| What `dialog.ts` relies on | Meaning |
|---|---|
| `<button commandfor="ID" command="show-modal">` | Open dialog ID as a modal |
| `<button commandfor="ID" command="close">` | Close it; `command="request-close"` lets a `cancel` handler stop it |
| `closedby="any"` on the dialog | A click on the backdrop or Escape closes it |

## Drawn in place

To show a dialog open inside a page section, for a preview, a screenshot or docs, use a `<div class="modal">` with `role="dialog"` in a `modal-stage`: the scrim over the page colour, the panel centred on it, a bottom sheet on phones. A `<div class="drawer">` in a stage sits along its end.

```html preview
<div class="modal-stage">
  <div class="modal modal-sm" role="dialog" aria-labelledby="stage-title">
    <div class="modal-header">
      <h2 class="modal-title" id="stage-title">Leave without saving?</h2>
      <p>Your changes to this page will be lost.</p>
    </div>
    <div class="modal-footer">
      <button class="btn" type="button">Keep editing</button>
      <button class="btn btn-primary" type="button">Leave</button>
    </div>
  </div>
</div>
```

## Classes

| Class | What it does |
|---|---|
| `modal` | The panel: surface, hairline border, large shadow; fades and scales in, bottom sheet below 40rem |
| `modal-sm`, `modal-lg` | Widths from `--dialog-sm` (25rem) and `--dialog-lg` (50rem); default `--dialog-md` (35rem) |
| `modal-header`, `modal-title` | Title and an optional `<p>` under it |
| `modal-body` | The content; scrolls when the dialog is taller than the screen |
| `modal-footer` | Actions at the end, on a faint band; stacked full width on phones |
| `modal-close` | Puts a small ghost button in the top corner |
| `modal-stage` | The page under an open dialog, drawn in place: scrim over the page colour, a `<div class="modal">` centred on it or a `<div class="drawer">` along its end |
