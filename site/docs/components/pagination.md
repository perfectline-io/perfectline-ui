---
title: Pagination
description: Move through pages of results, with page numbers or just previous and next.
module: pagination
---

Use numbered pages for tables and search results people scan; use previous and next alone for feeds and articles.

## Numbered

```html preview
<nav class="pagination" aria-label="Pagination">
  <a class="page-link" href="?page=1" aria-label="Previous page">{{icon:chevron-left}}</a>
  <a class="page-link" href="?page=1">1</a>
  <a class="page-link" href="?page=2" aria-current="page">2</a>
  <a class="page-link" href="?page=3">3</a>
  <span class="page-gap">…</span>
  <a class="page-link" href="?page=12">12</a>
  <a class="page-link" href="?page=3" aria-label="Next page">{{icon:chevron-right}}</a>
</nav>
```

## With a count

```html preview
<nav class="pagination" aria-label="Pagination">
  <p class="pagination-info">Showing 21–40 of 248</p>
  <a class="page-link" href="?page=1">{{icon:chevron-left}}Previous</a>
  <a class="page-link" href="?page=3">Next{{icon:chevron-right}}</a>
</nav>
```

## First page

```html preview
<nav class="pagination" aria-label="Pagination">
  <span class="page-link" aria-disabled="true">{{icon:chevron-left}}Previous</span>
  <a class="page-link" href="?page=1" aria-current="page">1</a>
  <a class="page-link" href="?page=2">2</a>
  <a class="page-link" href="?page=3">3</a>
  <a class="page-link" href="?page=2">Next{{icon:chevron-right}}</a>
</nav>
```

## Classes

| Class | What it does |
|---|---|
| `pagination` | The row; wraps when it runs out of room |
| `page-link` | A page number or previous/next link; `aria-current="page"` marks the current one. On a `<span aria-disabled="true">` (nowhere to go, like Previous on page 1) or a disabled `<button type="button">` it is dimmed; `aria-disabled` tells assistive tech and contrast checkers that the dim text is inactive |
| `page-gap` | The ellipsis between ranges |
| `pagination-info` | Muted text at the start ("Showing 21–40 of 248") that pushes the links to the end |
