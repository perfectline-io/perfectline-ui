---
title: Toast
description: Short notices that appear in a corner and leave by themselves.
module: toast
---

Use a toast to confirm something that just happened away from where the person is looking: saved, copied, sent, failed to sync. Keep it to a title and one line, offer at most one action (Undo), and never put the only copy of important information in one.

## Toasts

```html preview
<div class="stack" style="max-width: 22.5rem">
  <div class="toast toast-success">
    {{icon:circle-check}}
    <div class="toast-body">
      <p class="toast-title">Changes saved</p>
      <p class="toast-text">Your billing details are up to date.</p>
    </div>
    <button class="btn btn-ghost btn-square btn-xs toast-close" aria-label="Dismiss" type="button">{{icon:x}}</button>
  </div>
  <div class="toast">
    {{icon:archive}}
    <div class="toast-body">
      <p class="toast-title">3 projects archived</p>
    </div>
    <button class="btn btn-sm" type="button">Undo</button>
  </div>
  <div class="toast toast-error">
    {{icon:circle-x}}
    <div class="toast-body">
      <p class="toast-title">Couldn't sync</p>
      <p class="toast-text">The server didn't answer. We'll try again in 30 seconds.</p>
    </div>
    <button class="btn btn-ghost btn-square btn-xs toast-close" aria-label="Dismiss" type="button">{{icon:x}}</button>
  </div>
</div>
```

## Markup

Put one empty toaster at the end of `<body>`. `src/js/toast.ts` adds toasts to it; the toaster is a polite live region, so screen readers read each new toast once.

```html
<section class="toaster" aria-live="polite" aria-label="Notifications"></section>
```

A toast it adds looks like this. It has no role of its own (the toaster announces it); the icon is decorative.

```html
<div class="toast toast-success">
  <svg class="icon" aria-hidden="true">…</svg>
  <div class="toast-body">
    <p class="toast-title">Changes saved</p>
    <p class="toast-text">Your billing details are up to date.</p>
  </div>
  <button class="btn btn-sm" type="button">Undo</button>
  <button class="btn btn-ghost btn-square btn-xs toast-close" aria-label="Dismiss" type="button">…</button>
</div>
```

| What `toast.ts` relies on | Meaning |
|---|---|
| `.toaster` | Where toasts go; the first one in the page, or one it creates at the end of `<body>` |
| `toast-success`, `toast-warning`, `toast-error`, `toast-info` | The tone: colours only the icon |
| `data-leaving` | Set when a toast times out or is dismissed; the toast fades out and is removed after its `transitionend` (or 300 ms) |
| `toast-close` | The dismiss button |

Toasts stay while the pointer is over them or focus is inside them. The toaster sits at `--z-toast`, under the backdrop of an open modal dialog: show feedback for a dialog inside it, or after it closes.

## Classes

| Class | What it does |
|---|---|
| `toaster` | The fixed corner region, bottom end, `--toast-width` wide; newest at the bottom |
| `toaster-top` | Top end instead, newest at the top |
| `toast` | One notice: icon, body, optional action and close button; slides in, fades out with `data-leaving` |
| `toast-body`, `toast-title`, `toast-text` | The text: a medium title and a muted line |
| `toast-close` | Tucks the dismiss button into the corner |
| `toast-success`, `toast-warning`, `toast-error`, `toast-info` | Colour the icon by tone |
