---
title: Page
description: The content area of an app page and its title row: 14px body, one rhythm, actions that wrap.
module: base/layout
---

`.page` is an app page's content: the part inside a shell's `<main>`, or a page of its own. It sets the 14px body size of app pages, a 1.5rem gap between its parts and its own padding. Make the shell's `<main>` a `.page` too: a page block placed inside it then adds no padding of its own, and two pages in a row share one gap. Add `.contain`, `.contain-narrow` or `.contain-prose` for a maximum width.

## Title row

```html preview
<div class="page" style="--page-y: 1.5rem">
  <div class="page-head">
    <div class="page-head-text">
      <nav class="breadcrumbs" aria-label="Breadcrumb"><ol><li><a href="/northwind">Projects</a></li><li><a href="/northwind/web">northwind-web</a></li><li aria-current="page">Deployments</li></ol></nav>
      <h1 class="page-title">Round totals before tax in checkout</h1>
      <ul class="page-head-meta">
        <li><span class="badge badge-outline badge-dot badge-success">Ready</span></li>
        <li>{{icon:git-branch icon-sm}}<span class="mono">main</span></li>
        <li>{{icon:git-commit-horizontal icon-sm}}<span class="mono">7f3a9c2</span></li>
        <li>{{icon:clock icon-sm}}52s, 14 minutes ago</li>
      </ul>
    </div>
    <div class="page-head-actions">
      <button class="btn" type="button">{{icon:rotate-ccw}}Redeploy</button>
      <a class="btn btn-primary" href="https://northwind.dev">{{icon:external-link}}Visit</a>
    </div>
  </div>
  <div class="ph" style="--ratio: 4 / 1">Page content</div>
</div>
```

## Title and description

```html preview
<div class="page" style="--page-y: 1.5rem">
  <div class="page-head">
    <div class="page-head-text">
      <h1 class="page-title">Members</h1>
      <p class="muted">Everyone in Northwind can see every project. Roles decide who can deploy to production and who sees billing.</p>
    </div>
    <div class="page-head-actions">
      <button class="btn btn-primary" type="button">{{icon:user-plus}}Invite</button>
    </div>
  </div>
</div>
```

## Classes

| Class | What it does |
|---|---|
| `page` | App page content: 14px text, a `--page-gap` (1.5rem) gap between parts, `--page-y` (2.5rem) above and below and the gutter at the sides. A page inside a page adds no padding; a page after a page has none on top |
| `page-head` | The title row: text on the start side, actions on the end, wrapping below the text when there is no room |
| `page-head-text` | Breadcrumbs, title, description and meta, up to 48rem wide (`--page-head-max`) |
| `page-head-actions` | The buttons, in a wrapping row |
| `page-head-meta` | A row of muted facts under the title (status, branch, time), each item with its icon |
| `page-title` | The 24px title of an app page; `.title` and `.display` are for marketing pages |
| `text-sm`, `text-ui`, `text-xs` | 14, 13 and 12px text with their own line heights |
