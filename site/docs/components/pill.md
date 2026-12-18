---
title: Pill
description: A one-line announcement link, usually above a hero title.
module: pill
---

A pill points to one piece of news: a release, a new feature, a post. Keep the line short, end it with an arrow, and lead it with a badge or a mono label when the kind of news matters.

## With a badge

```html preview
<a class="pill" href="/changelog/preview-comments">
  <span class="badge badge-accent">New</span>
  <span>Preview comments on pull requests</span>
  {{icon:arrow-right}}
</a>
```

## With a label

```html preview
<a class="pill" href="/changelog/funnels-by-plan">
  <span class="pill-label">Changelog</span>
  <span>Funnels can now split by plan</span>
  {{icon:arrow-right}}
</a>
```

## Classes

| Class | What it does |
|---|---|
| `pill` | A hairline capsule with small muted text; on a link, hover strengthens the line and the text. A leading badge sits close to the edge |
| `pill-label` | A mono uppercase label set off by a hairline, before the line |
