---
title: Status
description: A coloured dot with a soft halo for live, healthy, failing and idle states.
module: status
---

Use a status dot next to a text label, in tables, lists and headers. The pulse is for things that are happening right now; use it once per screen at most.

## Hues

```html preview
<ul class="stack text-ui" style="--stack-gap: 0.75rem">
  <li class="cluster" style="--cluster-gap: 0.625rem"><span class="status status-success"></span>API: operational</li>
  <li class="cluster" style="--cluster-gap: 0.625rem"><span class="status status-warning"></span>Queue: slower than usual</li>
  <li class="cluster" style="--cluster-gap: 0.625rem"><span class="status status-error"></span>Webhooks: failing</li>
  <li class="cluster" style="--cluster-gap: 0.625rem"><span class="status status-info"></span>Maintenance on Sunday</li>
  <li class="cluster" style="--cluster-gap: 0.625rem"><span class="status"></span>Paused</li>
</ul>
```

## Pulse

```html preview
<p class="cluster text-ui" style="--cluster-gap: 0.625rem"><span class="status status-success status-pulse"></span>Deploying to production</p>
```

## Unread

A plain mark for something new, after the name it belongs to. Say it in words too, for screen readers.

```html preview
<ul class="stack text-ui" style="--stack-gap: 0.75rem">
  <li class="cluster" style="--cluster-gap: 0.625rem">Checkout<span class="status status-unread"></span><span class="sr-only">, new messages</span></li>
  <li>Billing</li>
</ul>
```

## Classes

| Class | What it does |
|---|---|
| `status` | An 8px dot with a 20% halo, grey by default |
| `status-success`, `status-warning`, `status-error`, `status-info`, `status-accent` | The dot's hue (`--status`) |
| `status-unread` | An accent mark without a halo, for new messages |
| `status-pulse` | A ring that grows and fades; still under reduced motion |
