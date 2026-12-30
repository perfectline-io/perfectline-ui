---
title: Recorder
description: A live recording with level, time and buttons.
module: recorder
---

For voice messages and dictation. While it records, the row takes the whole line under the text box, the send button's place included.

## Recording

Set `--level` on `recorder-level` from 0 to 1 as the sound changes, about ten times a second. The bars are for the eye only, so hide them from screen readers and name the group.

```html preview
<div class="recorder" role="group" aria-label="Recording">
  <span class="status status-error status-pulse"></span>
  <span class="recorder-level" style="--level: 0.7" aria-hidden="true"><span></span><span></span><span></span><span></span><span></span></span>
  <span class="recorder-time">0:42</span>
  <button class="btn btn-ghost btn-sm" type="button">Cancel</button>
  <button class="btn btn-sm" type="button">Stop</button>
</div>
```

## Before and after

One small button starts it. While the words are written down, say so in text beside a spinner.

```html preview
<div class="cluster">
  <button class="btn btn-square btn-sm" type="button" aria-label="Record a message">{{icon:mic}}</button>
  <span class="recorder" role="status"><span class="spinner" aria-hidden="true"></span><span class="recorder-time">Writing it down</span></span>
</div>
```

## Classes

| Class | What it does |
|---|---|
| `recorder` | The row; it fills its line, with the buttons at the end |
| `recorder-level` | Bars, one per `span` inside, as high as `--level` says (0 to 1) |
| `recorder-time` | The time, or a word about the state, in small muted figures of one width |
