---
title: Checklist
description: Lists whose items start with an icon centred on the first line of text.
module: checklist
---

Put the icon first in each `<li>` and the text after it. The icon stays on the first line however far the text wraps, at any size. Text is muted and `<strong>` in it is full ink, so a bold lead-in reads as the item's name.

## Plan features

```html preview
<ul class="checklist">
  <li>{{icon:check}}Unlimited projects</li>
  <li>{{icon:check}}Previews for every branch, kept for 30 days after the branch is merged or closed</li>
  <li>{{icon:check}}Single sign-on with any SAML or OIDC provider</li>
</ul>
```

## Large, in two columns, with rules

```html preview
<ul class="checklist checklist-lg checklist-cols checklist-ruled">
  <li>{{icon:check}}<span><strong>Unlimited previews.</strong> Every branch, every push.</span></li>
  <li>{{icon:check}}<span><strong>Custom domains.</strong> Certificates issued and renewed for you.</span></li>
  <li>{{icon:check}}<span><strong>Audit log.</strong> Who changed what, kept for a year.</span></li>
  <li>{{icon:check}}<span><strong>Role-based access.</strong> Owners, members and read-only guests.</span></li>
</ul>
```

## Coloured icons

```html preview
<ul class="checklist checklist-success">
  <li>{{icon:circle-check}}Build passed in 41 seconds</li>
  <li>{{icon:circle-check}}All 312 tests passed</li>
</ul>
```

## Any row: `icon-top`

Outside a checklist, add `icon-top` to an icon in your own row aligned to the start, and it sits on the first line of the text beside it.

```html
<p class="billing-note">{{icon:info icon-top}}<span>Invoices are sent on the first of each month.</span></p>
<style>
  .billing-note { display: flex; align-items: flex-start; gap: 0.5rem; }
</style>
```

## Classes

| Class | What it does |
|---|---|
| `checklist` | A list of icon-led items: small muted text, 1rem ink icons on the first line |
| `checklist-lg` | Body-size text and 1.25rem icons, with more space between items |
| `checklist-cols` | Two columns from 40rem |
| `checklist-ruled` | A hairline above each item |
| `checklist-accent`, `checklist-success` | Icons in the accent or success colour |
| `icon-top` | On any icon in a start-aligned row: centred on the first line of the text beside it |
