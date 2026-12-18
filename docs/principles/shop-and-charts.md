# Shop and charts: what the examples teach

Study notes written by a read-only agent on 2026-12-18 from the licensed examples in ~/ui-examples. Principles and measurements only, in our own words; nothing here is code from the examples.

## Study report: Tailwind Plus ecommerce-v4 (React) and daisyUI Charts 2.0.0

I read every subfolder of `/home/ethan/ui-examples/ecommerce-v4/react/`: 64 components in 14 categories and 30 page examples. For daisyUI Charts I read SKILL.md, chart-index.md, frameworks/shared.md, globals.css, all app components, the app lib helpers, and 13 chart detail files covering every chart type. I also tallied theming values across all 100 snippets.

Everything below is my own summary of principles and measurements. Tailwind steps are given in px (4px per step).

---

## 1. Shop patterns

### Global layout system
- **Container.** Lists and content are capped at about 672px wide on mobile and tablet, so single-column cards don't stretch. The cap widens to 1280px at desktop (1024px and up).
  - Side gutters are 16, 24 and 32px at the base, 640 and 1024 breakpoints.
  - Section padding is 64px going to 96px vertically. Marketing sections use 96 to 128px.
- **Product grids.** Columns go 1 → 2 at 640px → 3 or 4 at 1024px → 4 at 1280px.
  - Column gap is 24px, widening to 32px at 1280px.
  - Row gap is about 40px. It is larger than the column gap because the text sits under each image.
  - The bordered-grid variant starts at 2 columns, even on mobile.
- **Aspect ratios** (counted across the whole kit):
  - Square: 74 uses, the default for product images.
  - 2:1: category tiles and banners.
  - 3:2 and 5:2: feature images.
  - 2:3, 3:4, 4:5 and 7:8: tall fashion shots.
  - 4:3: wide cards.
  - Mobile often uses a fixed height (224 to 384px) and switches to a ratio at larger sizes.
- **Image placeholder.** Every image sits on a grey-100 or grey-200 background with object-fit cover, so loading or transparent images still look intentional.

### Product card (product lists, 11 variants)
- **Inline price:** name and colour on the left, price on the right, all 14px. The image is square on mobile and a fixed 320px tall on desktop.
- **CTA link:** the section heading has a "see all" link on the right. On mobile that link moves below the grid. Images use fixed heights of 224, 288 and 320px.
- **Swatches + horizontal scroll:** centred text. On mobile the row is a horizontal scroller of fixed 256px cards, and it becomes a 4-column grid on desktop. Colour dots are 16px with a 10% black hairline border, pinned to the card bottom.
- **Tall images:** a 3-column grid of 2:3 images. Name and price share one row, with an italic option note below.
- **Image overlay + add button:** the price sits on a bottom gradient (black to transparent at 50%) over a 288px image. A full-width grey "add to bag" button is below.
- **Simple:** name in 14px grey, price in 18px. Images change from square to 7:8 at 1280px.
- **Tall + CTA:** 3 columns with a bolder 16px name.
- **Border grid:** hairline cell borders with no gaps and centred text. It shows a 5-star row (20px stars) plus review count, with the price last at 16px.
- **Supporting text:** a short italic descriptor between name and price.
- **Inline price + hover reveal:** 4:3 image. On hover a frosted pill appears at the bottom of the image (75% white with blur).
- **Full-details card:** bordered card with a 3:4 image and 16px padding. The body includes a description, and the price is pushed to the bottom with flex so prices line up across a row.

Principles:
- The whole card is one link. A stretched overlay inside the title link gives one tab stop per card, named after the product.
- Hover feedback is only a drop to 75% image opacity: no lift, no shadow.
- The text stack is short, at most name, variant, rating and price. Price is the only darker or medium-weight line.

### Category previews (6)
- **Image tiles:** one tall square tile beside two short ones, with a gradient scrim and white text at the bottom left.
- **Three columns:** images change from 2:1 to square. A small grey label sits above a bold category name.
- **Background image + side panel:** one dark frosted panel (75% black with blur) holding a heading, text and an outlined white button.
- **Three columns + description:** images change from 3:2 to 5:6.
- **Scrolling cards:** 224×320px tiles with a centred bold label. They scroll sideways on mobile and become a 5-column grid at 1280px.
- **Split images:** two full-height halves, each with a 40% black overlay, label and white button.

Principle: category tiles use more contrast and darker scrims than product cards, because tiles are for browsing and product cards are for decisions.

### Product page (5 overview variants + 5 full pages)
- **Tiered images:** 12-column grid with info in 5 columns on the right and gallery in 7. The gallery's primary image spans 2×2, with smaller images beside it.
  - Info order: name and price on one line (20px), rating row, colour, size, add to cart, description, details list, then policy cards.
- **Gallery + accordion:** two equal columns. The main image is square with a 4-up row of 96px thumbnail tabs below. The selected thumbnail gets an offset ring in the brand colour.
  - Name 30px bold, price 30px regular, rating stars in the brand colour.
  - Add to cart (max 320px) sits next to a favourite icon button.
  - Accordions are divided by rules with a plus/minus icon. An open label turns the brand colour.
- **Split + featured details:** breadcrumb above the title. Price and rating sit on one line, separated by a vertical rule.
  - In-stock line with a green check.
  - Sizes are 2-up radio cards (title and description) with a check icon when selected.
  - Help link with an icon, plus a guarantee link under the CTA.
- **Image grid:** a desktop mosaic of one tall 3:4, two stacked 3:2 and one more 3:4 image. Below it, a 2/3 description area and a 1/3 purchase area, separated by a vertical rule.
- **Tabs:** 7-column grid, with a 4:3 image in 4 columns and info in 3. Two CTAs side by side: a filled primary and a tinted secondary.
  - Underline tabs below (2px border in the brand colour when selected) for reviews, FAQ and license.
  - Share icons.

Controls:
- Colour swatches are 32px circle radios. Selected shows a 2px outline offset 2px in the swatch's own colour.
- Size boxes sit in a 4-column grid (3 on mobile, 6 on wide), with 12px padding and uppercase labels.
  - Selected boxes fill with the brand colour.
  - Out-of-stock boxes are greyed and drop to 25% opacity.
  - A "size guide" link is right-aligned on the label row.
- The CTA is full width, 12px vertical padding, 16px medium text.
- Detail lists use disc bullets with lighter markers.
- Policy cards are a 2-up row of grey bordered boxes with icon, title and line.

Principles:
- The gallery gets the larger share of the width (7 of 12 or 4 of 7). The info column stays narrow, about 512px maximum.
- The purchase controls come before the long description. Details come later as an accordion, tabs or a list.
- Every option group has a small 14px medium label, with a helper link on the right.

### Quick view (4)
- All four use the same shell: a modal 672px wide at 768px and 896px at 1024px. Below 768px it fills the screen with no backdrop.
  - Layout is 12 columns: image 4 → 5 columns, info 8 → 7.
  - The close button is in the top-right corner.
  - Animation: fade plus 16px rise on mobile, scale from 95% on desktop. Enter is 300ms ease-out, exit 200ms ease-in.
- **Variants:**
  - 2:3 image with a medium title and a "view full details" link.
  - Larger bold title and price.
  - Square image with a large card-style size picker and stock line.
  - Colour picker plus description only.

Principle: a quick view is a reduced product page. It keeps the same option components and drops the gallery and the long details.

### Cart
- **Two-column page:** list takes 7 columns and summary 5.
  - Rows have 96 → 192px thumbnails, a small quantity select, a remove ×, and a stock line (green check or grey clock).
  - The summary is a grey panel. Shipping and tax rows have help icons, rows are separated by rules, and the total is at 16px.
- **Single column:** centred, 672px max. Subtotal, a note, checkout button, then a "continue shopping" link.
- **Extended summary:** 896px wide. The summary panel is indented to line up with the text column, not the image.
- **Drawer:** slides in from the right, 448px wide, over 500 to 700ms. Items have bordered 96px thumbnails. A footer holds the subtotal, a taxes note and the checkout button.
- **Dialog:** centred modal 768px wide, with the grey summary box at the bottom.
- **Popover:** drops from the cart icon, 320px wide on desktop and full width on mobile. Items have 64px thumbnails, with a checkout button and a "view cart" link.
- **Cart pages also add:** a 4-column policy grid with illustrations, or related products.

Principles:
- Totals always form a two-column definition list: label in grey on the left, value in dark medium weight on the right. Only the final total grows to 16px.
- The checkout button is always full width and always the only filled button.

### Checkout (5)
- **Single step + summary:** the page background is grey-50.
  - Form on the left: contact, shipping (2-column field grid), delivery method (2-up radio cards), payment type (inline radios), card fields (4-column grid, expiry spanning 3 and CVC 1).
  - On the right is a white card with a hairline border and an extra-small shadow: items, quantity select, trash icon, totals, and a confirm button at the bottom.
- **Mobile summary overlay:** split-screen background (white half and grey half, fixed). On mobile the summary turns into a fixed bottom bar that slides a panel up.
- **Multi-step:** an express-pay black button, then an "or" divider, then the active step's fields. Future steps appear below as collapsed, muted, disabled 18px rows.
- **Summary sidebar:** the summary is a separate full-height column on the right, 448px wide, with its own scroll and a sticky total footer.
  - It includes a discount-code input with an Apply button, and a removable discount pill.
  - On mobile it becomes a show/hide panel at the top.
- **Split with brand panel:** the summary sits on a dark brand-colour panel. The total is shown big (30px bold) at the top, and lists are divided by 10% white rules.

Principles:
- The form is never wider than 512px.
- Fields stack on mobile and split 2 or 3 columns from 640px.
- Every field has an autocomplete token.
- The summary always shows thumbnails, so the buyer can see what they're paying for.

### Order confirmation and detail (order-summaries, 4)
- **Split image:** half-bleed image on the left. On the right: a small brand-colour eyebrow above a 36 to 48px thank-you heading, then a tracking number, item list, totals, a 2-column address and payment block, and a right-aligned continue link.
- **Progress bars:** each product is a bordered panel on a 12-column grid (7 columns item, 5 address and updates).
  - Below it is an 8px rounded track with a 4-label step row, past steps in the brand colour.
  - The fill width is calculated so the bar ends in the middle of a step label.
  - The billing summary is a grey panel.
- **Large images + progress:** no panels, large square images, more vertical space.
- **Simple full detail:** 768px wide. Quantity and price are separated by a vertical rule. Addresses, payment and shipping method sit in 2-column grids, and the discount appears as a pill.

### Order history (4)
- **Invoice panels:** one bordered card per order. The header holds a definition list (number, date, total) with actions, which fold into a kebab menu on mobile.
  - Items have 80 → 160px thumbnails, a delivered line with a green check, and "view product | buy again" links.
- **Invoice table:** grey header strip per order, then a table (64px thumbnail, price, status, info link). Columns drop away on mobile, and the header row is screen-reader only there.
- **Invoice list:** grey header strip. Statuses are delivered, out for delivery or cancelled. Thumbnails go up to 208px.
- **Quick actions:** orders grouped under date headings. Each row has a 160px stack of buttons: a primary "buy again" and an outline secondary.

### Category filters (5) and category pages
- **Centred header + dropdowns:** a large centred title and description. The bar has sort on the left and filter popovers on the right, each with a count badge.
- **Dropdown filters:** left-aligned header. Popovers are separated by vertical rules.
  - Below them is a grey active-filters strip: label, a rule, then removable rounded pills with an ×.
- **Expandable panel:** the bar shows a filter-count toggle and "clear all", separated by a rule. It expands into a full-width panel with a 2×2 grid of checkbox groups. Sort stays on the right of the same row.
- **Inline actions + sidebar:** the title row holds sort, a grid-view icon and a filter icon (mobile only).
  - 4-column layout: a sidebar with category links, then plus/minus accordions, beside a 3-column product area.
- **Always-open sidebar:** fieldset groups separated by rules, in a 1/3 (1024px) or 1/4 (1280px) sidebar.
- **Mobile, every variant:** a "Filters" button opens a 320px drawer from the right with accordion groups.
- **Pagination:** 40px-tall bordered Previous and Next buttons at the edges. Page numbers sit in the middle, hidden on mobile. The current page has a brand ring, and gaps show an ellipsis.

Principles:
- Sort is always a separate menu from filters.
- Filters live in popovers or a sidebar on desktop and in a drawer on mobile.
- Active filters are always visible and removable.
- Checkboxes are 16px with a small radius and an indeterminate state.

### Store navigation (5) and footer
- Every variant has a 2-tier header:
  - A 40px utility bar: dark grey, or the brand colour for a centred announcement. It holds the currency select and account links.
  - A 64px main bar: logo, category flyouts, search, account, and cart icon with count.
- Flyout triggers are 14px medium text. When open they turn the brand colour with a 2px underline on the header's bottom edge.
- The mega-menu panel spans the full width under the header with 64px vertical padding. Its shadow is cast only from the lower half, so it doesn't shade the header.
- **Mega-menu variants:**
  - 4-column featured image grid.
  - Two text link-list columns with a promo bar.
  - 2 featured image cards plus a 3-column link list.
  - Tiered images with a frosted white caption plus link lists.
  - Double-column groups separated by top rules. In this variant the category row stays visible on mobile as a horizontal scroller.
- **Mobile menu:** a 320px left drawer. Equal-width tabs per top category, a 2-column featured image grid, link sections, account links and the currency select.
- **Storefront heroes:** the nav sits on top of the hero image with a 10% white frosted bar.
- **Footer:** sitemap columns, a newsletter form (input and button inline), and a copyright row above a hairline. Light and dark versions.

### Reviews (4)
- **Multi-column:** 12 columns, with author and date in a 4-column side column and rating, title and body on the right.
- **Summary chart:** the left 4 columns hold average stars, count and a distribution of 5 → 1 bars.
  - Bars are 12px rounded with a yellow fill on a grey track, and percentages in tabular numbers.
  - Below that is a prompt and an outline "write a review" button.
  - The right 7 columns list reviews with 48px avatars, bold names and italic body text.
- **Avatar column + separate text:** the author block sits on the left, text indented 64px.
- **Simple:** 40px avatar, name, date, stars and body, with dividers.

### Incentives (8), promo sections (8), product features (9)
- **Incentives:**
  - 3-, 4- or 2×2-column grids of illustrations (64px icons or 96px-tall art) with a 14px medium title and grey line.
  - Variants: a split header (text and an image), centred text, a rounded grey panel container, a slim perks bar of 3 cells split by vertical rules, and a single-line scrolling ribbon of icon and text.
- **Promo sections:**
  - Background image faded to white with testimonials below.
  - Full-bleed image under a 50% dark overlay, with centred white headline and white button.
  - Dark band with overlapping image-tile columns spilling out.
  - Contained image with a 75% overlay.
  - Hero whose three 4:5 tiles overlap into the white section below (extra-large shadow).
  - Offers strip of 3 divided cells above a split hero.
  - Text beside a staggered collage of 176×256px tiles.
  - Very tall full-bleed hero.
- **Product features:** 2-up 3:2 images, a fading hero with a definition grid (top-ruled), text beside a 2×2 image grid, alternating 5/7 columns with 5:2 images, half-bleed split image, tabbed feature panels, 4-up square images, and tiered images (1 large over 2 small).

---

## 2. Shop typography, colour and space
- **Type.** 14px text appears 1,324 times and medium weight 1,326 times. The UI is nearly all 14px medium for labels and names and 14px regular for secondary text.
  - Hierarchy comes from colour and size, not weight: only regular, medium and bold, with semibold rare.
  - Display sizes: page titles 30 to 36px bold with tight tracking, section headings 24px bold, heroes 36 to 60px.
- **Price.** Usually the same size as the name but darker and medium weight (grey-900 against grey-700 or grey-500 for the name).
  - On product pages the price grows to 20 to 30px, sometimes at normal weight, so it reads as a figure rather than a heading.
  - There are no sale prices, strikethroughs or red anywhere in the kit. Sale and discount styling is a gap we must design ourselves.
- **Colour roles:**
  - A single grey ramp: 900 for text and prices, 700 for names and nav, 500 for secondary, 400 for icons, 300 for empty stars and markers, 200 for borders and dividers, 100 and 50 for image placeholders and panels.
  - A single brand accent, used only for the primary CTA, links, selected options, active tab or underline, focus rings and progress fill.
  - Status colours: green for in stock or delivered, yellow for stars.
  - Dark surfaces (grey-900) only for the utility bar, footer and image overlays at 40 to 75%.
- **Images dominate.**
  - Images take the full card width, and the text under them is 2 to 4 short lines.
  - Category and promo blocks are full-bleed or half-bleed, with text on scrims.
  - Product pages give the gallery more than half the width.
- **Depth and corners.**
  - Shadows appear only on overlays (modals, drawers, menus) plus an extra-small shadow on bordered cards and buttons.
  - Corners are 6px for controls and 8px for images and cards, but nothing depends on rounding. The sharp-corner default will work as long as image placeholders and hairlines stay.
- **Whitespace.** 64 to 96px between sections, 40px between grid rows, 24 to 40px between option groups. Rules (grey-200 dividers) replace boxes for most grouping.
- **Motion.** Overlays enter in 200 to 300ms ease-out and leave in 150 to 200ms ease-in. Drawers slide in 500 to 700ms. Menus scale from 95% in 100ms.

---

## 3. daisyUI Charts

### Theming approach
- **Colours come straight from CSS variables.** Every colour in the chart configs is a CSS variable string (for example the theme's "base-content" ink), so the SVG resolves colours against the active theme and a theme switch needs no re-render.
  - Variable use across the 100 snippets: base-content 502 times, base-100 77, base-200 32, secondary 24, and primary, success and error once each.
- **Tints are derived with color-mix**, as base-content mixed with transparent:
  - 95% transparent: gridlines.
  - 90%: axis lines, ticks, radar webs and empty bar tracks.
  - 50%: the second series.
  - 30%, 70% and 20%: further pie series and gauge tracks.
- **Named shade variables.** Shades such as base-content-30/50/70 are defined with color-mix in oklab. The demo app sets them on the root element with injected JS.
  - **Pitfall:** the skill's snippets use these variables but never define them (only 1 of 100 has setup code).
  - In our system they belong in the stylesheet as tokens.
- **Heatmap scale.** A helper builds 10 equal steps, each colour-mixed in oklch between the ink and the page background at 10% to 100%. This gives a theme-safe neutral ramp.
- **Gaps between shapes.** Strokes in base-200 (the card colour) separate pie slices (1px) and heatmap cells (3px), and outline markers. The marks look cut out of the card.
- **Colour per series.** The kit is monochrome first:
  - 1 series: ink.
  - 2 series: ink plus 50% ink.
  - 3 or more: the theme's secondary as the single accent, the rest as ink shades.
  - Success and error are used only for semantic highlights, such as best and worst radar points.
  - It never uses a rainbow categorical palette.

### Grid, axis and labels
- **Y-axis** hidden in 56 of 61 configs. Axis borders and ticks hidden (32 of 32 explicit settings).
- **Gridlines** horizontal only at about 5% ink. A few are dashed (3px).
- **X labels** 12px, sometimes 10 to 11px, at 50% ink, regular weight.
- **Font** is the app font (Outfit) passed into the chart, so chart text matches the UI.
- **No toolbar, no zoom, no data labels** by default.

### Tooltip
- Custom HTML on the surface colour, with a 5 to 10% ink border, an extra-large shadow, the theme's box radius, 12px padding and 12px text.
- Content is an 8px colour dot, then "Series: **value**" with the value bold and thousand separators.
- Multi-series tooltips are shared (20 configs): one row per series, dot and name on the left, bold value on the right.
- The x-axis crosshair label uses a darker surface, no border, the field radius and a shadow.

### Legend
- The built-in legend is always off (all 77 legend settings disable it). Legends are HTML in the card.
- **Variants:**
  - Inline dot and 12px label rows.
  - Vertical stack in the header's right side.
  - Pill legends: surface background, 10% border, small radius.
  - List legends with values and percentages (muted).
  - Progress-bar legends.
  - Card legends.
  - Heatmap gradient bar (light to dark).
  - Named tiers, for example 4 levels at 10/35/75/100% ink.

### Chart card layout
- **Card:** base-200 at 80% opacity, 1px border at 10% ink, theme box radius, 28px padding going to 40px from 768px.
- **Header:**
  - Muted label (50% ink, semibold).
  - Big value (30px semibold).
  - Change badge: success at 10% as background with success-coloured 12px semibold text, small radius.
  - On the right, hidden on mobile: segmented period tabs (extra-small, on a darker surface at 80%), a 144px small select, or an action button.
- **Spacing and height:** 24px gap to the chart. Chart heights are 480px for full and card charts, 368 or 384px for compact ones, and about 150px for sparklines.
- **Optional footers:** a 3-column stats row split by vertical rules, metric-card grids, or ranked lists.

### Mark styling
- **Columns:** 50 to 55% width, 4 to 5px radius on the top end (or all round for horizontal bars), 2px transparent stroke between grouped columns.
- **Progress-style bars:** a 90%-transparent track behind each bar.
- **Lines:** 2 to 4px wide, smooth or monotone curves. Targets and forecasts are dashed. Markers are hidden except on a combo chart's line (4px, card-colour outline).
- **Areas:** gradient fill from 55% opacity to 0. Some line charts use a soft drop shadow.
- **Donut:** hole about 62%, total in the centre.
- **Gauge:** half circle with round caps, 70% hollow, 20% track.
- **Radar:** 25% fill, 2px stroke, 10% web.

### Chart types (index: 100 in total)
| Type | Count |
|---|---|
| Area | 15 |
| Bar (horizontal) | 10 |
| Column | 17 |
| Heatmap | 7 |
| Line | 15 |
| Mixed (combo) | 5 |
| Pie / donut | 12 |
| Radar | 6 |
| Radial (gauge and rings) | 13 |

### Dependencies and licensing
- **Dependencies:** apexcharts 6.10.0, react-apexcharts 2.1.1, daisyui 5.7.20 on tailwindcss 4.3.3, next 16.3.2, react 19.2.8, theme-change, lucide-react, prism-react-renderer, and the Outfit font.
- **daisyUI Charts license (from `/home/ethan/ui-examples/daisyui-charts@2.0.0/LICENSE`):**
  - It is valid only with a purchase receipt from daisyui.com.
  - It allows private and commercial use, modification and distribution.
  - It forbids reselling or giving away the same package.
  - It is sold as Solo and Team packages.
- **ApexCharts:** the same LICENSE file says ApexCharts has its own license. It describes ApexCharts as free for personal or educational use, or for commercial projects under $2M annual revenue. I did not open the ApexCharts license itself.
  - If perfectline-ui depends on ApexCharts, its customers inherit that revenue limit.
  - Better options: our own CSS/SVG chart primitives, or a theming adapter that sits on top of any chart library and doesn't ship it.

---

## 4. The 8 most important lessons
1. **Images carry the shop.** Use full-width images with fixed ratios (square by default, 3:4 or 2:3 for tall products) on a neutral placeholder colour. Keep card text to 2 to 4 short lines, and give hover feedback only as an opacity change.
2. **One accent, many greys.** Use the brand colour only for the primary CTA, links, selected state, focus and progress. Build hierarchy from the grey ramp and 14px medium or regular text. Price is set apart by darkness and weight, not by colour. Sale pricing needs a design of our own.
3. **Each product card is one link.** A stretched title link gives one tab stop per card. Label every option group, use real radios for swatches and sizes with a visible outline when selected, and show disabled options at low opacity.
4. **Purchase path order.** Gallery wide, info narrow. Name, price and rating, then options, then a full-width CTA, then the details as an accordion, tabs or list, then policy cards. Quick view, cart and checkout reuse the same option and summary parts.
5. **Summaries are always two-column definition lists.** Grey labels, dark values, rules between rows, only the total enlarged, with thumbnails beside the items. On mobile, the checkout summary folds into a collapsible top panel or a bottom sheet.
6. **Filters and navigation follow one rule:** desktop uses popovers, a sidebar or a mega menu; mobile uses a drawer of accordions. Sort is separate from filters, and active filters are shown as removable pills. The header has 2 tiers (40px utility bar and 64px main bar), and the mega-menu shadow falls only below the panel.
7. **Charts are monochrome first and tied to tokens.** Every chart colour is a theme variable or a color-mix of it: ink, then 50% ink, then one accent for a third series, with semantic colours only for meaning. Define the shade tokens in CSS. Use the card colour as the stroke that separates marks, and build heatmap steps by mixing ink with the background.
8. **Take chart clutter out by default.** No y-axis, axis lines or ticks; horizontal gridlines at about 5% ink; 11 to 12px labels at 50% ink in the UI font; HTML legends in place of the library legend; tooltips styled as small surface cards with dot, name and bold value. Each chart sits in a consistent card: muted label, big value, change badge, optional period control, and a fixed chart height (480, 384 or 150px).

