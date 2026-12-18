# Design principles of PerfectLine UI

Why the system looks the way it does, for choosing between blocks and for the little CSS a page still needs. The package's tokens and components already implement all of this; these notes are for judgement, not for rebuilding it.

## Lines, surfaces and depth

- Lines are translucent ink, never solid greys: soft 6%, normal 10%, strong 17%, control borders 22% of the text colour (`--color-border-soft`, `--color-border`, `--color-border-strong`, `--color-border-control`). They sit right on every surface and in every theme.
- Prefer hairlines to boxes. Lists, tables and description lists separate rows with 1px rules and generous padding instead of nesting cards in cards.
- Sharp corners replace the usual rounded tricks: tile grids with 1px gaps over the border colour (`tiles`), double-rule frames around pictures (`frame`: outer hairline, a little padding, inner hairline, shadow), visible structure such as rulers, "+" corner marks, dashed timelines and faint grids that fade out.
- Depth is barely there: small shadows in light; in dark, shadows become hairline highlights. Corners are sharp by default (panels 4px, controls 6px); the balanced and soft presets round more.

## Type

- A narrow scale: display and title for page and section heads, heading and subheading inside blocks, 16px body on marketing pages, 14px on app pages and in docs, 12–13px for meta.
- Hierarchy comes from weight and four text greys (`base-content`, `muted`, `subtle`, and disabled at 50%), not from more sizes or colours. Icons sit one step lighter than their label.
- Large type is medium weight with tight tracking and a line height near 1; body text has room (about 1.6).
- Mono is the second voice: `eyebrow-mono` labels (uppercase, wide tracking), dates, counters, paths, versions, prices' units. It gives a monochrome page texture without colour.
- Text measure stays readable: section intros are capped at 42rem, articles sit in `contain-prose`.

## Colour

- The base is Graphite: a faint cool tint (hue about 255, almost no chroma) in light, dark and dim.
- Primary actions are ink, not colour. The accent (iris by default; ember, jade, mono) is for links, the focus ring, the current or selected item, eyebrows and one highlight per block.
- Status colours (info, success, warning, error) only mean status: soft fill, darker text, a dot or an icon.
- Charts: one series is ink; a comparison is muted ink; the accent leads when series need colour, then the validated palette in order. Neighbouring series stay apart for colour-blind readers.

## Layout and rhythm

- Marketing: a 1280px container (`contain`), section padding that grows from phone to desktop, an intro (`section-head`: eyebrow, title, lead) then the content well below it, neighbouring sections sharing one gap, a tinted or dark band now and then to separate.
- Apps: a shell with a sidebar or a top bar; the content is a `page` with a `page-head` (title, description, actions that wrap below on small screens), then blocks one after another at one steady gap.
- Docs: navigation, article and an "On this page" column; 14px body, more space above headings than below.
- One control height: buttons, inputs and selects share 36px, so mixed rows line up; touch targets grow to 44px on coarse pointers.

## Interaction

- Hover changes colour only (a slight fill or a stronger border). Only `:active` moves, 1px down.
- Focus is one ring everywhere: 2px accent outline, offset 2px, keyboard only. Fields draw it inside so nothing shifts.
- Disabled is 50% opacity. Invalid fields use the error colour on `aria-invalid="true"`.
- Behaviour is native first: `<details>`, `<dialog>` with invoker buttons, `popover`, radios with `:has()`. Script only fills gaps.

## Dark mode

Designed, not inverted: shadows become hairline highlights, the accent steps lighter, decoration dims, code stays dark in both themes. Check every page in light and dark; dim is a softer dark for long sessions.

## Mobile

Designed, not shrunk: columns fold into rows, navigation moves into a sheet, dialogs become bottom sheets, actions stack full width with the primary on top, inputs keep 16px text so phones don't zoom.

## Motion

- Interface changes 120–250ms; overlays fade with a small scale and rise, in with ease-out and out faster with ease-in.
- Entrances on load and reveals on scroll play once, with a small stagger.
- Loops (logo marquees, a travelling border light) pause on hover and stop under reduced motion. No animation when the theme switches.

## Pictures

No photos or stock images. Product pictures are drawn: a `window` or `frame` holding a small piece of real UI built from the components (a table, a chart card, a form), or a `ph` placeholder with a ratio. People are initials in an `avatar`. Logos are invented wordmarks (`logo`), never real companies.
