---
title: Alert
description: A message inside the page, tinted by what it is about: information, success, a warning or an error.
module: alert
---

Use an alert for something the reader should know before going on, next to what it is about. For a passing confirmation use a toast instead.

## Hues

```html preview
<div class="stack">
  <div class="alert" role="status">{{icon:info}}<div class="alert-content"><p>Your trial ends in 6 days. Add a payment method to keep your projects running.</p></div></div>
  <div class="alert alert-info" role="status">{{icon:info}}<div class="alert-content"><p class="alert-title">Maintenance on Sunday</p><p>Builds will queue for up to 20 minutes between 02:00 and 03:00 UTC.</p></div></div>
  <div class="alert alert-success" role="status">{{icon:circle-check}}<div class="alert-content"><p class="alert-title">Domain verified</p><p>Traffic to docs.example.com now goes to this project.</p></div></div>
  <div class="alert alert-warning" role="alert">{{icon:triangle-alert}}<div class="alert-content"><p class="alert-title">Two environment variables are unset</p><p>The next deploy will fail until both have a value.</p></div></div>
  <div class="alert alert-error" role="alert">{{icon:circle-alert}}<div class="alert-content"><p class="alert-title">Build failed</p><p>The step "install" exited with code 1.</p></div><div class="alert-actions"><button class="btn btn-sm" type="button">View log</button></div></div>
</div>
```

## Bar

```html preview
<div class="alert alert-warning alert-bar" role="status">{{icon:triangle-alert}}<div class="alert-content"><p>This page describes version 1. Version 2 changed how tokens are named.</p></div></div>
```

## Classes

| Class | What it does |
|---|---|
| `alert` | A neutral message box: icon, `.alert-content`, optional `.alert-actions` |
| `alert-info`, `alert-success`, `alert-warning`, `alert-error` | Tint, hairline, icon and title in that hue |
| `alert-bar` | A 3px rule on the starting edge instead of the box |
| `alert-title` | A semibold first line in the hue |
| `alert-content`, `alert-actions` | The text column, and buttons pushed to the end |
