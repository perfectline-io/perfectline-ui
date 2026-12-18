---
title: Pagination
description: Move through pages of results, with page numbers or just previous and next.
module: pagination
---

Use numbered pages for tables and search results people scan; use previous and next alone for feeds and articles.

## Numbered

```html preview
<nav class="pagination" aria-label="Pagination">
  <a class="page-link" href="#" aria-label="Previous page">{{icon:chevron-left}}</a>
  <a class="page-link" href="#">1</a>
  <a class="page-link" href="#" aria-current="page">2</a>
  <a class="page-link" href="#">3</a>
  <span class="page-gap">…</span>
  <a class="page-link" href="#">12</a>
  <a class="page-link" href="#" aria-label="Next page">{{icon:chevron-right}}</a>
</nav>
```

## With a count

```html preview
<nav class="pagination" aria-label="Pagination">
  <p class="pagination-info">Showing 21–40 of 248</p>
  <a class="page-link" href="#">{{icon:chevron-left}}Previous</a>
  <a class="page-link" href="#">Next{{icon:chevron-right}}</a>
</nav>
```

## First page

```html preview
<nav class="pagination" aria-label="Pagination">
  <a class="page-link" aria-disabled="true">{{icon:chevron-left}}Previous</a>
  <a class="page-link" href="#" aria-current="page">1</a>
  <a class="page-link" href="#">2</a>
  <a class="page-link" href="#">3</a>
  <a class="page-link" href="#">Next{{icon:chevron-right}}</a>
</nav>
```

## Classes

| Class | What it does |
|---|---|
| `pagination` | The row; wraps when it runs out of room |
| `page-link` | A page number or previous/next link; `aria-current="page"` marks the current one, `aria-disabled="true"` dims one |
| `page-gap` | The ellipsis between ranges |
| `pagination-info` | Muted text at the start ("Showing 21–40 of 248") that pushes the links to the end |
