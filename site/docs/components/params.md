---
title: Params
description: Parameter lists for API and configuration references.
module: params
---

One `<li>` per parameter: a `param-key` line with the name in `<code>`, the type in a `<span>` and `<strong>required</strong>` when it is, then the description in `param-about`. `params-split` gives the key a column of its own from 40rem, for a reference page; the default stacks them, for a narrow column beside code samples.

## Stacked

```html preview
<ul class="params" aria-label="Body parameters">
  <li>
    <p class="param-key"><code>queue</code><span>string</span><strong>required</strong></p>
    <p class="param-about">Name of the queue to add the job to. The queue must already exist.</p>
  </li>
  <li>
    <p class="param-key"><code>delay</code><span>integer</span></p>
    <p class="param-about">Seconds to wait before the job can run, up to 30 days.</p>
  </li>
</ul>
```

## Split, with a default and nested fields

```html preview
<ul class="params params-split" aria-label="Queue settings">
  <li>
    <p class="param-key"><code>concurrency</code><span>integer</span></p>
    <div class="param-about">
      <p>How many jobs from this queue run at once, across all workers. From 1 to 500.</p>
      <p class="param-default">Default <code>5</code></p>
    </div>
  </li>
  <li>
    <p class="param-key"><code>rate_limit</code><span>object</span></p>
    <div class="param-about">
      <p>Caps how often jobs start, whatever the concurrency.</p>
      <details class="params-nested">
        <summary>Fields</summary>
        <ul class="params">
          <li><p class="param-key"><code>max</code><span>integer</span><strong>required</strong></p><p class="param-about">Jobs that may start in one window.</p></li>
          <li><p class="param-key"><code>per</code><span>duration</span></p><p class="param-about">The window, from <code class="code">"1s"</code> to <code class="code">"1h"</code>.</p></li>
        </ul>
      </details>
    </div>
  </li>
</ul>
```

## Classes

| Class | What it does |
|---|---|
| `params` | One row per parameter, hairlines between, small text |
| `params-split` | From 40rem the key gets an 11rem column of its own, its parts stacked |
| `param-key` | Mono key line: `<code>` name in ink, `<span>` type quiet, `<strong>` required in the warning colour |
| `param-about` | The description, muted |
| `param-default` | A small "Default" line with the value in ink |
| `params-nested` | A `<details>` box folding the fields of an object parameter |
