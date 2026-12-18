---
title: Breadcrumbs
description: Where this page sits, as a trail of links separated by thin slashes.
module: breadcrumbs
---

Use breadcrumbs on pages more than two levels deep. The last item is the current page and isn't a link.

## Default

```html preview
<nav class="breadcrumbs" aria-label="Breadcrumb">
  <ol>
    <li><a href="/">{{icon:house}}<span class="sr-only">Home</span></a></li>
    <li><a href="/projects">Projects</a></li>
    <li><a href="/marketing-site">Marketing site</a></li>
    <li aria-current="page">Settings</li>
  </ol>
</nav>
```

## Paths

```html preview
<nav class="breadcrumbs breadcrumbs-mono" aria-label="Path">
  <ol>
    <li><a href="/src">src</a></li>
    <li><a href="/components">components</a></li>
    <li aria-current="page">button.css</li>
  </ol>
</nav>
```

## Classes

| Class | What it does |
|---|---|
| `breadcrumbs` | On the `<nav>`; styles the `<ol>` inside as a wrapping row with drawn separators |
| `aria-current="page"` | On the last `<li>`: the current page, in full ink |
| `breadcrumbs-mono` | Geist Mono at UI size, for file and folder paths |
