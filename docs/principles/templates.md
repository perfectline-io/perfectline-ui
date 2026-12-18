# Site templates (SaaS, docs, changelog, course): what the examples teach

Study notes written by a read-only agent on 2026-12-18 from the licensed examples in ~/ui-examples. Principles and measurements only, in our own words; nothing here is code from the examples.

## Tailwind Plus site templates: design study for perfectline-ui

I read the source of all 11 `*-ts` templates in /home/ethan/ui-examples/tailwind-plus-*/. This report gives principles and measurements only. It contains no markup, no class lists and no copywriting. Sizes are in px/rem. Where I say a colour "/N", I mean it at N% opacity.

---

### 1. Per template

**Radiant** (SaaS marketing, /home/ethan/ui-examples/tailwind-plus-radiant/radiant-ts)
- Font and colour: Switzer only. Near-black ink on white. A warm cream→pink→violet linear gradient (about 115–145°) is the only colour.
- **Framed sections.** The hero, the dark bento section and the footer are panels inset 8px from the viewport edges, each with a 32px radius and a 5%-black inner hairline.
- **"Plus grid" rulers.** Under the navbar and footer run full-viewport doubled hairlines (two lines 8px apart, black/5). Small 15px crosshair "+" marks sit at the corners of the nav items.
- **Bento grid.** Six columns, two rows. Cards have small radii, but the outer corners of the whole group get 32px, so it reads as one slab. Each card has a 320px graphic area that fades into the card, then a 40px-padded text block.
- Motion only runs while you hover a card.

**Salient** (SaaS marketing, /home/ethan/ui-examples/tailwind-plus-salient/salient-ts)
- Fonts: Inter body, Lexend display. Slate greys plus saturated blue.
- Full-bleed coloured bands (features, CTA) with blurred photo backgrounds. A hand-drawn SVG scribble sits behind one highlighted hero word, and a swirl sits under one pricing word.
- **Signature moves:**
  - A tabbed product-screenshot showcase. Vertical tabs on desktop switch to horizontal via matchMedia.
  - A sliding screenshot carousel in a grey tray.
  - A pricing card whose featured tier is solid accent on a dark section.

**Commit** (changelog for a dev tool, /home/ethan/ui-examples/tailwind-plus-commit/commit-ts)
- Split screen. A fixed, always-dark left intro panel with a radial blue glow and an animated star field. Changelog entries scroll on the right.
- Fonts: Inter body, Mona Sans display.
- **Signature move:** a dashed "ruler" timeline on the seam between the two halves (details in §3).

**Protocol** (API reference, /home/ethan/ui-examples/tailwind-plus-protocol/protocol-ts)
- Zinc neutrals with one emerald accent. Uses the system font stack with no webfont. Base text is 14px, which makes it dense and technical.
- **Signature moves:**
  - Two-column "explanation + sticky code sample" rows.
  - A sidebar with an animated scroll-spy highlight band.
  - Code groups with language tabs that sync across the page.
  - HTTP method tags.

**Syntax** (docs, /home/ethan/ui-examples/tailwind-plus-syntax/syntax-ts)
- Slate with a sky accent. Inter body, Lexend display with the ss01 stylistic set.
- The home hero is a dark navy band with a glassy code-editor mock and a gradient-clipped title.
- **Signature moves:**
  - Three columns: nav, prose, "On this page" table of contents.
  - A thick highlighter-style link underline that grows on hover.
  - Tinted callouts that become neutral in dark mode.

**Primer** (course / ebook sales page, /home/ethan/ui-examples/tailwind-plus-primer/primer-ts)
- Inter body, Cabinet Grotesk display at extrabold weight. Blue accent on slate.
- Custom shadows tinted navy, with up to 3 layers.
- **Signature moves:**
  - A sticky numbered chapter nav (01, 02…).
  - Numbered pill eyebrows on every section.
  - Very large radii (up to 80px) on grey panels.

**Keynote** (conference): Inter and DM Sans. One blue/indigo hue family used throughout. A large soft-art background image off-centre, faded top and bottom. Frosted schedule cards. Speaker photos clipped into custom shapes with an offset outline behind.

**Pocket** (app marketing, /home/ethan/ui-examples/tailwind-plus-pocket/pocket-ts): Inter. Its grey scale is redefined as **pure neutral OKLCH with chroma 0**, which is a ready-made monochrome reference. Cyan accent. Phone mockups sit over huge, slowly rotating concentric-ring illustrations. A three-column vertical testimonial marquee.

**Spotlight** (personal site / blog): system font. Zinc with a teal accent. A white centre column (7xl wide) with a 1px ring on a zinc-50 page, like paper on a desk. A floating pill nav with backdrop blur. The avatar shrinks into the header as you scroll.

**Studio** (agency): Mona Sans variable font. Display text at width axis 125 (expanded). **A strictly neutral-950 monochrome palette**, the closest match to graphite. Hairlines with a short dark lead segment. Grayscale imagery. Fade-up reveals that respect reduced motion.

**Transmit** (podcast): Satoshi. Fixed left sidebar with a vertical-text credit strip (vertical writing mode). Mono dates as eyebrows above bold titles. A waveform band. Hairlines that fade at both ends (transparent→grey→transparent).

---

### 2. Docs sites (Protocol, Syntax)

**Layout**
- Protocol:
  - Fixed sidebar 288px (320px at xl) with a right hairline (zinc-900/10; white/10 in dark).
  - Fixed header 56px tall, starting after the sidebar.
  - Prose children are capped at 672px (768px at lg) and centred in a roughly 1056px area.
  - Two-column "Row/Col" blocks appear at xl with a 64px gap. The code column is sticky at 96px from the top.
- Syntax:
  - Outer container 1408px.
  - Sidebar 256px (288px at xl), with 32/64px right padding. Sticky below the 76px header, full viewport height minus the header, 64px vertical padding.
  - In light mode the sidebar has a grey-50 fill that extends to the left viewport edge. In dark mode this becomes a 1px vertical line whose top fades out.
  - Content max 672px, 64px top padding.
  - Table-of-contents column 224px, shown only at xl, also sticky.

**Header**
- Protocol: background opacity is tied to scroll — 50%→90% in light, 20%→80% in dark, over the first 72px. Small backdrop blur. 1px hairline underneath (7.5% alpha).
- Syntax: sticky header with a soft shadow in light mode. In dark mode it is transparent until scrolled, then 75–95% opaque with blur, over a 500ms transition.
- Both: search trigger in the middle, theme control and GitHub icon on the right.

**Navigation styling**
- Protocol:
  - Group labels: 12px semibold, darkest ink, not uppercase.
  - Links: 14px, about 4px vertical padding. Inactive mid-grey, active darkest ink.
  - A 1px vertical track runs down the group at 10% alpha. A 1px × 24px accent bar marks the active page on that track and animates between pages.
  - A faint band (2.5% alpha, 8px radius) covers the rows of sections currently visible on screen, growing and moving as you scroll.
  - The current page expands to list its h2 sections as indented sub-links (28px indent), each optionally with a method tag.
- Syntax:
  - Group titles: display font, medium weight.
  - Each link list hangs off a 2px left border.
  - Active link: semibold, accent colour, plus a 6px dot centred on the border line. Hovering an inactive link shows a grey dot.
  - Spacing: 36px between groups, 16px between links (desktop).

**Prose: Protocol**
- Body 14px with 28px line-height. Paragraph margins 24px. Lead text 16px.
- Headings:
  - h1 24px bold.
  - h2 18px semibold, 64px above, 8px below.
  - h3 16px semibold, 40px above.
  - The element after any heading gets 0 top margin.
- Lists: 26px indent, 8px between items. Counters mid-grey, bullets light grey.
- hr: bleeds out to the page gutters, 64px margins, 5% alpha.
- Blockquote: 4px left rule, italic, medium weight.
- Links: accent colour, weight 500. The underline is invisible at rest and turns to accent/30 on hover; colour and decoration colour both transition.
- Inline code: 12px, 8px radius, 4×6px padding, light grey fill, 1px inset ring. In dark mode the fill is about 15% and the ring white/10.
- Tables: 1px rule under the header (strong grey), 1px row rules (lighter), no rule on the last row. 8px cell padding with no outer padding on first and last cells. Baseline alignment, 24px line-height.

**Prose: Syntax**
- Typography plugin with the slate palette.
- Headings use the display font at **regular (400)** weight, with 112–136px scroll margin.
- Links: semibold, no text underline. Instead an inset box-shadow draws a 4px tinted band just under the text, lifted 2px by a background-coloured inner shadow. On hover the band grows to 6px; in dark mode it is 2px growing to 6px.
- Code blocks: 12px radius, dark slate, large shadow. In dark mode: translucent slate with a 1px white/10 ring and no shadow.

**Prose: Commit** (small-text reference)
- 14px/24px body.
- Spacing rules: 24px default between blocks; 32px before headings, pre and tables; 16px after a heading; 64px around hr.
- Ordered-list markers: 12px semibold.
- Links underlined with a 2px offset at 40% accent.
- kbd: mono 12px, 1px inset ring, tinted fill.
- Inline code: decorative backticks added via pseudo-content.
- pre: 13px/24px, 24px padding.

**Callouts**
- Protocol "Note": 16px radius, 1px accent/20 border, very light accent fill, 16px padding, 14px/24px text, 16px info icon, 10px gap.
- Syntax:
  - 24px radius, 24px padding, 32px icon, title in the display font at 20px, body 10px below.
  - "Note" and "warning" are tinted fills in light mode.
  - **In dark mode both become the same neutral translucent surface with a 1px ring; only the title colour changes.**

**Code groups with tabs (Protocol)**
- Container: 16px radius, always dark in both themes, medium shadow in light, 1px white/10 ring in dark.
- Header (49px): title 12px semibold white on the left. Tabs 12px medium, 16px apart, each with a 1px bottom border; the selected tab gets an accent border and text.
- Optional sub-header (36px): method tag, a 2px dot separator, and the endpoint path in mono 12px grey.
- Body: 16px padding, 12px text.
- Highlighting uses Shiki CSS-variable tokens: white text, green strings/constants, blue keywords, pink parameters, violet functions, grey comments. Easy to remap to a greyscale ramp.
- Copy button: invisible until the block is hovered or focused. Top-right pill, 10px text, backdrop blur. On click the "Copy" label slides up 6px and fades while "Copied" slides in from below, both over 300ms; it resets after 1s.
- Preferred language is a global store: choosing "Python" in one group switches every group, and the page keeps its scroll position.

**API property lists (Protocol)**
- A list with dividers (5% alpha), each item padded 16px vertically.
- First line: name as inline code, then type in mono 12px light grey.
- Description below at full width.
- Whole list capped at about 500px wide.

**HTTP method tags:** mono 10px/24px semibold. "Medium" variant: 8px radius, 6px horizontal padding, 1px inset ring and a 10% tint. "Small" variant: coloured text only. Colours: GET green, POST blue, PUT amber, DELETE red.

**Headings with extras (Protocol):** an optional eyebrow row (method tag · mono path) sits above the h2. On hover a 20px anchor-link chip fades in, positioned in the left gutter.

**Search dialog**
- Trigger:
  - Protocol: 32px-tall full-width pill with a 1px ring (10%, 20% on hover), search icon, placeholder, and a right-aligned ⌘K / Ctrl K hint in 12px.
  - Syntax: 320–384px wide, rounded.
- Backdrop: light grey/25 with a small blur (black/40 in dark).
- Panel:
  - Placed about 15% down the viewport, about 576px wide.
  - Enters with scale 95%→100% plus fade over 300ms ease-out; leaves over 200ms ease-in.
  - Search field 48px tall with the icon inside it on the left.
  - Results sit below a top hairline.
  - Each result: 14px title, then a breadcrumb trail in 12px grey separated by "/".
  - Match highlighting is **underline plus accent colour, not a yellow fill**.
  - The selected row gets an accent title (Protocol) or a grey row background (Syntax).
  - Empty state is an icon plus one line of text. A spinner shows while results are slow.

**Light/dark handling**
- Class-based dark variant via next-themes, with **`disableTransitionOnChange`** so nothing animates during a theme flip.
- Protocol resets to "system" when the user's choice matches the OS setting.
- Syntax offers a Light/Dark/System listbox.
- Theme buttons are 24px but get an invisible 48px hit area on coarse pointers.
- Patterns:
  - Shadows in light mode become 1px white/10 rings in dark mode.
  - Body text in dark mode drops to about zinc-400 rather than white.
  - Code blocks stay dark in both modes.

**Prev/next and feedback**
- Protocol:
  - A "Was this page helpful?" pill split by a 1px divider into Yes / No. It crossfades to a thank-you pill (300ms, 150ms delay).
  - Below it, Previous/Next small pill buttons with arrows, each with the page title underneath in 16px semibold.
  - Then a hairline and a small footer.
- Syntax: a definition list under a top hairline (48px above, 24px padding). Labels in display 14px medium; title plus arrow in 16px semibold grey; Next is right-aligned.

---

### 3. Changelog (Commit)

**Layout**
- At lg and up, the left panel is fixed and its right edge tracks the centred content (offset calculated from 50% − 38rem).
- Inner intro block: 384px wide, vertically centred, with a footer line at the bottom.
- The right column holds the entries: 512px max, 576px at lg. Gaps between entries are 80px, or 128px at sm and up.

**Timeline**
- A 6px-wide strip sits exactly on the seam. It is a repeating pattern of 1px horizontal dashes every 8px, like a ruler.
- **Each entry's height is rounded up to a multiple of 8px** (ResizeObserver plus padding), so entries always land on a tick.
- Each entry has a 14px horizontal tick joining the timeline, and a date label (10–11px, medium weight).
- At xl the date sits inside the dark panel next to the seam at white/50. Below xl it sits above the post in grey.

**Dates:** "Mon D, YYYY" format, UTC, short month.

**Entry anatomy:** screenshot (12px radius with a 1px inset ring overlay) → h2 title (display font, 20px semibold) → body → h3 with a small sparkle icon ("Improvements") → bullet list.

**Background effects**
- A radial glow in two stops (bright accent about 30% → deep blue about 9% → transparent) from the panel's inner edge.
- A 1px white hairline on the panel edge with overlay blending.
- A star field: stars fade in over 4s at random delays, then twinkle (opacity loops of 2–4s). Constellation lines draw themselves with stroke-dashoffset over 5s after a 2–5s delay, then fill at 2% white.

**Small details**
- Email input: transparent with a white/15 ring at rest. On focus the ring turns accent and a 4px outer glow appears at 15%.
- Icon links: 13px. On hover a background chip scales from 75% to 100% and fades in.
- Button: dark, with two overlays — a vertical white gradient at 10% and a 1px top inner highlight. Both strengthen slightly on hover.
- Theme toggle pinned top-right.

---

### 4. Course / ebook (Primer)

Section order: hero → introduction → sticky chapter nav → table of contents → testimonial interstitial → screencasts → testimonial interstitial → resources → free chapters → pricing → testimonial wall → author → footer.

- **Hero.** The book cover sits on a full-height accent panel extending off the left edge, with an 80px radius on the bottom-right corner only. Next to it: a short star-rated quote; the title in display extrabold (48→60px); a 24px grey subtitle; two buttons (buy, free sample). It is a 12-column grid with a 5/7 split.
- **Introduction.** A 32px bold statement, paragraphs at 18px with tight tracking, a checklist with large 32px check icons, and a closing text link.
- **Sticky section nav.**
  - Desktop: a 128px-tall translucent bar with blur, holding equal columns up to 240px each.
  - Each item shows a mono "01"-style CSS counter above its title.
  - Active item: 2px accent bottom border and a light tint, driven by scroll-spy.
  - Mobile: a popover list.
- **Table of contents.** Each part has a 24px bold heading, then a 16px-radius grey panel listing chapters as rows with dividers: chapter title on the left, page number in mono grey on the right.
- **Testimonial interstitials.** Full-width grey bands with a faded grid pattern; a 32px display quote, centred; avatar, name and role.
- **Screencasts.** Four-column grid of 176px-tall cards (16px radius) on coloured backgrounds, each with a glassy duration pill bottom-left. Titles carry a mono counter eyebrow.
- **Resources.** Three columns separated by vertical dividers.
- **Free chapters.** A full-bleed accent band with a 60px extrabold headline, an email form with a translucent input, and a geometric square pattern.
- **Pricing.**
  - Two tiers inside one big grey panel (48px radius on desktop).
  - The featured tier is a solid accent card with a grid pattern masked to fade downward.
  - The price is a small "$" (28px, muted) next to a 72px number.
  - CSS order puts the price visually first while the plan name stays first in the source.
- **Testimonial wall.** A three-column masonry of 32px-radius cards with a soft shadow and 5% ring. On mobile only the first few show, with a "read more" expander.
- **Author.** A circular portrait overlaps the panel top by 64px and floats right with `shape-outside: circle`, so the bio wraps around it. Headline pairs the name in accent with a greeting.
- **Section headings.** A pill with a 1px accent ring containing a mono number, a 1px divider and the label.
- **Type scale.** 16px body with 32px line-height, very airy; display sizes 56/64/72px.

---

### 5. SaaS marketing (Radiant, Salient, Pocket)

**Hero composition**
- Radiant:
  - Left-aligned and huge. Title 60px at 0.9 line-height → 96px → 128px at **0.8 line-height**, medium weight, tight tracking, balanced wrapping.
  - Lead at 20–24px, 75% ink, max 512px.
  - Two pills: solid dark, and a glassy translucent pill with an inner white glow.
  - An announcement chip sits in the navbar.
  - Vertical padding 128px→192px.
- Salient: centred. 48→72px display, one word highlighted with a scribble. Lead 18px, max 672px. Solid pill plus outline pill with a play icon. The logo cloud sits about 144–176px below.
- Pocket: split layout. Text in 7 of 12 columns; on the right, a phone mockup over a 1026px ring illustration, both masked to fade at the bottom. Logo row underneath.

**Backgrounds**
- Radiant: one brand gradient in inset rounded panels. The footer uses the same gradient under an 80% white veil, so it reads as pastel. The light-section run uses a white→grey-100 vertical wash. A dark inset panel has a dot texture.
- Salient: blurred photographic colour fields behind saturated bands.
- Pocket: thin grey concentric rings with gradient strokes, rotating slowly.
- Protocol home: a gradient masked by a radial fade from the top, overlaid with a −18° skewed grid of squares (a few filled) using overlay blending.

**Logo clouds:** Radiant shows a single row of 32–48px-tall logos. Salient groups logos into rows that reflow between breakpoints. Radiant's pricing page repeats the logo cloud.

**Bento / feature panels**
- Radiant: as described in §1, plus a dark variant (grey-800 cards on a grey-900 panel, white/15 rings). Fades cover the top or bottom of screenshot graphics. Text: mono eyebrow → 24px medium title → 14px grey description.
- Salient:
  - Tabbed showcase. The selected tab is a translucent white plate with a 1px ring, rounded only on the side that joins the panel. Screenshots are 12px-radius with a tinted large shadow.
  - Second showcase: icon tiles where inactive items sit at 75% opacity. The screenshot strip translates by −index×100% over 500ms ease-in-out, and off-screen items drop to 60% opacity.
- Pocket: on a dark section, a feature list whose selected item has a shared sliding background. A grid of bordered 16px-radius cards with 32px padding.

**Pricing**
- Radiant uses a **"bezel" card**: an outer 32px-radius frame with 8px padding, a faint inner glow and a 5% ring, holding a white 24px-radius card with 40px padding, a 2xl shadow and a 5% ring.
  - Price at 48px medium, with a two-line caption beside it.
  - Feature list with "+" glyphs; excluded features at 25% opacity.
  - A full comparison table follows: section rows on grey bands, 1px row rules, check/dash icons, and a mobile tier switcher menu.
- Salient: three tiers on a dark section. The featured tier is a solid accent card. **Big prices use light weight (300) with tight tracking.**
- Pocket: a Monthly/Annually segmented control. An accent-coloured copy of the control is clipped to half with clip-path, and switching animates the clip over 300ms, so the fill slides and the text inverts. Prices swap with a ±24px slide and fade over 300ms.

**Testimonials**
- Radiant:
  - Horizontal snap carousel that bleeds past the container while the first card aligns with it.
  - Cards 288/384px wide (9:16 → 3:4), 24px radius. Photo on top, black gradient from the bottom, 20px white quote.
  - **Hanging quotation marks:** the opening mark is pulled out by its own width so the text stays flush.
  - Name and role below a white/20 rule.
  - Cards partly off-screen fade toward 50% opacity via a spring.
  - Navigation dots are 10px; the track has a trailing spacer.
- Salient: three-column masonry of white 16px-radius cards with a large tinted shadow, a big pale quote glyph behind the text, and avatar on the right under a hairline.
- Pocket: vertical marquee (see §7).

**Footers**
- Radiant: CTA block (mono eyebrow, 30→48px heading), then a ruled grid sitemap. Column headings at 50% ink, links at full ink fading to 75% on hover. Copyright and social links on a bottom ruled row.
- Salient: centred logo and links, then a hairline row with social icons and copyright.
- Pocket: top border, logo with a one-line tagline, app-store badge.

**Motion:** covered in §7.

---

### 6. Typography

| Template | Fonts and source | Display treatment |
|---|---|---|
| Radiant | Switzer 400–700, Fontshare CDN | Headings 36→60px medium, tracking −0.05em; hero up to 128px/0.8, −0.025em; eyebrows mono 12px uppercase, tracking +0.1em |
| Salient | Inter + Lexend, Google via next/font | Display 48→72px medium, −0.025em; leads 18px also tight |
| Commit | Inter (Google) + Mona Sans variable (local woff2) | Hero 36px **light (300)** white on dark; h2 20px semibold |
| Protocol | System stack, no webfont | Small, functional: h1 24px bold |
| Syntax | Inter (Google) + Lexend (local woff2, ss01 on) | h1 30px tight; prose headings at **regular 400** |
| Primer | Inter (Google) + Cabinet Grotesk 500/700/800 (Fontshare CDN) | Extrabold 48–72px, tight |
| Keynote | Inter + DM Sans (Google) | Bold 48→72px, −0.05em |
| Pocket | Inter | 36px medium, tight |
| Spotlight | System stack | 36→48px bold, tight |
| Studio | Mona Sans variable via local @font-face (weight 200–900, width 75–125%) | Display at width 125, medium, 48→60px, balanced wrapping |
| Transmit | Satoshi 400/500/700 (Fontshare CDN) | Bold titles, mono metadata |

Patterns:
- Each template defines its own type scale with paired line-heights. Body is usually 16px with a 28–32px line, or 14px with 24px.
- Very large sizes use line-height 1 or less.
- A mono family is the second voice for eyebrows, dates, counters and paths.

---

### 7. Motion inventory

How subtle: S = barely noticed, M = noticeable, L = showpiece.

1. **State colour transitions** (links, icons, rings): Tailwind default 150ms ease. Everywhere. S.
2. **Overlay enter/leave** (Headless UI): fade plus scale 95→100%. Search: 300ms ease-out in, 200ms ease-in out. Menus and popovers: 150ms. Backdrops fade with a small blur. S.
3. **Hamburger→X morph** (Salient): the two icon paths crossfade with a scale of 90%. S.
4. **Shared-element highlights** (layoutId): Pocket's nav hover pill (150ms fade, delayed text-colour change on exit), Pocket's feature tab plate, Protocol's active-page bar and visible-section band. M.
5. **Scroll-linked chrome**:
   - Protocol: header opacity over 0–72px of scroll.
   - Syntax: header blur switches on after scrolling (500ms).
   - Spotlight: avatar scale and position driven by CSS variables written on scroll.
   - S–M.
6. **Scroll-linked filter** (Studio): images go grayscale→colour→grayscale as they cross the middle of the viewport (between 65% and 35% of the viewport). M.
7. **Scroll reveal** (Studio): opacity 0→1 and 24px rise over 0.5s, once, triggered 200px before the viewport bottom. Stagger 0.2s, or 0.12s for the faster variant. S.
8. **Animated numbers** (Radiant): spring with damping 30 and stiffness 100. Runs once when 50% in view. M.
9. **Line drawing**: Pocket's chart path (1s, on view) and Commit's constellations (5s). M.
10. **Twinkle** (Commit stars): random 2–4s opacity loops. S.
11. **Infinite rotation** (Pocket decorative rings): 4s and 6s linear, one reversed. Applied to very large, faint artwork, so it reads as S–M.
12. **Vertical marquee** (Pocket reviews):
    - Duration = column height × ms per pixel, so the speed is the same in every column.
    - Content is duplicated, with the copies aria-hidden; it scrolls by −50%.
    - 128px gradient fades at top and bottom.
    - Cards fade in over 0.5s with random 0–0.5s delays.
    - Starts only once 40% is in view.
    - M.
13. **Horizontal marquee paused until hover** (Radiant integrations card): 30–60s linear. Negative delays pre-spread the items so the track never looks empty. M, but only while hovered.
14. **Hover-triggered demo loops** (Radiant bento): key-press glow rings, logo wiggles (a few px and 3–7°), breathing rings (+10px), map pins dropping with a small bounce (0.25s, staggered), avatar pulses. Loops are 0.75s with a 1.25s pause. M.
15. **Carousels**: Salient's translate (500ms ease-in-out) with dimmed inactive slides; Radiant's native scroll-snap with spring-driven edge opacity. M.
16. **Directional screen swap** (Pocket phone): going forward, the new screen slides up from 100% on top; going back, the old one recedes to 80% scale, 40% opacity, 4px blur. 0.4s. The header crossfades over 0.3s after 0.3s. Debounced. L.
17. **Value swaps**: Pocket's price ±24px slide and fade (300ms); Pocket's clip-path segmented toggle (300ms); Protocol's copy-button label slide (6px, 300ms). S.
18. **Cursor-following spotlight** (Protocol resource cards): a 180px radial mask follows the mouse and reveals a gradient and pattern. Card shadow and ring strengthen on hover (300ms). M.
19. **Grid-cell flash** (Studio pattern): hovered cells flash 0→1→0 over 1s. M.
20. **Hover plates and zooms**:
    - Spotlight: a background plate scales 95→100% and fades in, and it extends 16–24px beyond the content.
    - Commit: a chip scales 75→100%.
    - Keynote: the photo zooms to 110% while the outline shrinks to 95% (300ms).
    - Studio: 105% image zoom, only when reduced motion is off.
    - S–M.
21. **3D flip-in of mobile nav links** (Radiant): rotateX −90°→0 over 0.3s, staggered 0.1s. M.
22. **Drawers and disclosure**:
    - Protocol: mobile nav slides in over 500ms ease-in-out; the current page's section list fades in after 0.1s and out over 0.15s.
    - Studio: the header grows into a full dark nav panel via layout animation, and full-bleed row hover bands fade in.
    - M.
23. **Crossfade swaps** (Protocol feedback widget): 300ms, delayed 150ms. S.
24. **Spinners**: shown in search only while results are slow. S.
25. **Theme switches**: transitions are deliberately turned off.

**Reduced motion:** only **Studio** handles it. Its scroll reveal fades in place without the rise, menu animations get duration 0, and hover zooms are limited to motion-safe. Radiant, Salient, Pocket (infinite spins and marquee), Commit (twinkle and drawing), Protocol and Keynote have no reduced-motion handling. perfectline-ui should handle it by default: no loops or marquees, and reveals as fade-only or instant.

---

### 8. Twelve lessons for a monochrome graphite system (sharp corners, light and dark)

1. **Hairlines come from alpha, not from a grey swatch.** Borders and rings are ink at 5%, 7.5% or 10% (white at 10–15% in dark mode), usually drawn inside the element so they don't change its size. They work on any surface. Make `--line-1/2/3` alpha tokens over the ink colour.
2. **Text hierarchy as an opacity ladder on one ink.** Radiant uses 100% / 75% / 50% / 25% for primary, secondary, labels and disabled. In dark mode, body text drops to mid-grey rather than white, and headings stay full white.
3. **In dark mode, shadows become rings and tints become neutral.** Light-mode elevation is a soft shadow. In dark mode the same element gets a 1px white/10 ring and no shadow. Status callouts in dark mode share one neutral surface, and only the icon or title colour carries the meaning (Syntax).
4. **Large type: medium weight, tight tracking, line-height under 1.** Use 500 weight, −0.025 to −0.05em tracking, and 0.8–1.0 line-height for hero sizes. Light weight (300) for large numbers. Balanced or pretty wrapping. Body text gets generous line-height (16/28, 14/24). Define size and line-height together as a pair in each token.
5. **A mono second voice.** Uppercase mono eyebrows with wide tracking, mono dates, "01" counters, paths and types. This gives a monochrome system texture without colour.
6. **Make the structure visible, and with sharp corners lean into it.** Examples:
   - Full-bleed doubled rulers with "+" crosshair marks at the corners (Radiant).
   - A dashed timeline whose entry heights snap to its 8px pitch (Commit).
   - A hairline with a short dark lead segment (Studio).
   - Inset section frames 8px from the viewport edge.

   These fit a square-cornered aesthetic better than rounded cards and still read as deliberate.
7. **Frames inside frames.** Screenshots and pricing cards sit in an outer frame: a faint hairline, 8px of padding, then the inner element with its own hairline and a deeper shadow. With square corners this becomes a crisp double rule. (On rounded templates the outer radius = inner radius + padding; with radius set to 0 this resolves on its own, and it still matters if a theme turns radius on.)
8. **Fade decoration out instead of cropping it.** Gradient masks fade background patterns, screenshot bottoms, marquee edges and glows. Patterns (dots, grids, skewed squares) stay at 2–5% alpha. No hard edges on anything decorative.
9. **Translucent chrome.** Sticky headers, floating navs and popovers use 75–95% surface opacity, a small backdrop blur, a 1px bottom hairline, and an opaque fallback when backdrop-filter is unsupported. Header opacity can increase over the first scroll.
10. **Motion is calm by default and has a reason.**
    - Interface changes: 150–300ms, with ease-out on enter and a shorter ease-in on exit.
    - Overlays: fade plus 95% scale.
    - Layout and showcase changes: 400–500ms.
    - Decorative loops only on hover or in view, and stopped under reduced motion.
    - No animation during theme switches.
    - In pure CSS, nearly all of this works with transitions, `@starting-style`, keyframes, `animation-play-state` and scroll-driven animations. Only shared-element sliding highlights need view transitions or anchor positioning.
11. **Rhythm and measure.**
    - Section padding: 80px mobile → 128px desktop.
    - Eyebrow → heading gap: 8px. Heading → content gap: 40–64px.
    - Text widths capped at 512–768px.
    - Docs: 14px body, 64px above h2, 40px above h3, 0 after any heading, 24px between blocks.
    - Consistent spacing makes even plain pages look designed.
12. **Small precision details are what make it look professional.**
    - **Button heights:** every variant has a 1px transparent border and vertical padding reduced by 1px, so solid, outline and ghost buttons are the same height.
    - **Hanging punctuation:** quotation marks hang outside the text block.
    - **Tap targets:** whole cards are clickable through an absolutely positioned link overlay, and small icons get a 48px hit area on touch devices.
    - **Hover:** data-hover styles avoid "sticky" hover on touch screens.
    - **Focus:** visible focus outline with a 2px offset.
    - **Screen readers:** sr-only labels, and aria-hidden duplicates in marquees.
    - **Hidden menus:** inert while closed.
    - **Anchors:** scroll-margin under the sticky header.
    - **Link underlines:** quiet at rest, stronger on hover.
    - **Code blocks:** dark in both themes.
    - **Search highlights:** underline plus ink colour instead of a yellow fill.

