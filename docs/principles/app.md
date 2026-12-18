# App UI and the component kit: what the examples teach

Study notes written by a read-only agent on 2026-12-18 from the licensed examples in ~/ui-examples. Principles and measurements only, in our own words; nothing here is code from the examples.

# Tailwind Plus study notes for perfectline-ui (principles and measurements only, written in my own words)

I read every file in /home/ethan/ui-examples/catalyst-ui-kit/typescript/ (27 files). From /home/ethan/ui-examples/application-ui-v4/react/ I read 3–9 files in each subfolder, about 90 files in all. Measurements are in px: 1 Tailwind unit is 4px, "14/24" means 14px text on a 24px line, and "sm+" means 640px and wider.

---

## 1. Catalyst component anatomy

**Rules that apply everywhere**
- **Two sizes per breakpoint, getting smaller on desktop.**
  - Below sm: text 16/24 (stops iOS zooming into fields), controls 44px tall, icons 20px.
  - sm+: text 14/24, controls 36px tall, icons 16px.
- **Hit area.** Every interactive element contains a hidden child that grows the hit area to at least 44×44. It is shown only when the pointer is coarse.
- **Focus.** One style for everything: a 2px outline, 2px offset, in blue-500. It shows only for keyboard focus. Text fields are the exception: they draw a 2px ring inside the border on a pseudo-layer, so nothing moves.
- **Disabled** is always 50% opacity. Fields also get a 5% tint and lose their shadow.
- **Borders and tints are mostly translucent black or white** (5%, 10%, 15%, 20%), so they work on any surface.
- **Windows high-contrast mode** (forced colors) is handled everywhere.
- **Nested radius rule.** An inner layer gets the outer radius minus 1px. Worth keeping as a token even with sharp corners.

**Button**
- Size: 44px tall on mobile (13px side padding, 9px top and bottom, 1px border, 16/24 text). 36px on sm+ (11px × 5px, 14/24).
- Shape and type: 8px radius, semibold, 8px gap. Icons are pulled in 2px on each side and use their own colour variable.
- How the solid button is layered:
  - The element's own background is the border colour; its real border is transparent. This avoids seams at the corners.
  - A `::before` layer inset 0 holds the fill and a small drop shadow, so the shadow blends with the border.
  - An `::after` layer holds a 1px inset top highlight (white at 15%) and the hover/active overlay.
  - Dark mode: `::before` is hidden, the element takes the fill, the border becomes white at 5%, and `::after` grows by 1px to cover the border.
- Colours are set through four custom properties per variant:
  - fill
  - border: one shade darker, at 90% alpha (80% on light fills)
  - hover overlay: white at 10% on dark fills, white at 25% on pale fills
  - icon colour: a lighter shade of the same hue that brightens on hover
- Pale fills (cyan, amber, yellow, lime at shade 300–400) get near-black text in the same hue.
- The default colour is a near-black zinc that turns mid-zinc in dark mode. A "dark/white" variant inverts to a white fill in dark mode.
- **Outline:** 10% border, transparent fill, 2.5% tint on hover. Dark: 15% white border, 5% hover.
- **Plain:** no border, 5% tint on hover (10% in dark).

**Input, Textarea, Select, Listbox button, Combobox**
- All share the button's box metrics, so a field and a button line up exactly (44px / 36px, 8px radius).
- A wrapper `span` holds two layers:
  - `::before` inset 1px: white fill plus a small shadow (light mode only).
  - `::after`: the inset focus ring.
- Light mode: border 10%, rising to 20% on hover. Placeholder zinc-500.
- Dark mode: border white at 10%, fill white at 5%, no shadow, native widgets switched to dark.
- Invalid: border red-500 (red-600 in dark), and hover does not change it. The combobox also tints its shadow red at 10%.
- Disabled: border 20%, tint 5%, opacity 50%.
- Select: native element with appearance removed. A custom up/down chevron sits 8px from the right; right padding is 40px (36px on sm+).
- Textarea resizes vertically by default.
- Icons inside a field: the input padding grows to 40px (32px on sm+); the icon sits 12px (10px) in from the edge.

**Listbox, Combobox and Dropdown popovers**
- Panel: 12px radius, 4px padding, white at 75% with a heavy backdrop blur, large shadow plus a 1px ring at 10%. Dark: zinc-800 at 75%.
- Items: 8px radius, 44px / 36px tall.
- The focused item is a solid blue-500 fill with white text and icons, like macOS menus.
- Transitions: exit only, a 100ms ease-in fade. There is no enter animation.
- Listbox: opens anchored on the selected option, so the chosen item sits over the button. The panel is 28px wider than the button and the check mark is on the left.
- Combobox: drops 8px below the field, 8px wider than it. The check mark is on the right.
- Dropdown layout: menus use CSS subgrid with five columns (icon | label | 24px | 8px | shortcut), so labels and shortcuts line up across sections.
- Section heading: 12px medium, muted.
- Divider: 1px at 5% (10% in dark), inset 12px on each side, 4px above and below.
- Keyboard shortcuts: each key sits in its own cell at least 2 characters wide, light grey.

**Checkbox**
- Size: 18px (16px on sm+), 5px radius.
- Same `::before` (fill and shadow) and `::after` (inset top highlight) layering as the button.
- Border 15%, 30% on hover. When checked, the background becomes the checked-border colour (the optical-border trick again).
- The check and the dash are SVG strokes 2px wide. Colour variants work the same way as buttons.
- Field layout: a two-column grid (18px or 16px, then 1fr) with a 16px gap. The control is nudged 3–4px down to line up with the label's first line.
- Groups: 12px between items, 24px when items have descriptions. Labels turn medium weight only when a description is present.

**Radio**
- Size: 19px (17px on sm+).
- The dot is a transparent 4.5px border with the background clipped to the padding box, so the dot needs no extra element.
- On hover the dot shows faintly at 10%.

**Switch**
- Size: 40×24 track (32×20 on sm+) with 3px padding. Thumb 18px (14px), moves 16px (12px).
- Off: zinc-200 track with a 5% inset ring. Dark: white at 5% with a 15% ring.
- On: the colour variable, with a ring one shade darker.
- Motion: 200ms ease-in-out, but only while the switch is actually changing. It does not animate on first render.
- Layout: the label sits left and the switch right, with a 32px column gap.

**Badge**
- Size: 6px × 2px padding, 6px radius, medium weight, 14/20 text (12/20 on sm+), about 24px tall.
- Colour formula:
  - background: the hue at 15% (20% for yellows)
  - text: shade 700
  - hover: background +10%
  - dark: background 10%, text shade 400 (300 for pale hues)
- The neutral badge uses zinc at 10% (white at 5% in dark).
- A badge can also be a button with the standard focus outline.

**Avatar**
- A 1px outline drawn inside the edge (black at 10%, white at 10% in dark) so photos never bleed into the background.
- Round by default; the square version uses a 20% radius.
- Initials are SVG text in a 100-unit viewBox (size 48, 5% padding), so they scale perfectly at any size.

**Dialog**
- Widths: xs 320, sm 384, md 448, lg 512 (default), up to 5xl 1024.
- Panel: 32px padding, large shadow, 1px ring at 10%. Dark: zinc-900 with a white 10% ring.
- Mobile: a bottom sheet with 24px top corners that slides up 48px while fading in.
- sm+: 16px radius and a 95% scale-in. The panel is placed by a grid split 1fr : auto : 3fr, so it sits above centre (about a quarter of the way down).
- Backdrop: zinc-950 at 25% (50% in dark). All transitions take 100ms (ease-out in, ease-in out).
- Spacing:
  - title: 18/24, 16/24 on sm+, semibold, balanced wrapping
  - description: 8px below the title
  - body: 24px below that
  - actions: 32px below that, right-aligned with 12px gaps
- On mobile the actions stack full width with the primary button on top.

**Alert (confirmation dialog)**
- Same as the dialog, but default width 448 and a lighter backdrop (15%).
- Rows split 1fr : auto : 1fr on mobile.
- Title centred on mobile and left-aligned on desktop. Actions 24px below (16px on sm+).

**Table**
- Text 14/24.
- Header: muted zinc-500, medium weight, 8px top and bottom, 1px bottom border at 10%. About 40px tall.
- Cells: 16px left and right, 16px top and bottom (56px rows). The "dense" option uses 10px (44px rows). Rows are separated by 5% hairlines.
- Options:
  - **striped:** even rows tinted 2.5% and no hairlines
  - **grid:** vertical lines at 5%
  - **bleed:** runs to the container edge
- A gutter variable lines up the first and last columns with the page padding.
- Clickable rows: each cell holds an absolutely positioned link, and only the first one can take keyboard focus. Hover tint is 2.5% (5% when striped). Focus draws a 2px blue outline inside the row.

**Pagination**
- Plain buttons with 8px gaps. Previous and Next each take an equal share of the width.
- The page numbers are hidden on mobile.
- Current page: a 5% tint (10% in dark), page buttons at least 36px wide. The ellipsis cell is 36px wide.

**Navbar**
- Bar: 10px top and bottom padding, 16px gaps; sections use 12px gaps.
- Items: 8px padding, 8px radius, 14/20 medium (36px tall). Icons are 20px in zinc-500 and darken to near-black on hover. Hover tint 5%.
- Current item: a 2px bar placed 10px below the item and inset 8px. It slides between items with a shared-layout animation.
- Divider: 1px × 24px at 10%.

**Sidebar**
- Header and footer: 16px padding, separated by 5% borders.
- Body: scrolls, 16px padding, 32px between sections.
- Items: 2px apart, 8px horizontal padding, 10px vertical on mobile / 8px on desktop, 14/20 medium.
- Current item: a 2px vertical bar in the sidebar's left padding (16px outside the item), inset 8px top and bottom, animated. The icon turns full-contrast.
- Section heading: 12/24 medium muted, 8px side padding, 4px below.

**Sidebar layout (Catalyst's main signature)**
- The sidebar is fixed at 256px wide.
- On desktop the page background is zinc-100 (zinc-950 in dark). The content sits on a white "sheet":
  - 8px gap to the window on top, right and bottom
  - 8px radius, extra-small shadow, 1px ring at 5% (zinc-900 with a white 10% ring in dark)
  - 40px padding (24px on mobile)
  - content inside limited to 1152px and centred
- Mobile:
  - The page is plain white, with a top bar holding the menu button.
  - The sidebar becomes a drawer up to 320px wide, floating as a rounded card 8px from the edges.
  - The drawer slides in over 300ms; the backdrop is black at 30% (300ms in, 200ms out).
- **Stacked layout:** the same sheet, with the navbar full width above it and 8px side margins.
- **Auth layout:** the same sheet with the content centred.

**Description list**
- sm+: two columns. The term column is half the width, capped at 320px.
- Rows are separated by 5% hairlines with 12px padding. Terms are zinc-500; details are full contrast.
- Mobile: term and detail stack (term 12px above, detail 4px top / 12px bottom).

**Fieldset**
- Legend: 16/24 (14/24 on sm+), semibold.
- 32px between fields in a group.
- Inside a field: label → control 12px, label → description 4px, description → control 12px, control → description or error 12px.
- Labels are medium weight. Descriptions are zinc-500. Errors are red-600 (red-500 in dark).

**Heading**
- Heading: 24/32 on mobile, 20/32 on sm+, semibold. It gets smaller on desktop.
- Subheading: 16/28, 14/24 on sm+.

**Text and Link**
- Text: 16/24, 14/24 on sm+, zinc-500.
- Text link: full-contrast text with the underline at 50%, full underline on hover.
- Strong: medium weight, full contrast.
- Code: 14px (13px on sm+), 4px radius, 1px border at 10%, 2.5% tint.
- The base link component only wraps the router link and exposes hover and active state attributes.

**Divider:** a 1px top border at 10%, or 5% for the "soft" version.

---

## 2. Application shells

- **Sidebar width:**
  - standard sidebar: 288px
  - Catalyst sidebar: 256px
  - narrow icon rail: 80px (icons only, 12px padding)
  - multi-column layouts: an extra 384px secondary column from xl (1280px+)
- **Heights:** the logo row and the top bar are both 64px. The top bar sticks, with a 1px bottom border and a very soft shadow. The mobile top bar uses 16px top and bottom padding.
- **Sidebar contents:**
  - 24px side padding; item groups 28px apart
  - items: 8px padding, 6px radius, 12px icon gap, 24px icons, 14/24 semibold
  - items have negative side margins so the hover fill extends past the text column
  - group labels: 12/24 semibold light grey
  - the profile row is pinned to the bottom and runs edge to edge (24px × 12px, 32px avatar)
- **Content padding:** 16px, 24px on sm+, 32px on lg+, with 40px top and bottom. Stacked layouts limit content to 1280px.
- **How sidebar and content are separated:**
  - light: a 1px grey-200 right border
  - the "off-white" variant: a grey-50 sidebar with a 1px ring
  - dark: a black 10% overlay on grey-900 plus a white 10% hairline
  - the dark and brand variants rely on solid colour instead of a line
- **Top bar separators:** a vertical 1px × 24px divider between groups.
- **Mobile:**
  - The sidebar becomes a drawer up to 320px, sliding over 300ms ease-in-out on a grey-900 backdrop at 80% (300ms linear fade).
  - The close button floats outside the panel, in a 64px strip, and fades in.
- **Stacked shells:**
  - 64px nav bar; tabs are 2px underlines spaced 32px apart
  - page title 30px bold with tight letter spacing
  - "overlap" variant: a dark band with 128px bottom padding, then the content card pulled up 128px
  - the mobile menu marks the current item with a 4px left accent bar and a tinted background

## 3. Data display

**Stats**
- *With trending:* a hairline grid made by a 1px gap over a 5% tinted background. Cells have 40px top and bottom padding. Label 14/24 muted; value 30/40 medium with tight spacing; a coloured change figure.
- *Simple:* the same grid; value 36px semibold with a muted unit next to it.
- *Simple in cards:* separate cards with an 8px radius, small shadow, 20–24px padding; value 30px semibold.
- *With brand icon:* a coloured icon tile and a link footer.
- *Shared borders:* one card divided into columns. Value 24px in the accent colour with a muted "from" figure, plus a pill-shaped change badge with an arrow (green or red, 10% tint in dark).
- **Principle:** a small muted label above a big, tightly spaced number; colour only on the change figure. Grids divided by gap-over-background give perfect 1px lines.

**Description lists**
- *Left-aligned:* three columns on sm+ (label 1, value 2). Rows have 24px padding and very light grey-100 dividers. Label 14/24 medium dark; value grey-700.
- *In a card:* the same inside a card.
- *Striped:* alternating grey-50 and white rows instead of dividers.
- *Two-column:* the fields sit in a two-column grid; a long field can span both columns.
- *Inline actions:* an accent "Update" link on the right of each value.
- *Narrow with hidden labels:* labels hidden on small widths.
- *Attachments:* a bordered sub-list with a 6px radius and 16px rows; file icon, name and size, with an accent "Download" link.
- **Principle:** a 16/28 semibold title with a 14/24 muted description, at most 672px wide, then the list.

**Calendars**
- *Small with meetings:*
  - a 7-column grid with 1px gaps over a grey-200 background, a ring and an 8px radius
  - day numbers in a 28px circle
  - selected day: solid near-black circle; today: accent text; today and selected: accent fill
  - days outside the month: grey-50 background, grey-400 text
  - only the corner cells get rounded corners
- *Month view:*
  - header bar with 24px × 16px padding and a bottom border
  - a 36px segmented prev / today / next control and a view menu
  - weekday row 12/24 semibold
  - each cell lists events, with "+ more" for overflow; today is a 24px accent circle
  - on mobile, 56px cells show 6px dots and the selected day's events appear in a card below
- *Week and day views:*
  - a sticky header with blur and shadow, and a 56px time column
  - half-hour rows 56px tall; events are placed on a grid of 5-minute rows
  - event chips: 8px radius, 8px padding, 12/20 text, a pale tint of a hue (15% in dark), one step darker on hover
- *Year view:* mini months in 1 → 2 → 3 → 4 columns.
- *Double:* two months side by side.
- *Borderless (stacked or side by side):* no frames.

## 4. Lists and tables

**Tables (Application UI)**

| Part | Measurement |
|---|---|
| Header | 14px semibold, full contrast (Catalyst mutes it instead), 14px top/bottom, about 48px tall |
| Body rows | 16px top/bottom, 14px text, about 52px tall |
| Condensed | 8px top/bottom, 8px side padding (about 36px rows) |
| Cell padding | 12px between cells; first and last cells line up with the page edge (16px on mobile, 0 on sm+, or 24–32px for full width) |
| Lines | header separated by a stronger grey-300 line, rows by grey-200 hairlines (dark: white 15% / 10%) |

- Text weight: the first column is medium weight and full contrast; other columns are grey-500.
- Actions column: right-aligned accent text links ("Edit") with hidden screen-reader text naming the row.
- Variants:
  - simple, in a card, full width
  - striped: grey-50 even rows, no dividers
  - uppercase headings: 12px, wide letter spacing, muted
  - stacked columns on mobile: hidden columns repeat as lines under the first cell
  - hidden columns per breakpoint
  - avatars with two-line content, vertical lines, hidden headings, bordered (a ring around the whole table, 8px radius)
  - sticky header: separate borders with zero spacing; header cells are white at 75% with a light blur
  - sortable: the chevron shows only on hover; the active sort column gets a grey-100 chip
  - grouped rows: a grey-50 semibold group row with 8px padding
  - summary rows: totals in the footer, right-aligned
  - checkboxes: a 48px checkbox column; a selected row gets a grey-50 fill, a 2px accent bar on the left and an accent name; a bulk-action toolbar (48px tall) appears over the header once anything is checked

**Stacked lists**
- Grey-100 dividers (white 5% in dark), 20px rows, 24px gaps, 48px avatars.
- Name 14/24 semibold; meta line 12/20 muted and truncated.
- The right-hand column hides on mobile.
- Status: a 6px dot inside a halo at 20% of the same colour.
- Variants include badges, a secondary button and a "more" menu (with a 10px larger hit area), and sticky group headers (grey-50 bar with top and bottom hairlines, 6px × 12px padding).
- **Grid lists:** card grids going 1 → 2 → 4 columns with 20–24px gaps. Variants: contact cards with an action footer, a coloured initials tile, link cards, actions with shared borders.
- **Feeds:** a 2px timeline line; 32px icon circles with an 8px ring in the page colour that "cuts" the line.

## 5. Forms

- **Fields (Application UI):** 6px radius, 12px × 6px padding, 36px tall.
  - Border: a 1px grey-300 outline drawn inside the edge.
  - Focus: a 2px accent outline, also inside, so the border gets thicker inward with no layout shift.
  - Dark: white 5% fill and a white 10% outline.
  - Placeholder grey-400.
- **Label and help text:**
  - label 14/24 medium, 8px above the field
  - help text 14/24 grey-600, 8–12px below
  - error text 14px red-600, 8px below
  - an invalid field gets a red-300 outline, red-900 text and a red warning icon inside on the right
  - disabled: grey-50 fill, grey-500 text, lighter outline, "not allowed" cursor
- **Field variants:**
  - add-ons and prefixes: the wrapper carries the outline and the focus state
  - inset label: 12px medium label inside the border
  - overlapping label
  - pill shape
  - grey fill with only a bottom border
  - keyboard-shortcut chip: 1px border, 4px radius, 12px grey-400
- **Native controls:**
  - checkboxes and radios are 16px, with the check SVG laid over them on the same grid cell
  - each control sits in a 24px-tall row so it lines up with the label
  - toggles: 44px track, 2px padding, 20px thumb, 200ms
- **Layouts:**
  - *Stacked:* sections 48px apart, each ending in a grey-900/10 bottom line with 48px below it.
  - *Two-column (the classic settings form):* three columns from md. The left column holds the section title (16/28 semibold) and description (14/24). The right two columns hold a 6-column field grid, at most 672px wide, with 24px column gaps and 32px row gaps. Fields span 3, 4, 2 or all 6 columns.
  - *Two-column with cards:* the right side is a white card (12px radius, very soft shadow, 5% outline, 24–32px padding) with a footer bar that has a top border and right-aligned actions.
  - *Labels on left:* each row is a three-column grid with 24px top and bottom and hairline dividers. The label is nudged down 6px to line up with the input text.
  - *Form actions:* bottom right, 24px apart. "Cancel" is a borderless text button; the primary button has an accent fill.
- **Action panels:**
  - a card with an 8px radius, small shadow, 20–24px padding
  - 16px semibold title; 14px muted text up to 576px wide, 8px below
  - action 20px below
  - variants: link, button on the right, button top right, toggle, inline input, "well" (a grey-50 inner box with 24px × 20px padding)
- **Sign-in forms:**
  - centred column up to 384px wide (card version up to 480px, with 48px padding on sm+)
  - 40px logo; title 24/36 bold, tight spacing, centred, 40px below the logo
  - fields 24px apart; "Forgot password" link on the right of the password label row
  - full-width primary button
  - an "or continue with" divider, then social buttons in two columns
  - footer line 40px below
  - variants: no labels, split screen (form on the left, image on the right from lg)

## 6. Headings

- **Page headings:**
  - title 24/28 bold, 30px on sm+ with tight spacing, truncated
  - actions on the right from md: secondary first, then primary, 12px apart
  - meta row: icon and text pairs, 14px muted, 20px grey-400 icons, items 24px apart
  - breadcrumbs above the title (8px gap)
  - variants: banner image, avatar, card with avatar and stats, filters, logo
  - on mobile, secondary actions fold into a "More" menu
- **Section headings:**
  - 16px semibold, ending in a grey-200 bottom line with 20px below
  - actions on the right
  - variants: description, one action, input group, inline label, badge with menu
  - with tabs: the underline tabs sit on the line itself (pulled down 1px)
- **Card headings:**
  - inside the card, a bottom line with 16–24px × 20px padding
  - 16px semibold title, 14px muted description 4px below, action on the right
  - wrapping trick: negative top and left margins on the row, positive margins on the children, so items wrap with even gaps
- **Principle:** the type hierarchy only needs three steps: page 24–30px bold, section and card 16px semibold, body 14px.

## 7. Navigation

- **Tabs** (14px medium throughout):
  - *underline:* 2px bottom border, 4px side padding, 16px top and bottom, 32px apart; active = accent border and text; inactive grey-500, with a grey-300 border on hover
  - with icons; pills (6px radius, 12px × 8px padding, grey-100 active fill); pills on grey; brand-tinted pills
  - full-width underline
  - bar: a card divided into cells with a 2px accent bar at the bottom of the active one
  - with count badges (12px pills)
  - plain
  - on mobile every tab set becomes a native select
- **Breadcrumbs:**
  - home icon first, items 14px medium muted, 16px apart
  - contained (white bar with a tall chevron SVG divider in grey-200)
  - full-width bar
  - chevron separators (20px grey-400)
  - slash separators
- **Pagination:**
  - *Card footer:* a top line, 16–24px × 12px padding, "Showing x to y of z" with the numbers in medium weight. Page buttons are a segmented group (each overlaps the next by 1px, grey-300 inner ring); the current page has an accent fill. On mobile only Previous and Next show.
  - *Centred numbers:* a 2px top-border indicator with 16px above the text.
  - *Simple:* the result count plus Previous and Next.
- **Vertical navigation:**
  - items with 8px padding, 6px radius, 14/24 semibold
  - current item: grey-50 fill and accent text and icon
  - counts in 12px pills on the right
  - variants: on grey, with icons, with secondary navigation
  - expandable sections: the chevron turns 90°; child items are indented 36–40px
- **Command palettes:**
  - backdrop grey-500 at 25% (grey-900 at 50% in dark)
  - placed 80px from the top on md+; panel up to 576px wide, 12px radius, very large shadow, 5% outline
  - search field 48px tall with a 20px icon (44px left padding)
  - results area 288–320px tall and scrollable; rows 16px × 8px; the active row has a solid accent fill with white text
  - groups get grey-100 12px semibold headers
  - empty state: 56px padding, centred
  - footer: grey-50 with key-hint chips (20px boxes)
  - motion: scale from 95% plus fade, 300ms ease-out in, 200ms ease-in out
  - variants: with padding, preview pane, images and descriptions, icons, semi-transparent
- **Steps and progress:**
  - *simple:* a 4px top bar per step, accent when done or current, grey when upcoming
  - *panels:* bordered and divided, 40px circles (filled with a check when done, 2px accent ring when current, grey ring when upcoming), with chevron SVG separators
  - *bullets*
  - *circles:* 32px circles joined by 2px lines; the current step has a 10px inner dot
  - vertical versions with text
  - *progress bar:* 8px fully rounded grey-200 track with an accent fill and 4 step labels below

## 8. Overlays

- **Modals:**
  - backdrop grey-500 at 75% (grey-900 at 50% in dark)
  - mobile: pinned to the bottom with 16px margins; desktop: centred, 384px wide (single action) or 512px (alert)
  - panel: 8px radius, extra-large shadow; padding 16px sides, 20px top, 16px bottom (24px on sm+)
  - motion: mobile rises 16px while fading; desktop scales from 95%; 300ms ease-out in, 200ms ease-in out
  - status icon: a tinted circle (48px, 40px in the side-by-side alert layout) holding a 24px icon in a 100-shade tint (10% in dark)
  - text: title 16px semibold; body 14px grey-500, 8px below
  - actions: full width and stacked on mobile; a reversed row on desktop (primary furthest right, 12px gap)
  - grey footer variant: grey-50 band, 24px × 12px padding
  - dark: grey-800 panel with a white 10% outline
- **Drawers (slide-overs):**
  - 448px wide (wide version 672px), entering from the right
  - 500ms ease-in-out (700ms on sm+)
  - 40–64px of page stays visible on the left; the backdrop is optional (grey 75%, 500ms)
  - inside: 24px top and bottom; header with 16–24px side padding, 16px semibold title, close icon in a 28px row
  - body starts 24px below
  - sticky-footer variant: a divided footer with 16px padding and right-aligned buttons
  - other variants: branded header (accent background, light text, 24px padding), close button outside the panel
  - dark: grey-800 panel with a 1px white 10% line on its left edge
- **Notifications (toasts):**
  - fixed layer: bottom-centre on mobile, top-right on sm+, 24px from the edges, 16px apart
  - card up to 384px wide, 8px radius, large shadow, 5% outline, 16px padding
  - 24px icon; title 14px medium; body 14px muted, 4px below; 20px close button
  - motion in: 300ms ease-out, sliding 8px up on mobile or 8px from the right on desktop, with a fade
  - motion out: 100ms ease-in fade
  - variants: condensed, actions below, avatar, split buttons (a right-hand column of two stacked buttons), buttons below

## 9. Feedback

- **Alerts:**
  - 6px radius, 16px padding, a 50-shade tint background
  - 20px icon in shade 400; title 14px medium in shade 800; body 14px in shade 700, 8px below
  - dark: 10% tint background, 15–20% coloured outline, text in shades 100–200
  - variants: description, bullet list, actions (ghost buttons in the same hue, pulled out with negative margins so the text lines up), link on the right, accent border (4px left bar, square corners), dismiss button
- **Empty states:**
  - *simple:* centred 48px grey-400 icon, 14px semibold title 8px below, 14px muted text 4px below, primary button with a plus icon 24px below
  - *dashed border:* the whole box is a button with a 2px dashed grey-300 border, 8px radius, 48px padding; the border darkens on hover
  - *starting points:* option rows with coloured icon tiles, framed by top and bottom lines, each row with a grey-50 hover fill
  - *recommendations:* a list of people with Invite buttons, or a grid
  - *templates*

## 10. Grey scale usage

**Catalyst (zinc, mostly translucent)**
- Text: near-black (primary), zinc-500 (secondary: descriptions, labels, table headers), zinc-400 (tertiary: shortcuts). Dark: white, zinc-400, zinc-500.
- Icons: zinc-500, darkening to zinc-700 on hover.
- Lines (black at): 5% soft dividers and table rows, 10% fields / outline buttons / dividers / rings, 15% checkbox borders, 20% field hover and disabled, 30% checkbox hover.
- Fills (black at): 2.5% outline hover and striped rows, 5% plain hover / current item / disabled, 10% neutral badge.
- Dark mode uses the same steps in white: 2.5%, 5%, 10%, 15%, 20%, 30%.
- Surfaces:
  - light: canvas zinc-100, sheet white
  - dark: canvas zinc-950, sheet zinc-900, popovers zinc-800 at 75% with blur, dialogs zinc-900

**Application UI (gray, solid steps)**
- Text: 900 primary, 700 values, 600 help text, 500 meta, 400 icons and placeholders.
- Borders: 100 soft list dividers, 200 standard lines, 300 field outlines / secondary button rings / table header line, and grey-900 at 10% for form section lines.
- Backgrounds: white, 50 (hover, stripes, footers, wells, current nav), 100 (pills, menu focus), 200 (switch track, wells on grey).
- Dark mode:
  - page grey-900; cards grey-800 at 50–75%; sidebar black at 10% on top
  - lines white at 5% (soft), 10% (standard), 15% (strong), 20% (hover)
  - fills: hover white 5%; secondary buttons white 10%, hover 20%; fields white 5%
  - text: white, gray-300, gray-400, gray-500
  - shadows are always removed in dark mode and replaced by a 1px white 10% outline drawn inside the edge

## 11. Ten lessons on why this app UI looks professional

1. **One control height.** Fields, selects and default buttons are all 36px on desktop (44px on touch), so mixed rows line up with no adjustment.
2. **Translucent lines and tints.** Black or white at 5–20% works on every surface and both themes. That needs far fewer tokens than solid greys.
3. **Few type sizes.** In practice it is 12, 14, 16, 24 and 30px. Hierarchy comes from weight (medium or semibold) and grey level, not size, and every size has a fixed line height.
4. **Three or four text greys, and that's all.** Primary, secondary and tertiary text, and icons always one step lighter than their label, which makes screens calm.
5. **Hairlines instead of boxes.** Lists, tables and description lists use 1px dividers at 5–10% and lots of padding (16–24px rows) rather than nested cards.
6. **Layered depth that is barely visible.** Extra-small or small shadows, a 1px ring or outline inside the edge, a 1px inner top highlight on solid buttons. In dark mode, shadows become hairlines.
7. **Interaction states are quiet overlays.** Hover adds a 2.5–5% tint or raises a border one step. Focus is one consistent 2px ring offset 2px, shown only for the keyboard. Disabled is always 50%.
8. **Colour is rare and meaningful.** The default button is neutral; the accent is kept for the primary action, the current item, the selected item and focus. Status colours follow one formula (pale tint, shade-700 text, about 10% tint in dark).
9. **Mobile is designed, not shrunk.** 16px text and 44px targets on touch, tabs become selects, columns fold into rows, dialogs become bottom sheets, actions stack full width with the primary on top.
10. **Short, asymmetric motion.** Popovers and small dialogs: 100ms, with no enter animation for menus. Modals and palettes: 300ms in, 200ms out. Drawers: 500–700ms. It always enters with ease-out and leaves with ease-in, and moves only a little (a 95% scale or 8–16px of travel).

### Implications for perfectline-ui (pure CSS, sharp corners)
- **Layering.** Catalyst's light-mode `::before`/`::after` layers port straight to pure CSS:
  - `::before`: fill plus shadow
  - `::after`: inner highlight plus hover overlay plus inset focus ring
  - In dark mode, `::before` is hidden and the element itself takes the fill.
- **Colour variants.** Use the same custom-property contract per variant (fill, border, hover overlay, icon). A Tailwind adapter can then just set those variables.
- **Radius.** Keep the "inner radius = outer radius − 1px" token. With the chosen square corners, radius 0 simply flows through it.
