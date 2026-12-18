---
title: Layout
description: Containers, the section rhythm, the intro above a section's content, and the stack, cluster, grid and split primitives.
module: base/layout
---

Marketing and docs pages are a run of `.section`s, each holding a container. A `.section-head` (eyebrow, title, lead) opens the section, and its content starts well below it. Neighbouring sections on one background share one gap.

## Section with an intro

```html preview
<section class="section" style="--section-y: 2rem">
  <div class="contain">
    <div class="section-head">
      <p class="eyebrow">Deploys</p>
      <h2 class="title">Every push gets its own preview</h2>
      <p class="lead">A link on the pull request within a minute, torn down when it merges.</p>
    </div>
    <div class="auto-grid" style="--min: 12rem">
      <div class="ph" style="--ratio: 4 / 3">Card</div>
      <div class="ph" style="--ratio: 4 / 3">Card</div>
      <div class="ph" style="--ratio: 4 / 3">Card</div>
    </div>
  </div>
</section>
```

## Intro with a link beside it

`.section-head-row` puts something beside the intro (a "View all" link, a filter) and wraps it below on narrow screens; the content starts below the row.

```html preview
<section class="section" style="--section-y: 2rem">
  <div class="contain">
    <div class="section-head-row">
      <div class="section-head">
        <p class="eyebrow">Blog</p>
        <h2 class="title">Notes from the team</h2>
      </div>
      <a class="link-arrow" href="/blog">All posts</a>
    </div>
    <div class="ph" style="--ratio: 5 / 1">Posts</div>
  </div>
</section>
```

## Classes

| Class | What it does |
|---|---|
| `contain`, `contain-wide`, `contain-narrow`, `contain-prose` | Centred with the gutter at the sides, at most 80, 90, 64 or 45rem wide |
| `section`, `section-sm` | Vertical rhythm of a page section (`--section-y`); two in a row on one background share one gap |
| `section-band` | A section on the second base colour |
| `section-head`, `section-head-center` | Eyebrow, title and lead above a section's content; the next element starts 3 to 5rem below |
| `section-head-row` | The intro and something beside it in one wrapping row; the content starts below the row |
| `stack` | A column with `--stack-gap` (1rem) between items |
| `cluster` | A wrapping row with `--cluster-gap` between items |
| `auto-grid` | As many columns as fit, each at least `--min` (16rem) wide |
| `split` | Two equal columns from 64rem |
| `tiles` | Cells separated by 1px lines, `--cols` columns (`--cols-md`, `--cols-sm` below) |
| `sr-only` | Hidden on screen, read by screen readers |
