# Marketing sections: what the examples teach

Study notes written by a read-only agent on 2026-12-18 from the licensed examples in ~/ui-examples. Principles and measurements only, in our own words; nothing here is code from the examples.

I read every subfolder of /home/ethan/ui-examples/marketing-v4/react/: all 12 heroes, all 3 bento grids, and nearly every file in the sections, elements, feedback and page-examples folders. I also counted utility usage across the 180 files. Everything below is my own description. It is Tailwind v4 (inset-ring, size/line-height shorthand, 4xl radius). Sizes are in px.

## 1. Layout system

- **Container:** one width everywhere, 1280px (max-w-7xl), centred.
- **Text blocks inside it:**
  - 672px (2xl) is the default for an intro: eyebrow, heading and lead.
  - 896px (4xl) for pricing intros and the FAQ accordion.
  - 768px (3xl) for a long-form article.
  - 512–576px for split-hero text and for leads under centred headings.
- **Side padding:** 24px on mobile and tablet, 32px from 1024px up. Dark or tinted panels have no side gutter on mobile: they run full width with square corners. From 640px they sit inside a 24px gutter and get rounded.
- **Section padding (standalone blocks):** 96px top and bottom on mobile, 128px from 640px. This is by far the most common pair.
  - Compact blocks (newsletter, some FAQs, background-image testimonial): 64/96/128.
  - Centred heroes: 128 → 192 → 224.
  - Split heroes: a small 40px top (logo sits there), 96–128 bottom, 160 both at 1024px.
- **Section rhythm on full pages:** blocks are not each padded. They are stacked with a top margin of 128px on mobile and 224px from 640px (landing and pricing pages), or 160–192px (about pages).
- **Inside a section:** intro to content is 64px, then 80px at 640px, then 96px at 1024px.
  - Eyebrow to heading: 8px. Heading to lead: 24px (32px in heroes). Lead to buttons: 40px. Between the two buttons: 24px.
- **Grids:**
  - 1 column, then 2 at 640px, then 3 at 1024px. Gaps are 32px across and 64px down (40px for tighter lists).
  - Asymmetric splits: 12 columns split 5/7 (FAQ) or 7/5 (newsletter); 5 columns split 2/3 (offset features).
  - Bento: a 6-column grid with spans 4+2 / 2+4 or 3+3 / 2+2+2, or 3 columns with cards spanning 2 rows. Gap 16px.
- **Separating sections:** mostly nothing but whitespace on one page colour.
  - Background shifts are rare and deliberate: a very light grey band (bento, comparison tables), a dark rounded panel (CTA, newsletter, testimonial, feature), a brand-colour band, or a dark band that the next content overlaps.
  - 1px hairlines are used only for structure: above the footer's bottom bar, above blog lists, as left borders on stats, and between FAQ rows.

## 2. Typography

- **Weights:** semibold does almost all emphasis (~900 uses). Medium is used about 76 times, mostly hero leads and bento titles. Bold appears 11 times, for stat numbers and headings inside prose. Body text is regular. There is no uppercase eyebrow; wide letter-spacing appears once.
- **Eyebrow:** 16px on a 28px line, semibold, accent colour. Small card labels are 14px on a 16px line, semibold, in a muted grey or the accent.
- **Display / h1 (heroes, page headers, 404):** 48px on mobile, 72px from 640px. Semibold, tight tracking, line height about 1.
  - Balanced wrapping when centred, "pretty" wrapping when left-aligned.
- **Section h2:** 36 → 48px, semibold, tight. Pricing intros go larger (48 → 60). Smaller blocks (FAQ offset, newsletter, CTA on a dark panel) use 30 → 36.
- **h3 / card title:** 18px medium or semibold, tight (bento, team). In feature and FAQ lists, 16px on a 28px line, semibold.
- **Lead:**
  - Hero: 18 → 20px on a 32px line, medium weight, mid grey (gray-500/600).
  - Section: 18px on a 32px line, regular, gray-600/700.
  - Article intro: 20px on a 32px line.
- **Body:** 16px on a 28px line in grey. Card and list body: 14px on a 24px line. Meta (dates, category chips): 12px. Badges: 12px on a 20px line.
- **Numbers:** stats are 30–48px semibold and tight. The value is placed above its label visually while staying second in the markup. Prices are 36–48px semibold with a small 14px semibold "/month" aligned on the baseline.
- **Quotes:** 20 → 24px semibold for a hero quote; 18px for side-by-side quotes; 14px in grid cards.
- **Wrapping:** balanced wrapping about 68 times on headings; "pretty" wrapping about 141 times on headings and leads. Blog excerpts are clamped to 3 lines.

## 3. Colour usage (roles)

- **Text greys, light theme:**
  - Ink (900, sometimes 950) for headings, labels and nav.
  - Strong body (700) for some leads.
  - Body (600), the main reading colour.
  - Muted (500) for hero leads, dates and units.
  - Faint (400) for icons, chevrons and placeholders.
- **Text greys, dark theme:** ink becomes white. Strong body becomes 300. Body becomes 400. Faint becomes 500. So there are four to five steps, mapped one-to-one between themes.
- **Lines:** mostly alpha-based, not solid.
  - Light: the default hairline is near-black at 10%. Near-black at 5% for the softest dividers and image edges. Solid 200/100 greys occasionally. Input borders are a stronger solid grey (300).
  - Dark: white at 10% is the default, white at 5% for subtle, white at 15–20% for edges that need to show (bento cards, device frames).
- **Backgrounds:**
  - Light: white page; grey 50 for tint panels and tiles; grey 100 for team cards; near-black panels for contrast; grey 400 at 5% for translucent tiles.
  - Dark: grey 900 page; grey 800 for raised cards; grey 800 at 50% for subtle cards; white at 5% for tiles; white at 2.5% for frames.
- **Accent (one hue):**
  - Uses: eyebrows, the primary button, 20px list icons and check marks, 40px solid icon tiles, the "Learn more →" link inside cards, focus rings, the "most popular" badge (accent at 10% fill), and the featured tier's 2px ring.
  - Never used for headings or body text. Large accent areas appear only in the explicit "on brand" variants and in the screenshot/code panels.
  - In dark mode the accent goes one step lighter (fills 600 → 500, text 600 → 400). Hover always goes one more step lighter.
- **Dark-mode rules:**
  - About 85 shadows are switched off. They are replaced by a 1px inner ring of white at 10%, laid over the panel with a pseudo-element so the edge stays sharp.
  - Secondary buttons become white at 10% with a white-at-5% inner ring.
  - Gradient decorations drop from about 30% to about 20% opacity.
  - Background photos are shown at 10% opacity in light mode and at full strength, pre-darkened, in dark mode.
  - Screenshots and illustrations ship as separate light and dark images.
- **Opacity tricks:**
  - Alpha borders so lines work over tints and gradients.
  - Translucent cards (white at 60–75% in light, white at 3% in dark), with a 4px backdrop blur over photos.
  - Desaturated photo plus a 90% dark multiply overlay for duotone.
  - Fade-to-page gradients that dissolve the bottom of screenshots and heroes.
  - Logo rows at 60% opacity on dark.

## 4. Surfaces

- **Edges:** a 1px ring (box-shadow) is the main edge for screenshots, cards and panels. Photos get a 1px outline drawn inside the image at black 5% / white 10%, so light photos do not bleed into the page. Real borders are kept for dividers and structure.
- **Rings over images:** often a separate overlay element is placed on top of the image, because a ring on the image itself gets hidden by the picture.
- **Shadows:** 1px-ish on buttons; small with a 5% outline on bento cards; large on flyouts, testimonial cards and cookie notices; extra large on screenshots; the largest on hero screenshots, dark CTA panels and the featured price tier.
- **Radius per element:**

| Radius | Elements |
|---|---|
| 6px | Buttons, inputs, hero screenshots |
| 8px | Icon tiles, menu rows, comparison-table "cards" |
| 12px | Feature screenshots, image tiles, small menus, floating banners |
| 16px | Photos, testimonial / blog / contact / stat cards |
| 24px | Big panels (CTA, newsletter, pricing tiers, flyout panels) |
| 32px | Outer corners of bento grids |
| Full | Badges, announcement chips, toggles, category chips, avatars |

- **Bento corners:** each card has small 8px corners, but the corners on the outside of the whole grid get 32px, so the grid reads as one shape. The clipping layer adds 1px to the radius so its curve matches the outline.
- **Nested frames are concentric:** a screenshot frame has 8 → 16px padding and 12 → 16px outer radius around a 6px inner image. One pricing variant uses a double bezel: a translucent outer frame with a faint inner highlight, around an inner white card.
- **Image treatment:**
  - A placeholder background (grey 50/100, or near-black at 5%) shows while loading.
  - Fixed aspect ratios with cover cropping (3:2, 2:1, 16:9, 4:5, 2:3, 6:5, 7:5, 4:3, 5:2, square).
  - Avatars are round with a placeholder fill.
  - The phone mockup is a drawn SVG frame with a drop shadow.

## 5. Buttons and links in marketing

- **Primary:** 14px semibold, 10px × 14px padding (about 40px tall), 6px radius, tiny shadow. Hover is one shade lighter. Focus is a 2px outline 2px away, in the accent.
- **Compact:** 8px × 12px with a 24px line (header "Sign up", full-width pricing buttons).
- **Secondary:** white fill, ink text, 1px inner grey ring, grey-50 on hover. Or the "accent outline" kind: no fill, accent text, light accent inner ring that darkens on hover.
- **On dark panels:** the primary flips to a white fill with ink text. On brand backgrounds: white fill with accent text.
- **Text link:** 14px semibold in ink, followed by a space and an arrow (→) hidden from screen readers. Hover is none, a grey step, or 80% opacity. Inside cards the link is accent-coloured.
- **Pairing:** almost always one filled button plus one arrow link, 24px apart. Two filled buttons are rare.
- **Header:** a "Log in →" text link, optionally with a compact "Sign up" button.
- **Pills:** the announcement pill is a 1px 10% ring, round, 4px × 12px, with the whole pill clickable through a stretched link. Banner buttons are round pills.

## 6. Block inventory

**Heroes**
- **Simple centred:** pill, display, lead, button and link; blurred gradient shapes top and bottom; navbar floats over the hero.
- **Split with screenshot:** logo and "new" badge on the left; a huge screenshot runs off the right edge; corner grid pattern.
- **Split with bordered screenshot:** the same, with the screenshot in a translucent padded frame.
- **Split with code example:** an accent panel with a light diagonal stripe holds a dark editor window with tabs; a diagonal white plane sits behind it.
- **Centred with background image:** a faint photo plus the gradient shapes.
- **With bordered app screenshot:** centred text, then a wide framed screenshot below.
- **With app screenshot:** the same, without the frame.
- **With phone mockup:** text on the left with a split "hiring" pill; an SVG phone on the right.
- **Split with image:** 7/5 columns; at 1280px the photo fills the right half edge to edge.
- **Angled image:** a white wedge overlaps the photo to make a diagonal edge.
- **Image tiles:** three columns of 2:3 photos staggered vertically, with a circular-masked grid behind.
- **Offset image:** the heading runs full width; lead on the left; a tall image dropped lower on the right; diagonal plane behind.
- Why they look professional:
  - One very large headline with a muted, medium-weight lead and a single primary action.
  - A small pill offers a secondary entry point without competing with the button.
  - Decoration sits behind everything and fades out.
  - Very tall vertical padding.

**Bento grids (3)**
- **Three columns:** the two outer cards span 2 rows (phone mockup, code editor); two cards stacked in the middle; centred intro; light grey band.
- **Six columns, 4+2 / 2+4:** each card has a 320px image on top, then a muted label, title and body.
- **Six columns, 3+3 / 2+2+2:** accent labels, on a white background.
- Why they look professional:
  - Large outer corners and small inner ones make the grid read as one shape.
  - The illustration runs flush to the card edges while the text is padded (32 → 40px).
  - A 5% outline plus a small shadow in light; a white 15% outline in dark.
  - Separate light and dark images.

**Feature sections (15)**
- **With product screenshot:** text and icon list on the left, oversized screenshot bleeding right. (The "screenshot on left" version mirrors it.)
- **Large screenshot:** the screenshot is cropped at the bottom and fades into the page, with a 3-column list underneath.
- **Large bordered screenshot:** a heading only, then a framed screenshot wider than the content column.
- **Three columns, small icons:** icon inline with the title, plus an accent "Learn more" link.
- **Three columns, large icons:** a 40px solid icon tile above each title.
- **Contained in panel:** a dark rounded panel with the screenshot spanning rows and a list split off by a hairline.
- **Screenshot panel:** a screenshot clipped inside an accent panel with a diagonal stripe.
- **Code example panel:** the same idea, with an editor window.
- **With testimonial:** a button plus a quote with a left border.
- **Offset 2×2:** heading in 2 columns, icon tiles in 3.
- **Offset checklist:** 2-column list with check marks.
- **Simple, text only:** title and body per item.
- **Centred 2×2:** icon tile hanging to the left of each item.
- **Simple 3×2:** small inline icons.
- Why they look professional:
  - The eyebrow / heading / lead intro is reused everywhere.
  - Feature names run into their description in bold.
  - Icon size follows a strict scale: 20px inline, or a 40px tile with a 24px glyph.
  - Screenshots are deliberately oversized and cropped.

**CTA (11)**
- Dark panel with a glow and a screenshot peeking out; simple stacked; centred on dark panel; simple centred; centred with a light glow.
- Full-width brand band; justified (heading on the left, buttons on the right); justified on a light brand tint.
- Split with a duotone image; a translucent card with a photo and a benefits checklist; image tiles.
- Why they look professional:
  - The heading is 36 → 48px and balanced, with at most one short paragraph.
  - Panels round only from 640px up.
  - The primary button inverts colour on dark and brand backgrounds.

**Pricing (12)**
- **Two tiers, emphasised:** the featured tier is raised with a heavy shadow; the plain one is translucent and joined to it (shared corners squared off).
- **Three tiers with logos and comparison:** double-bezel cards over a dark radial gradient, a dimmed logo row, a grouped comparison table, and tabs on mobile.
- **Two tiers with extra tier:** a dark band with a glow; the cards overlap the band's edge; a full-width "discounted" row below.
- **Single price:** a wide card with "what's included" and a hairline rule, plus an inset grey price box.
- **Three tiers, joined:** the popular tier is taller and the other two drop 32px.
- **Three tiers with dividers:** no cards, only vertical hairlines.
- **With toggle:** a dark-filled featured tier, or a 2px accent ring plus a badge. There is a four-tier toggle version (1 → 2 → 4 columns).
- **Comparison table:** the highlighted column is a tinted shape with rounded top corners behind the table; stacked lists on mobile.
- **Dark band into light comparison:** the featured card is white; the other cards are transparent on the dark band.
- Why they look professional:
  - A big price with a small unit on the baseline.
  - 14px checklists with the 20px check centred on a 24px line so it lines up with the first line of text.
  - Exactly one tier is highlighted.
  - The monthly/annual toggle is a 12px segmented pill.

**Testimonials (8)**
- **Simple centred:** logo, 20 → 24px quote, avatar, then name · role.
- **Large avatar:** a 288px portrait with an outlined quote mark behind the text.
- **Overlapping image:** a portrait that breaks out of a dark band.
- **Background image:** a dark panel over a duotone photo.
- **Side by side:** two quotes separated by a hairline (vertical, or horizontal on mobile).
- **Star rating:** 5 accent stars above the quote.
- **Grid:** a wide featured card in the centre with masonry columns around it.
- **Subtle grid:** a 1/2/3-column masonry of flat grey cards.
- Why they look professional: the quote is the biggest text; the name is semibold and the role muted; avatars are 40–56px.

**Logo clouds (6)**
- Heading plus 5 logos; with a CTA pill below; left-aligned; split (copy and buttons left, 2-column logos right); logos only; tile grid with 2px gaps that read as hairlines.
- Why they look professional:
  - Logos capped at 48px tall and kept in one grey.
  - Mobile uses a 4-column grid with each logo spanning 2, and offsets to centre a leftover logo.
  - The heading is a quiet 18px semibold.

**Stats (8)**
- Simple centred 3-up; tile grid; over a background image with left-border separators; split with an image; timeline (dot plus a line running to the screen edge); stepped cards (grey, dark, accent, increasing in height, aligned to the bottom); two columns of prose plus stats; description plus a stacked stat column.
- Why they look professional: the value is placed above its label; a left hairline with 24px padding separates stats; labels are small and muted.

**FAQ (7)**
- Offset 5/7 with a support link; centred accordion with plus/minus icons; side-by-side rows with dividers; 3-column; 3-column with a centred intro; 2-column; 2-column with a centred intro.
- Why they look professional: question and answer are the same size, separated only by weight and colour; rows are 24–32px apart with the first and last trimmed.

**Newsletter (6)**
- Side by side with two detail items (icon in a small ringed box); simple side by side; on brand; stacked; centred dark card; side by side on a dark card.
- Why they look professional:
  - The input shrinks and the button never wraps.
  - Input text is 16px on mobile (avoids iOS zoom) and 14px from 640px.
  - A privacy line sits underneath.

**Team (9)**
- 64px avatars beside the intro; 3:2 photos in 3 columns with social links; 96px round photos in 2 → 6 columns; grey cards with large round photos; image plus bio in 2 columns; 4:5 photos in a divided list; 4:5 photos in 2 columns; 224px round photos; 14:13 photos in 4 columns with location.
- Why they look professional: photo edges use a 5% inner outline; the role is muted (accent in the compact variant); social icons are 20px in grey 400.

**Contact (7)**
- Centred form (two-column fields, phone input with a country prefix, toggle switch, full-width submit); a label column beside grey cards of emails and addresses; split with a grid-pattern info panel; four offices (accent left border on the title, grey border continuing); centred list of three channels with icon tiles; form plus testimonial; image half plus a budget radio group.
- Why they look professional:
  - 14px semibold labels, 10px above the field.
  - Fields have 8 × 14px padding and a 1px inner outline. On focus it becomes a 2px accent outline with no layout shift.
  - 24px between rows, 32px between columns.

**Blog (7)**
- Three columns of text with a top hairline; three columns with images; image cards with a dark gradient rising from the bottom; single column; single column with images; featured post plus a divided list; photo plus job openings list.
- Why they look professional: the whole card is clickable through a stretched link while category and author stay separately clickable; hover only changes the title colour.

**Content sections (7)**
- Sticky screenshot beside long text; testimonial with a left accent border in 7/5; 2×2 staggered image tiles plus figures with dotted dividers; two-column prose plus a fading screenshot; dark photo quote card plus stats; split image; centred 768px article with lists, quote and captioned figure.

**Page headers (8)**
- Simple, centred, and eyebrow versions; versions with a background image plus gradient shapes; with links and stats; with translucent blurred cards.

**Navbars (11)**
- Layout: a logo zone that grows, links centred with 48px gaps, and a login zone that grows. The two equal growing sides keep the links truly centred.
- Variants: constrained or full width; on brand; with a CTA button; stacked flyout; full-width flyout; multiple flyouts; icons in the mobile menu; left-aligned; right-aligned; centred logo.
- Details: 24px padding, 32px logo, 14px semibold links. Small icons get bigger click areas through padding cancelled by negative margins.

**Flyout menus (7)**
- Stacked with footer actions; full-width two columns plus recent posts; stacked with a recent-posts footer; full-width 4 columns; simple with descriptions; two-column with an "enterprise" footer; plain 224px list.
- Details: 24px panel radius (12px for small), large shadow plus a 5% outline. Rows get a grey hover with 8px radius. The 44px icon tile turns white on hover and its icon turns accent. Footer actions sit on grey, separated by hairlines.

**Banners (13)**
- Bars: with a button, on dark, on brand, with a glow, with a link, left-aligned, fixed bottom, floating (rounded from 640px), floating centred.
- Privacy notices: right, centred or left (576px white card), or a full-width bar.
- Details: 10px vertical padding, 14px text; bold lead-in · dot · message · arrow. A grow-spacer keeps the text centred against the dismiss button.

**Footers (7)**
- With company mission (logo, tagline and socials take a third; 4 link groups in a nested 2×2); with a CTA on top; simple 4-column; with a newsletter column; with a newsletter row below; simple centred; one row with socials.
- Details: 14px semibold headings, 14px grey links, 16px between links. A bottom bar under a hairline. Padding 64 → 96 → 128 on top, 32 at the bottom.

**404 (5)**
- Centred (accent "404" eyebrow plus display); split with an image column and a footer strip; with popular-page rows (icon tile plus chevron); over a background image with white text; left-aligned with navbar and footer.

**Page examples**
- Landing pages: hero → logo cloud → features → (screenshot features / dark testimonial / dark feature panel) → stats or pricing → FAQ → CTA → footer.
- About pages: hero (tiles or offset image) → mission → a full-width 5:2 image (rounded only at 1280px) → values → logos → team → blog. A timeline overlaps the bottom of the hero.
- Pricing pages: tiers → logos → testimonial → FAQ.
- Why they look professional: generous margins (128 → 224px), only 1–2 colour shifts per page, and every block in the same 1280px column.

## 7. Decoration

- **Blurred gradient shapes:** an irregular polygon cut-out filled with a two-colour linear gradient (pink→violet or sky→indigo). It is blurred by about 64px at 20–30% opacity, sits behind content, partly off-screen, and is clipped by the section. Usually two per hero, one high and one low.
- **Radial glow on dark panels:** a 1024px circle with a violet→magenta radial gradient at 70%, faded out by a radial mask.
- **Grid pattern:** 200px square cells, 1px lines in the hairline grey, with a few cells filled very light. A radial mask fades it from one corner or a circle, so only a corner shows.
- **Diagonal plane:** a white plane skewed 30° with a faint accent-tinted shadow and edge.
- **Tints and fades:** a faint accent tint at the top; a 96–128px fade back to the page colour at the bottom.
- Overall the decoration stays subtle. It never sits behind body text at full strength.

## 8. Motion and interaction

- **Very little motion.**
  - Flyouts open over 200ms ease-out, sliding 4px and fading in from transparent; they close over 150ms ease-in.
  - Toggle switch: 200ms colour and slide.
  - Chevron rotates 180° in the mobile accordion.
  - No keyframes, no scroll effects.
- **Hover is colour-only:** buttons go one shade lighter; links shift a grey or accent step, or drop to 80% opacity; rows get a grey 50 (dark: white 5%) background; the pill ring goes from 10% to 20%. No hover transforms.
- **Focus:** a 2px outline only on keyboard focus, 2px offset, in the accent (white on dark panels). Inputs swap the 1px inner outline for a 2px inner accent outline. Dismiss buttons place the outline inside.

## 9. Responsive behaviour

- **Breakpoints:** 640 / 768 / 1024 / 1280px. Type scales up at 640px; layouts usually change at 1024px.
- **Text width below 1024px:** blocks are capped at 672px and centred, then released at 1024px. Tablets get a readable centred column instead of stretched text.
- **Bento:** a single column below 1024px. The large corners move to the top of the first card and the bottom of the last; cards are reordered; tall cards keep a 480px minimum height.
- **Screenshots:** fixed widths larger than the screen (768–912px), cropped by the section on small screens.
- **Split layouts:** stack with media after the text; pills hide on mobile.
- **Comparison tables:** become tabs or stacked per-tier lists.
- **Logo grids:** 2 per row, then 3, then 5.
- **Mobile nav:** a full-height slide-over, 384px wide with a ring from 640px. 16px semibold rows; flyouts become accordions.

## 10. Ten lessons for why it looks professional

1. **One measure system:** 1280px container, 672px text blocks, 24/32px gutters, 96/128px sections, and a fixed 8 / 24 / 40 / 64px spacing ladder inside blocks.
2. **Narrow type scale:** 48/72 display, 36/48 heading, 18–20 lead, 16/28 body, 14/24 UI. Nearly everything is semibold or regular, with tight tracking only on large text.
3. **Hierarchy comes from four grey roles,** not from many sizes or colours.
4. **Alpha-based hairlines** (10% ink in light, 10% white in dark) look right over tints, gradients and photos.
5. **The accent is used sparingly:** eyebrow, primary button, small icons, focus. One highlight per block.
6. **Dark mode is designed, not inverted:** shadows become inner white rings, the accent goes a step lighter, decoration is dimmed, and images have their own dark versions.
7. **Rings and inner outlines frame imagery:** placeholder fills, a 1px inner edge, and concentric radii in nested frames.
8. **Oversized, cropped, faded media** (screenshots running off the edge) make the page feel bigger than its container.
9. **Decoration is masked and behind:** blurred gradient shapes, corner-faded grids, opacity at most 30%.
10. **Interaction is calm and accessible:** colour-only hovers, keyboard-only focus rings, stretched links, screen-reader labels, and 16px mobile inputs.

One note for our defaults: since perfectline-ui is Sharp, the radius ranking above (6 / 8 / 16 / 24 / 32px, concentric nesting, the bento outer/inner corner trick) needs a sharp replacement. In the examples, hairline gaps (the 2px-gap tile grids) and outlines do the same job without rounding.

