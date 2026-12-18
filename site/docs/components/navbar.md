---
title: Navbar
description: The sticky site header, translucent with a blur, with a sheet for links on phones.
module: navbar
---

Use one navbar at the top of marketing and docs pages. Keep it to a brand, four or five links and one or two actions; everything else goes in the footer.

## Default

Below 48rem the links and any `.navbar-wide` action hide, and the menu button opens `.navbar-sheet`, a native popover that drops down under the header.

```html preview
<header class="navbar">
  <div class="navbar-inner">
    <a class="navbar-brand" href="/perfectline">{{icon:triangle}}PerfectLine</a>
    <nav class="navbar-links" aria-label="Main">
      <a href="/product" aria-current="page">Product</a>
      <a href="/docs">Docs</a>
      <a href="/pricing">Pricing</a>
      <a href="/changelog">Changelog</a>
    </nav>
    <div class="navbar-end">
      <a class="btn btn-ghost btn-sm navbar-wide" href="/sign-in">Sign in</a>
      <a class="btn btn-primary btn-sm" href="/start-free">Start free</a>
      <button class="btn btn-ghost btn-sm btn-square navbar-toggle" popovertarget="nav-sheet" aria-label="Open menu" type="button">{{icon:menu}}</button>
    </div>
  </div>
  <div class="navbar-sheet" id="nav-sheet" popover>
    <nav aria-label="Main">
      <a href="/product">Product</a>
      <a href="/docs">Docs</a>
      <a href="/pricing">Pricing</a>
      <a href="/changelog">Changelog</a>
      <a href="/sign-in">Sign in</a>
    </nav>
  </div>
</header>
```

## Transparent over a hero

`.navbar-transparent` starts clear and turns into the normal translucent bar over the first 4rem of scrolling. Browsers without scroll-driven animations keep it clear, so only use it where the text stays readable on the hero.

```html preview
<header class="navbar navbar-transparent">
  <div class="navbar-inner">
    <a class="navbar-brand" href="/perfectline">{{icon:triangle}}PerfectLine</a>
    <nav class="navbar-links" aria-label="Main">
      <a href="/product">Product</a>
      <a href="/docs">Docs</a>
      <a href="/pricing">Pricing</a>
    </nav>
    <div class="navbar-end">
      <a class="btn btn-sm" href="/sign-in">Sign in</a>
    </div>
  </div>
</header>
```

## Classes

| Class | What it does |
|---|---|
| `navbar` | Sticky header with a translucent fill, a backdrop blur and a hairline below |
| `navbar-inner` | The row inside: container width, `--header-height` tall |
| `navbar-brand` | Logo mark and name |
| `navbar-links` | The links, shown from 48rem; `aria-current="page"` marks the current one |
| `navbar-end` | Actions pushed to the end |
| `navbar-toggle` | The menu button; hidden from 48rem |
| `navbar-wide` | An action shown only from 48rem; repeat it in the sheet |
| `navbar-sheet` | A `popover` panel with the links for phones, full width under the header |
| `navbar-transparent` | Clear at the top of the page, solid once scrolled |
