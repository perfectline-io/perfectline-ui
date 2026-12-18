---
title: Steps
description: Progress through a short sequence, numbered, with done steps checked off.
module: steps
---

Use steps for a setup flow or checkout of three to six steps. Mark the step the person is on with `aria-current="step"`.

## Across

```html preview
<ol class="steps">
  <li class="step step-done">Account</li>
  <li class="step step-done">Workspace</li>
  <li class="step" aria-current="step">Invite team</li>
  <li class="step">Connect repo</li>
</ol>
```

## Down, with hints

```html preview
<ol class="steps steps-vertical">
  <li class="step step-done"><span>Create an account</span><span class="step-hint">Done in under a minute.</span></li>
  <li class="step" aria-current="step"><span>Install the CLI</span><span class="step-hint">One command with npm, pnpm or bun.</span></li>
  <li class="step"><span>Deploy your first app</span><span class="step-hint">Push to main and watch it go live.</span></li>
</ol>
```

## Classes

| Class | What it does |
|---|---|
| `steps` | The `<ol>`; numbers its steps with a CSS counter |
| `step` | One step: a numbered marker, then its label; a hairline joins it to the next |
| `step-done` | A filled marker with a check, and a solid line to the next step |
| `step-current` | The same as `aria-current="step"`: marked in the accent |
| `step-hint` | A muted line under the label |
| `steps-vertical` | Stacks the steps, labels beside the markers |
