---
title: Tabs
description: Switch between views of the same thing, as an underline row or a segmented control.
module: tabs
---

Use tabs for sibling views of one object (a project's overview, activity and settings); use the segmented look for a small switch such as a time range. For moving between pages, use links with `aria-current="page"`.

## Underline

```html preview
<div class="tabs" role="tablist" aria-label="Project">
  <button class="tab" role="tab" id="tab-overview" aria-controls="panel-overview" aria-selected="true" type="button">Overview</button>
  <button class="tab" role="tab" id="tab-activity" aria-controls="panel-activity" aria-selected="false" tabindex="-1" type="button">Activity</button>
  <button class="tab" role="tab" id="tab-deploys" aria-controls="panel-deploys" aria-selected="false" tabindex="-1" type="button">{{icon:rocket}}Deployments</button>
  <button class="tab" role="tab" id="tab-settings" aria-controls="panel-settings" aria-selected="false" tabindex="-1" type="button">Settings</button>
</div>
<div class="tab-panel" role="tabpanel" id="panel-overview" aria-labelledby="tab-overview">
  <p class="muted">Three services, last deployed 14 minutes ago.</p>
</div>
<div class="tab-panel" role="tabpanel" id="panel-activity" aria-labelledby="tab-activity" hidden></div>
<div class="tab-panel" role="tabpanel" id="panel-deploys" aria-labelledby="tab-deploys" hidden></div>
<div class="tab-panel" role="tabpanel" id="panel-settings" aria-labelledby="tab-settings" hidden></div>
```

## Segmented

```html preview
<div class="tabs tabs-segmented" role="tablist" aria-label="Range">
  <button class="tab" role="tab" aria-selected="false" tabindex="-1" type="button">24h</button>
  <button class="tab" role="tab" aria-selected="true" type="button">7 days</button>
  <button class="tab" role="tab" aria-selected="false" tabindex="-1" type="button">30 days</button>
  <button class="tab" role="tab" aria-selected="false" tabindex="-1" type="button">Year</button>
</div>
```

## As page links

```html preview
<nav class="tabs" aria-label="Account">
  <a class="tab" href="/profile" aria-current="page">Profile</a>
  <a class="tab" href="/billing">Billing</a>
  <a class="tab" href="/notifications">Notifications</a>
</nav>
```

## Without a script

Radio inputs switch the panels in CSS alone. Each panel follows its tab; the panels wrap onto their own row.

```html preview
<div class="tabs tabs-css">
  <label class="tab"><input type="radio" name="plan-tabs" checked>Monthly</label>
  <div class="tab-panel"><p class="muted">Billed every month, cancel any time.</p></div>
  <label class="tab"><input type="radio" name="plan-tabs">Yearly</label>
  <div class="tab-panel"><p class="muted">Two months free when you pay for the year.</p></div>
</div>
```

## Markup

`src/js/tabs.ts` relies on exactly this: a `[role="tablist"]` holding `[role="tab"]` elements; each tab has `aria-controls` naming its `[role="tabpanel"]`, which has `aria-labelledby` pointing back. The selected tab has `aria-selected="true"` and no `tabindex`; the others have `aria-selected="false"` and `tabindex="-1"`, and their panels are `hidden`. The script moves focus with the arrow keys, Home and End, and selects on click and on Enter or Space. A tablist with `aria-orientation="vertical"` uses up and down instead of left and right. Without the script, clicking does nothing, so render the selected panel on the server or use the radio version.

## Classes

| Class | What it does |
|---|---|
| `tabs` | The row of tabs with a hairline below; scrolls sideways when it doesn't fit |
| `tab` | One tab; selected with `aria-selected="true"`, `aria-current="page"` or `.tab-active` |
| `tab-panel` | The content under the tabs |
| `tabs-segmented` | A compact switch: tabs in a tinted track, the selected one raised |
| `tabs-css` | Radio inputs inside `label.tab` switch the following `.tab-panel` without a script |
| `--tab-mark` | The selected underline's colour (accent by default) |
