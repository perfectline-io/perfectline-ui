---
title: Empty state
description: What a list, table or page shows before it has content, and the action that fills it.
module: empty
---

Say what will be here and give the one action that adds it. Keep it to a title and one sentence.

## Simple

```html preview
<div class="empty">
  <span class="icon-tile icon-tile-lg">{{icon:folder-plus}}</span>
  <h3 class="empty-title">No projects yet</h3>
  <p class="empty-text">Projects hold your deployments, domains and environment variables.</p>
  <div class="empty-actions"><button class="btn btn-primary" type="button">{{icon:plus}}New project</button><button class="btn btn-ghost" type="button">Import</button></div>
</div>
```

## Dashed, as a button

```html preview
<button class="empty empty-dashed" type="button">
  {{icon:upload}}
  <span class="empty-title">Upload a dataset</span>
  <span class="empty-text">CSV or Parquet, up to 2 GB.</span>
</button>
```

## Classes

| Class | What it does |
|---|---|
| `empty` | A centred column with 48px padding |
| `empty-title`, `empty-text`, `empty-actions` | Title, one muted sentence, buttons |
| `empty-dashed` | A dashed outline; on `<a>` or `<button type="button">` the outline darkens on hover |
