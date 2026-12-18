---
title: Timeline
description: A ruler with a marker per entry, for changelogs, release histories and course paths.
module: timeline
---

An `<ol class="timeline">` with one `<li>` per entry: an optional `timeline-when` (a date, a version) and a `timeline-body`. Markers are hollow; `timeline-done` fills one and `aria-current` marks the current one in the accent colour. `timeline-dated` moves the dates into a column of their own from 48rem.

## Release history

```html preview
<ol class="timeline timeline-dated">
  <li aria-current="true">
    <p class="timeline-when"><time datetime="2026-12-16">Dec 16, 2026</time><span class="badge badge-outline badge-mono">v2.8.0</span></p>
    <div class="timeline-body"><p class="subheading">Pause a queue without stopping workers</p><p class="muted">Paused queues hold their jobs while running ones finish.</p></div>
  </li>
  <li>
    <p class="timeline-when"><time datetime="2026-12-04">Dec 4, 2026</time><span class="badge badge-outline badge-mono">v2.7.2</span></p>
    <div class="timeline-body"><p class="subheading">Fixes for schedules and the CLI</p><p class="muted">Schedules no longer skip a run after a daylight saving change.</p></div>
  </li>
</ol>
```

## A path, without dates

```html preview
<ol class="timeline">
  <li class="timeline-done"><div class="timeline-body"><p>Tables you won't regret</p></div></li>
  <li class="timeline-done"><div class="timeline-body"><p>Queries that read well</p></div></li>
  <li aria-current="step"><div class="timeline-body"><p><strong>Indexes that pay for themselves</strong></p></div></li>
  <li><div class="timeline-body"><p class="muted">Transactions and locks</p></div></li>
</ol>
```

## Classes

| Class | What it does |
|---|---|
| `timeline` | The list: a ruler with ticks down the start, a square marker per entry |
| `timeline-when` | Small mono line for the date or version; the marker sits on it |
| `timeline-body` | The entry, with room below it before the next |
| `timeline-dated` | From 48rem the dates move into a 9rem column before the ruler, aligned to its end |
| `timeline-done` | On an `<li>`: the marker filled with ink |
| `aria-current` | On an `<li>`: the marker filled with the accent, with a soft ring |
