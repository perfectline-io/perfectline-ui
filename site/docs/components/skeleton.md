---
title: Skeleton
description: Placeholders shaped like the content that is still loading.
module: skeleton
---

Use skeletons when the layout is known and loading takes more than about 300ms. Match the size of the real content so nothing jumps when it arrives. Mark the region with `aria-busy="true"` and a name (`<section aria-label="Loading members">`).

## A list row

```html preview
<section class="stack" aria-busy="true" aria-label="Loading members" style="max-width: 26rem">
  <div class="cluster" style="--cluster-gap: 0.75rem; flex-wrap: nowrap">
    <span class="skeleton skeleton-circle" style="width: 2.5rem"></span>
    <div style="flex: 1"><span class="skeleton skeleton-text" style="--w: 40%"></span><span class="skeleton skeleton-text" style="--w: 70%"></span></div>
  </div>
  <span class="skeleton" style="height: 8rem"></span>
</section>
```

## Classes

| Class | What it does |
|---|---|
| `skeleton` | A faint block with a slow sheen; still under reduced motion |
| `skeleton-text` | A 12px line, `--w` wide |
| `skeleton-circle` | Round and square, for avatars |
