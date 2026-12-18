---
title: Banner
description: A slim strip across the top of the page for one announcement, dismissible without a script.
module: banner
---

Put the banner above the header, with one line of news and at most one link. Make it a non-modal `<dialog open>` and put the close button in a `<form method="dialog">`: pressing it closes the banner with no script. It comes back on the next page load, so if it should stay closed, remember the choice in your own code (for example in `localStorage`) and leave out `open`.

## Dismissible

```html preview
<dialog class="banner" open aria-label="Announcement">
  <p class="banner-text">
    <span class="badge badge-accent">New</span>
    <span><strong>Version 3.0</strong> · Edge functions now run in 38 regions</span>
    <a class="link-arrow" href="/changelog/3-0">Release notes</a>
  </p>
  <form method="dialog">
    <button class="btn btn-ghost btn-sm btn-square" type="submit" aria-label="Dismiss the announcement">{{icon:x}}</button>
  </form>
</dialog>
```

## Dark, staying

```html preview
<section class="banner" data-theme="dark" aria-label="Announcement">
  <p class="banner-text"><span><strong>Scheduled maintenance</strong> on Dec 21 from 02:00 to 03:00 UTC. Builds queue and resume after.</span></p>
</section>
```

## Accent

```html preview
<section class="banner banner-accent" aria-label="Announcement">
  <p class="banner-text"><span>Our new pricing starts on <strong>January 1</strong>.</span><a class="link-arrow" href="/pricing">See what changes</a></p>
</section>
```

## Classes

| Class | What it does |
|---|---|
| `banner` | The strip: a hairline below, small muted centred text, a close button in a `<form>` at the end. On a `<dialog>`, hidden once closed |
| `banner-text` | The centred line; its parts wrap onto a second row when they must |
| `banner-accent` | A soft accent fill and line |
