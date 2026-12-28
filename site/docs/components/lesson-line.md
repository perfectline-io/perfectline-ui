---
title: Lesson line
description: One bar per lesson: its length, format and progress.
module: lesson-line
---

One bar per lesson. Its width is the minutes (`--mins`), its height the format: low to read, half to watch, full to build. Give the line `role="img"` and an `aria-label` that says the same in words.

## Before and after starting

`lesson-line-plan` is for a course nobody has started: ink is what you study, the accent is what you build. Without it, colour is progress: `data-state="done"`, one `data-state="now"`, and the rest to do.

```html preview
<div class="stack" style="--stack-gap: 2rem">
  <div class="stack" style="--stack-gap: 0.75rem">
    <span class="lesson-line lesson-line-plan" role="img" aria-label="9 lessons, 1h 55m: 16m reading, 44m video, 55m building"><span data-kind="watch" style="--mins: 8"></span><span data-kind="read" style="--mins: 5"></span><span data-kind="watch" style="--mins: 9"></span><span data-kind="build" style="--mins: 25"></span><span data-kind="read" data-module style="--mins: 6"></span><span data-kind="watch" style="--mins: 10"></span><span data-kind="watch" style="--mins: 17"></span><span data-kind="read" style="--mins: 5"></span><span data-kind="build" style="--mins: 30"></span></span>
    <ul class="lesson-line-key"><li data-kind="read">Read</li><li data-kind="watch">Watch</li><li data-kind="build">Build</li></ul>
  </div>
  <div class="stack" style="--stack-gap: 0.75rem">
    <span class="lesson-line" role="img" aria-label="5 of 9 lessons done"><span data-kind="watch" data-state="done" style="--mins: 8"></span><span data-kind="read" data-state="done" style="--mins: 5"></span><span data-kind="watch" data-state="done" style="--mins: 9"></span><span data-kind="build" data-state="done" style="--mins: 25"></span><span data-kind="read" data-module data-state="done" style="--mins: 6"></span><span data-kind="watch" data-state="now" style="--mins: 10"></span><span data-kind="watch" style="--mins: 17"></span><span data-kind="read" style="--mins: 5"></span><span data-kind="build" style="--mins: 30"></span></span>
    <ul class="lesson-line-key"><li data-kind="read">Read</li><li data-kind="watch">Watch</li><li data-kind="build">Build</li><li data-state="now">You are here</li><li data-state="todo">To do</li></ul>
  </div>
</div>
```

## One scale for a list

Set `--share` to each course's length divided by the longest one's, and the lines compare down the page.

```html preview
<div class="stack">
  <span class="lesson-line lesson-line-plan" role="img" aria-label="4 lessons, 60m"><span data-kind="watch" style="--mins: 9"></span><span data-kind="read" style="--mins: 6"></span><span data-kind="watch" style="--mins: 10"></span><span data-kind="build" style="--mins: 35"></span></span>
  <span class="lesson-line lesson-line-plan" role="img" aria-label="3 lessons, 30m" style="--share: 0.5"><span data-kind="read" style="--mins: 5"></span><span data-kind="watch" style="--mins: 10"></span><span data-kind="build" style="--mins: 15"></span></span>
</div>
```

## Classes

| Class | What it does |
|---|---|
| `lesson-line` | The line. Bars take `--mins`, `data-kind` and `data-state`; `data-module` on a module's first lesson opens a gap |
| `lesson-line-plan` | Colours by format, not progress: builds take the accent |
| `lesson-line-lg` | Large, for a figure. `--line-height` sets any other height |
| `lesson-line-key` | A list that says what the bars mean, with `data-kind` or `data-state` on each item. Without states it explains a plan |
| `lesson-line-key-mixed` | The build swatch in three accents, for a list that mixes them |
