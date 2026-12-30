---
title: Board
description: Columns side by side that each scroll by themselves, for tickets or deals.
module: board
---

A board fills the height of its parent and never makes the page scroll: long columns scroll inside, under a heading that stays. Give the parent a height, or make it a grid row of `minmax(0, 1fr)` in an app shell. Columns share the width down to `--board-column`; with less room the board scrolls sideways. Below 48rem one column fills most of the screen and a swipe stops at the next.

## Tickets

Cards are `card card-dense`. A `card-link` inside makes the whole card one target, and `clamp` keeps a long title to three lines.

```html preview
<div style="height: 24rem">
  <div class="board">
    <section class="board-column" aria-labelledby="board-next">
      <h3 class="board-head" id="board-next">{{icon:circle}}Next <span class="board-count">2</span></h3>
      <ul class="board-list">
        <li class="card card-dense"><div class="card-body"><span class="subtle text-xs">NW-31</span><h4 class="text-ui"><a class="card-link" href="#nw-31"><span class="clamp">Show the renewal date in the list of domains</span></a></h4><div class="card-meta"><span class="badge badge-outline">Feature</span></div></div></li>
        <li class="card card-dense"><div class="card-body"><span class="subtle text-xs">NW-34</span><h4 class="text-ui"><a class="card-link" href="#nw-34"><span class="clamp">Retry a webhook that timed out</span></a></h4><div class="card-meta"><span class="badge badge-outline">Bug</span></div></div></li>
      </ul>
    </section>
    <section class="board-column" aria-labelledby="board-working">
      <h3 class="board-head" id="board-working">{{icon:circle-dot icon-success}}Working <span class="board-count">1</span></h3>
      <ul class="board-list">
        <li class="card card-dense"><div class="card-body"><span class="subtle text-xs">NW-28</span><h4 class="text-ui"><a class="card-link" href="#nw-28"><span class="clamp">Move the build logs to their own page, with a link from every deployment and a search that covers the last thirty days</span></a></h4><div class="card-meta"><span class="badge badge-outline">Feature</span><span class="badge badge-warning">Needs a review</span></div></div></li>
      </ul>
    </section>
    <section class="board-column" aria-labelledby="board-done">
      <h3 class="board-head" id="board-done">{{icon:circle-check}}Done <span class="board-count">0</span></h3>
      <div class="board-list"><p class="board-empty">Nothing here yet</p></div>
    </section>
  </div>
</div>
```

## Classes

| Class | What it does |
|---|---|
| `board` | The columns; fills its parent's height and scrolls sideways when they don't fit |
| `board-column` | One column on a faint fill: a heading that stays, and a list |
| `board-head` | The heading: an icon, the name, the count |
| `board-count` | The number of cards |
| `board-list` | The cards; scrolls up and down by itself |
| `board-empty` | A quiet line for a column without cards |
| `icon-success`, `icon-warning`, `icon-error`, `icon-info` | On an icon: its hue, always beside the name of the state |
| `clamp` | On any text: no more lines than `--clamp` says (3), then an ellipsis |

| Variable | Default | What it sets |
|---|---|---|
| `--board-column` | `17.5rem` | The narrowest a column gets from 48rem up |
| `--board-pad` | `1rem` | Space around the columns |
