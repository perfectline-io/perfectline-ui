---
title: Doc layout
description: A documentation page: navigation, article and an "On this page" column, with a table of contents.
module: doc
---

`doc` lays out a documentation page under your header: `doc-nav`, `doc-main` and `doc-aside`. The nav is a sticky column from 48rem; on phones it is one popover sheet under the header, opened by a button with `popovertarget`. The aside, usually a `toc`, shows from 80rem. Set `--header-height` to your header's height (the default fits `navbar`). The full page, with a header and an article, is the `docs-shell` block.

## Table of contents

`toc` lists the page's sections: a hairline down the start, nested sections indented, the section in view marked with `aria-current="location"` in the accent colour.

```html preview
<nav class="toc" aria-labelledby="toc-title" style="max-width: 14rem">
  <p class="eyebrow-mono" id="toc-title">On this page</p>
  <ul>
    <li><a href="#how" aria-current="location">How a retry is scheduled</a></li>
    <li><a href="#strategies">Backoff strategies</a>
      <ul><li><a href="#stop">Stop retrying from the worker</a></li></ul>
    </li>
    <li><a href="#dead-letter">The dead-letter queue</a></li>
  </ul>
</nav>
```

## Markup

```html
<div class="doc">
  <nav class="sidebar doc-nav" id="docs-nav" popover aria-label="Documentation">…</nav>
  <main class="doc-main"><article class="prose">…</article></main>
  <aside class="doc-aside toc" aria-labelledby="toc-title">…</aside>
</div>
```

## Classes

| Class | What it does |
|---|---|
| `doc` | The grid: nav and article from 48rem, plus the aside from 80rem, centred in `--container` |
| `doc-nav` | Sticky nav column; on phones a full-width popover sheet under the header |
| `doc-main` | The article column, prose kept to `--container-prose` |
| `doc-aside` | Sticky column after the article from 80rem, hidden below |
| `toc` | Table of contents: hairline, nested sections, `aria-current` in the accent |
