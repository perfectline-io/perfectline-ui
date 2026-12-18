---
title: Accordion
description: Questions and sections that fold open, built on native details and summary.
module: accordion
---

Use accordions for FAQs and long settings pages where people look for one answer. Give the items the same `name` to keep only one open at a time.

## FAQ

```html preview
<div>
  <details class="accordion" name="faq" open>
    <summary>Can I change plans later?</summary>
    <div class="accordion-body">Yes. Upgrades apply at once and are charged for the days left in the month; downgrades start with the next bill.</div>
  </details>
  <details class="accordion" name="faq">
    <summary>Do you offer a free trial?</summary>
    <div class="accordion-body">Every plan starts with 14 days free, and no card is needed to begin.</div>
  </details>
  <details class="accordion" name="faq">
    <summary>Where is my data stored?</summary>
    <div class="accordion-body">In the region you pick when you create the workspace. You can move it later from the settings.</div>
  </details>
</div>
```

## Boxed

```html preview
<div>
  <details class="accordion accordion-boxed">
    <summary>Notifications</summary>
    <div class="accordion-body">Email me when a deploy fails or a teammate mentions me.</div>
  </details>
  <details class="accordion accordion-boxed">
    <summary>Security</summary>
    <div class="accordion-body">Two-step sign-in is on for every member of this workspace.</div>
  </details>
</div>
```

## Classes

| Class | What it does |
|---|---|
| `accordion` | On `<details>`: hairlines above and below, a chevron that turns when open, a height animation where supported |
| `accordion-body` | The content under the summary, in muted text |
| `accordion-boxed` | Each item as its own bordered box, with a small gap between |
