---
title: Field
description: Labels, hints and errors around a control, fieldsets and the two-column form grid.
module: field
---

Wrap each control in a `.field` with a `.label` above it and an optional `.hint` or `.field-error` below. Link the error with `aria-describedby` so screen readers read it.

## A field

```html preview
<div class="stack" style="max-width: 22rem">
  <div class="field">
    <label class="label" for="f-name">Workspace name</label>
    <input class="input" id="f-name" value="Field notes">
    <p class="hint">Shown in invites and on the billing page.</p>
  </div>
  <div class="field">
    <label class="label" for="f-slug">URL <span class="muted">(optional)</span></label>
    <input class="input" id="f-slug" value="field notes" aria-invalid="true" aria-describedby="f-slug-err">
    <p class="field-error" id="f-slug-err">{{icon:circle-alert}}Use lowercase letters, numbers and dashes only.</p>
  </div>
</div>
```

## Form grid

Two columns from 40rem; `.field-full` spans both.

```html preview
<form class="form-grid" style="max-width: 36rem">
  <div class="field"><label class="label" for="g-first">First name</label><input class="input" id="g-first" autocomplete="given-name"></div>
  <div class="field"><label class="label" for="g-last">Last name</label><input class="input" id="g-last" autocomplete="family-name"></div>
  <div class="field field-full"><label class="label" for="g-email">Email</label><input class="input" id="g-email" type="email" autocomplete="email"></div>
  <div class="field field-full"><label class="label" for="g-msg">How can we help?</label><textarea class="textarea" id="g-msg"></textarea></div>
  <div class="field-full cluster"><button class="btn btn-primary" type="submit">Send message</button></div>
</form>
```

## Fieldset with rows

```html preview
<fieldset class="fieldset" style="max-width: 28rem">
  <legend class="legend">Notifications</legend>
  <label class="field-row"><input class="checkbox" type="checkbox" checked><span><span class="label">Deploys</span><span class="hint">When a deploy to production finishes or fails.</span></span></label>
  <label class="field-row"><input class="checkbox" type="checkbox"><span><span class="label">Weekly summary</span><span class="hint">Usage and costs, every Monday morning.</span></span></label>
  <label class="field-row"><input class="toggle" type="checkbox" role="switch" checked><span class="label">Email me about mentions</span></label>
</fieldset>
```

## Classes

| Class | What it does |
|---|---|
| `field` | A column: label, control, hint or error |
| `label` | The field's name; a `.muted` span inside stays regular weight |
| `hint`, `field-error` | Help text under the control; the error takes the error colour and an icon |
| `fieldset`, `legend` | A group of fields with a heading |
| `form-grid`, `field-full` | One column on phones, two from 40rem; `field-full` spans both |
| `field-row` | A checkbox, radio or toggle beside its label and hint |
