---
title: Avatar
description: A person or team as a picture or initials, alone or in an overlapping group.
module: avatar
---

Use initials when there is no picture. A hairline ring inside the edge keeps pictures from bleeding into the page in both themes.

## Sizes

```html preview
<div class="cluster">
  <span class="avatar avatar-xs">MO</span>
  <span class="avatar avatar-sm">MO</span>
  <span class="avatar">MO</span>
  <span class="avatar avatar-lg">MO</span>
  <span class="avatar avatar-xl">MO</span>
  <span class="avatar avatar-lg avatar-square">TS</span>
</div>
```

## Pictures, tints and presence

Pictures are any `<img>` or `<svg>` inside; an icon (`class="icon"`) is drawn at half the size, for a bot, a team or a deleted account. Set `--avatar-bg` for tinted initials.

```html preview
<div class="cluster">
  <span class="avatar avatar-lg"><svg viewBox="0 0 40 40" aria-hidden="true"><rect width="40" height="40" fill="var(--color-accent-soft)"/><circle cx="20" cy="16" r="7" fill="var(--color-accent-line)"/><path d="M6 40c2-9 8-13 14-13s12 4 14 13z" fill="var(--color-accent-line)"/></svg></span>
  <span class="avatar avatar-lg" style="--avatar-bg: var(--color-accent-soft); color: var(--color-accent-text)">RK</span>
  <span class="avatar avatar-lg">JL<span class="status status-success"></span></span>
  <span class="avatar avatar-lg">{{icon:bot}}</span>
  <span class="avatar">{{icon:users}}</span>
</div>
```

## Group

```html preview
<div class="avatar-group">
  <span class="avatar">AB</span>
  <span class="avatar">CD</span>
  <span class="avatar">EF</span>
  <span class="avatar">+4</span>
</div>
```

## Classes

| Class | What it does |
|---|---|
| `avatar` | 32px circle with an inner hairline; holds initials, an `<img>`, an `<svg>` or an icon at half its size |
| `avatar-xs`, `avatar-sm`, `avatar-lg`, `avatar-xl` | 20, 24, 40 and 56px |
| `avatar-square` | Box corners instead of a circle |
| `avatar-group` | Overlapping avatars, each cut out by a ring in `--avatar-ring` (the page colour by default) |
