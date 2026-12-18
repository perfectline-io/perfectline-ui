---
title: Description list
description: Label and value pairs with hairlines between rows, for details pages and settings summaries.
module: description-list
---

Group each pair in a `<div>`. On narrow screens the label sits above the value; from 40rem it gets its own column.

## Details

```html preview
<dl class="dl dl-ruled">
  <div><dt>Project</dt><dd>marketing-site</dd></div>
  <div><dt>Branch</dt><dd><span class="mono">main</span></dd></div>
  <div><dt>Status</dt><dd><span class="badge badge-outline badge-dot badge-success">Ready</span></dd></div>
  <div><dt>Created</dt><dd>December 18, 2026 at 14:02</dd></div>
  <div><dt>Notes</dt><dd>Preview builds are kept for 30 days. Production builds are kept until you delete them.</dd></div>
</dl>
```

## Classes

| Class | What it does |
|---|---|
| `dl` | Rows with soft hairlines; muted terms; a term column from 40rem (`--dl-term`, at most 40%) |
| `dl-ruled` | Rules above the first row and below the last |
