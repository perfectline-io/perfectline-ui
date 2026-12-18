---
title: Progress
description: The native progress bar, with a value or indeterminate.
module: progress
---

Show a value when you know it. Without one the bar is indeterminate; say in text what is happening next to it.

## Value

```html preview
<div class="stack" style="--stack-gap: 0.5rem; max-width: 26rem">
  <div class="cluster text-ui" style="justify-content: space-between"><label for="pv-upload">Uploading assets</label><span class="muted tabular">64%</span></div>
  <progress id="pv-upload" class="progress" value="64" max="100">64%</progress>
</div>
```

## Hues and indeterminate

```html preview
<div class="stack" style="max-width: 26rem">
  <progress class="progress progress-accent" value="30" max="100" aria-label="Storage used">30%</progress>
  <progress class="progress progress-success" value="100" max="100" aria-label="Checks passed">100%</progress>
  <progress class="progress progress-warning" value="82" max="100" aria-label="Quota used">82%</progress>
  <progress class="progress" aria-label="Preparing the build"></progress>
</div>
```

## Classes

| Class | What it does |
|---|---|
| `progress` | A 6px bar (`--progress-height`) in ink on a faint track |
| `progress-accent`, `progress-success`, `progress-warning`, `progress-error` | The fill's hue |
