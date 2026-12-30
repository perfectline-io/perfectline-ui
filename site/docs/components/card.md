---
title: Card
description: A hairline panel with optional header, media, body and footer; the whole card can be one link.
module: card
---

Use cards for things the reader compares or picks from: projects, plans, posts. For lists of settings or records, hairline rows read better than a stack of cards.

## Parts

```html preview
<div class="auto-grid" style="--min: 18rem; --grid-gap: 1.5rem">
  <div class="card">
    <div class="card-header"><h3 class="card-title">Usage this month</h3><span class="badge">Pro plan</span></div>
    <div class="card-body">
      <p>You have used 7,420 of 10,000 build minutes. Minutes reset on the first of the month.</p>
    </div>
    <div class="card-footer"><button class="btn btn-ghost btn-sm" type="button">View invoices</button><button class="btn btn-sm" type="button">Upgrade</button></div>
  </div>
  <div class="card">
    <div class="card-body">
      <h3 class="card-title">Invite your team</h3>
      <p>Projects are shared with everyone you invite. You can change their roles later.</p>
    </div>
  </div>
</div>
```

## Linked cards

A `.card-link` stretches over the whole card; the border darkens on hover and the focus ring goes around the card.

```html preview
<div class="auto-grid" style="--min: 15rem; --grid-gap: 1.5rem">
  <article class="card">
    <div class="card-media" style="background-color: var(--color-base-200)"></div>
    <div class="card-body">
      <p class="eyebrow">Guide</p>
      <h3 class="card-title"><a class="card-link" href="/ship-your-first-preview-build">Ship your first preview build</a></h3>
      <p>From a pushed branch to a link you can send, in four steps.</p>
    </div>
  </article>
  <article class="card">
    <div class="card-media" style="background-color: var(--color-base-200)"></div>
    <div class="card-body">
      <p class="eyebrow">Changelog</p>
      <h3 class="card-title"><a class="card-link" href="/faster-cold-starts">Faster cold starts</a></h3>
      <p>Functions now start in half the time on every plan.</p>
    </div>
  </article>
</div>
```

## Compact and flat

```html preview
<div class="cluster" style="align-items: stretch">
  <div class="card card-compact"><div class="card-body"><h3 class="card-title">Compact</h3><p>16px padding for dense screens.</p></div></div>
  <div class="card card-flat"><div class="card-body"><h3 class="card-title">Flat</h3><p>No fill, no shadow.</p></div></div>
</div>
```

## Long cards

When the text can be longer than the screen, `card-footer-sticky` keeps the buttons in view. If the scroller around the card has padding, set `--card-sticky` to minus that padding, so the buttons reach its edge.

```html preview
<div class="card card-compact">
  <div class="card-header"><h3 class="card-title">Publish version 2.4?</h3></div>
  <div class="card-body"><p>All 312 tests pass. The export now wraps long addresses, and invoices from before March keep their old layout.</p></div>
  <div class="card-footer card-footer-sticky"><button class="btn btn-sm" type="button">Not yet</button><button class="btn btn-primary btn-sm" type="button">Publish</button></div>
</div>
```

## Classes

| Class | What it does |
|---|---|
| `card` | Surface panel, hairline border, panel corners, card shadow (a highlight in dark) |
| `card-header`, `card-body`, `card-footer` | Parts; header and footer are separated by soft hairlines |
| `card-footer-sticky` | With `card-footer`: the buttons stay in view while a long card scrolls by |
| `card-title` | 16px semibold title |
| `card-media` | A picture or placeholder at the top, `--ratio` (16 / 9 by default) |
| `card-link` | A link whose hit area covers the card |
| `card-compact`, `card-flat` | Less padding; no fill and no shadow |
| `card-dense` | The least padding, for a card among many, as on a [board](/components/board/) |
| `card-meta` | A wrapping row of badges and small facts |
