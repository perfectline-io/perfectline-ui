---
title: Theming
description: One file, perfectline.config.json, sets the accent, colours, corners, density, spacing and fonts. `pl-ui theme` turns it into theme.css and checks the result.
---

The attributes on `<html>` (`data-theme`, `data-accent`, `data-corners`) switch between the built-in looks while the page runs. A config file makes your own look the default and adds what the attributes can't: your brand colour, your status colours, your fonts, which themes you ship. It is optional; without one the package looks the way the gallery shows it.

## Add the file

```bash
npx pl-ui theme --init   # writes perfectline.config.json with the $schema line
npx pl-ui theme          # writes styles/perfectline/theme.css and checks it
```

Link `theme.css` after the package's stylesheet. It sits in the same `theme` layer as the package's tokens and comes later, so its values win there, and your own unlayered CSS still wins over both:

```html
<link rel="stylesheet" href="/node_modules/@perfectline-io/ui/dist/perfectline-ui.css">
<link rel="stylesheet" href="/styles/perfectline/theme.css">
```

With Tailwind, import it after the adapter. Tailwind's utilities read the same variables, so `bg-accent` and `rounded-box` follow the config without another step:

```css
@import "tailwindcss";
@import "@perfectline-io/ui/tailwind.css";
@import "./styles/perfectline/theme.css";
```

Run `pl-ui theme` again after every change to the config. `pl-ui add` runs it for you when the project has a config, so new pieces and the theme stay in step. The `$schema` line gives editors autocomplete and a short description of every field.

## An example

```json
{
  "$schema": "./node_modules/@perfectline-io/ui/dist/config.schema.json",
  "accent": "#0b7a75",
  "colors": { "success": "#1a7f37" },
  "tint": { "hue": 200, "strength": 1.5 },
  "themes": ["light", "dark"],
  "radius": { "preset": "balanced", "panel": "0.75rem" },
  "density": "compact",
  "fonts": { "sans": "\"Inter\", ui-sans-serif, system-ui, sans-serif" },
  "overrides": {
    "dark": { "colors": { "base-100": "#0f1214" } }
  },
  "vars": { "--header-height": "4rem" }
}
```

Every field is optional. What you leave out keeps the built-in default, and the built-in defaults are themselves a config in this format: `node_modules/@perfectline-io/ui/dist/perfectline.config.default.json`.

## Reference

| Field | Value | Default |
|---|---|---|
| `accent` | `iris`, `ember`, `jade`, `mono`, or a colour | `iris` |
| `colors` | `info`, `success`, `warning`, `error`: one colour each | the built-in ones |
| `tint` | `hue` 0–360, `strength` 0–3 | hue 255, strength 1 |
| `themes` | a list of `light`, `dark`, `dim`; the first is the default | all three |
| `followSystem` | `true` or `false` | `true` |
| `radius` | `sharp`, `balanced`, `soft`, or `{ preset, selector, field, box, panel }` | `sharp` |
| `density` | `comfortable` or `compact` | `comfortable` |
| `spacing` | `unit`, `gutter`, `section`, `stack` | 0.25rem and the fluid gutter and section space |
| `fonts` | `sans`, `mono`, `display` | Geist, Geist Mono, the sans |
| `overrides` | per theme: `accent`, `colors`, `vars` | none |
| `vars` | any custom property: `{ "--name": "value" }` | none |

Colours can be written as `#rgb`, `#rrggbb`, `rgb(…)`, `hsl(…)` or `oklch(…)`. Lengths and font stacks are CSS values as you would write them in a stylesheet.

### accent

The one colour of the system: links, the focus ring, selected and current marks, one highlight per block, and the first chart series. Primary buttons stay ink; the accent stays rare. Name a built-in accent, or give your own colour as it should look on a light background. `theme.css` uses it exactly in the light theme and derives the dark and dim steps (lighter and a little calmer, so it reads on dark greys), the text on top of it (near-white or near-ink, whichever reads better), the soft fills, the link tint and its chart mark. To pin one theme's value exactly, set `overrides.<theme>.accent`.

With a custom accent, the chart series starts with it and goes on with four built-in hues: the order borrowed from the built-in accent nearest in hue, without the built-in hue that looks most like yours, and rearranged when two neighbours would be hard to tell apart for colour-blind readers. The data attributes keep working: `data-accent="ember"` on any element still switches that part to ember.

### colors

The four status colours, one each, as they should look on a light background. Dark and dim steps and the text on top are derived the same way as the accent; the soft fills and text tints of alerts and badges follow by themselves. For exact values per theme, including the background and text greys, use `overrides`.

### tint

The faint colour in the greys: backgrounds, lines and text. Graphite is hue 255 (a cool blue-grey) at strength 1, which keeps the greys from ever reading as blue. Strength 0 gives pure greys; 2 or 3 makes the tint visible. Lines are mixes of the text colour, so they follow.

### themes and followSystem

Which themes ship, in order. The first one is on `:root`: it is what a page shows when nothing else decides. With `followSystem` (the default), a page without `data-theme` follows the visitor's system setting: the first light theme in the list in light mode, the first dark one (dark or dim) in dark mode. Set it to `false` to always show the first theme until something sets `data-theme`. `["dark"]` makes a dark-only site; `["light"]` keeps a page light even when the system is dark.

### radius, density and spacing

`radius` takes a preset (`sharp` 4 and 6px, `balanced`, `soft`) or your own four values: `selector` (checkboxes, toggles, small badges), `field` (buttons, inputs, selects), `box` (cards, alerts, menus) and `panel` (dialogs, large frames). Values you leave out come from `preset`. The other presets stay available as `data-corners` switches.

`density: "compact"` makes buttons, inputs and selects 32px tall instead of 36px, for dense app screens; `data-density` switches it per page or per panel. `spacing.unit` is the step every `calc(var(--spacing) * n)` multiplies; `gutter` is the page's side padding, `section` the space above and below a section, `stack` the default gap of `.stack`.

### fonts

Font stacks as CSS `font-family` values. The package bundles Geist and Geist Mono; with other fonts, load them yourself (a `<link>` to your font host or your own `@font-face`). `display` is for headings and follows `sans` unless you set it.

### overrides and vars

`overrides` takes exact values for one theme: `accent`, any colour role by its daisyUI name (`base-100`, `base-200`, `base-300`, `surface`, `base-content`, `muted`, `subtle`, `primary`, `secondary`, `neutral`, the status colours and each `-content`), and `vars`. These win over everything derived.

`vars` is the escape hatch: any custom property, on every theme, written after everything else so it wins. Names start with `--`; values can't contain `;`, `{` or `}`. Use it for the tokens the config has no field for, such as `--header-height`, `--container` or `--dur-3`.

## The checks

`pl-ui theme` holds your config to the same rules the built-in themes pass, in every theme you ship, and prints each failure with its numbers and the nearest value that passes:

```text
write   styles/perfectline/theme.css (themes light, dark, dim; load it after the package's CSS)
3 check(s) failed:
  light: accent against the page on base-200: 1.30:1 (needs 3:1); nearest passing accent: oklch(55.6% 0.114 94) (#897100)
  light: accent link text on base-200: 1.81:1 (needs 4.5:1); nearest passing accent: oklch(55.6% 0.114 94) (#897100)
  light: accent text on its soft fill: 1.83:1 (needs 4.5:1); nearest passing accent: oklch(55.6% 0.114 94) (#897100)
```

| Check | Bar |
|---|---|
| Body, muted and subtle text on the backgrounds, and under the ink tints components lay over them: footers and table heads (2.5%), hover (5%), selected (8%) and pressed (11%) for body and muted text; footers and hover for subtle | 4.5:1 (WCAG AA) |
| Text on filled colours (primary, neutral, status, accent) | 4.5:1 |
| The accent as a control edge against the page | 3:1 |
| The accent as link text, and on its own soft fill | 4.5:1 |
| Status text on its soft fill (alerts, badges) | 4.5:1 |
| Chart marks: lightness band, chroma, contrast on the surface | light 43–78, dark 48–70; chroma 0.1; 3:1 |
| Chart neighbours apart, also with protanopia and deuteranopia | OKLab distance 15, simulated 8 |

The nearest passing value keeps the hue and changes only lightness (and chroma where the screen can't show it). It is a suggestion: often a slightly darker shade of the brand colour for light backgrounds, set exactly in light with `accent` and left to derive for dark. The file is written either way, so the page keeps working; `pl-ui theme --strict` exits 1 when a check fails, for CI.
