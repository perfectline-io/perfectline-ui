---
name: perfectline-ui
description: Build or restyle web pages and UI with PerfectLine UI (@perfectline-io/ui), the pure-CSS design system with Graphite light, dark and dim themes, components, CSS charts and ready-made blocks for landing, pricing, dashboard, app, docs, course and shop pages. Use when a project uses @perfectline-io/ui or its classes (btn, card, section, page-head, docs-shell …), when someone asks for a page or component in the PerfectLine style, or when working on the perfectline-ui repo itself.
---

# Building with PerfectLine UI

PerfectLine UI is plain CSS: link one stylesheet and write its classes. Pages are assembled from ready-made blocks (whole page sections) and finished with components; your own CSS stays a few lines of layout glue. The package carries its own guide for agents, so you never need to browse its files.

## Start

1. **The package is installed** (`node_modules/@perfectline-io/ui/` exists): read `node_modules/@perfectline-io/ui/dist/AGENTS.md` once, whole. It has the page skeleton, the rules, page recipes and one line per component, block and JS helper. Don't open the CSS, the registry or block folders to learn the system; use the commands below.
2. **Not installed**: install it from npm (`bun add @perfectline-io/ui`, or `npm install @perfectline-io/ui`). Without a package.json (a single static page), run `bun init -y` first. Then step 1.
3. **Working on the perfectline-ui repo itself** (new components or blocks): its `AGENTS.md` and `blocks/README.md` rule; the clean-room rule there is absolute. This skill's references still apply to how things should look.

The same guide is linked here as `references/guide.md` (the current build of the repo), for when you plan a page before the package is in a project.

## Commands

Run as `npx pl-ui …` (or `./node_modules/.bin/pl-ui …`):

- `pl-ui show ID` prints a block's markup with a header (what it is, what it uses), or a component's docs page with examples. Icons print as `{{icon:NAME}}` to keep it short.
- `pl-ui search WORDS` finds components and blocks.
- `pl-ui icon --inline FILE…` swaps every `{{icon:NAME}}` in your files for its SVG (Lucide, or solid Phosphor as `ph-NAME`); `pl-ui icon --find WORD` lists icon names.
- `pl-ui check FILE…` prints nothing for a clean page; otherwise `file:line: problem` (unknown classes with a did-you-mean, colour values, missing stylesheet, unnamed icon buttons, images without alt, duplicate ids, icons not inlined). For the pages a bundler built (Vite, Astro, Next.js), whose stylesheet has another name: `pl-ui check --bundled $(find dist -name '*.html')`.
- `pl-ui theme` builds `styles/perfectline/theme.css` from `perfectline.config.json` (brand accent, fonts, corners) and checks contrast. `pl-ui show theming` explains the file.

## Workflow for a page

1. Pick the recipe for the page type in AGENTS.md ("Page recipes"): the block ids, in order.
2. Start from the skeleton in AGENTS.md (stylesheet link, the theme boot line, `theme.js`).
3. For each block: `pl-ui show ID`, paste the markup into the page, then rewrite every word, link, number and name for the product at hand. Keep the class names and the structure.
4. Fill gaps with components and layout classes (`section`, `contain`, `stack`, `cluster`, `auto-grid`, `split`, `tiles`, `page`, `page-head`). Read a component's examples with `pl-ui show NAME` before using it.
5. Write `{{icon:NAME}}` where an icon goes, then run `pl-ui icon --inline FILE`.
6. Run `pl-ui check FILE` and fix everything it prints.
7. Look at the page at 390px and at desktop width, in light and dark, if you have a browser or screenshot tool. Nothing may scroll sideways; nothing may be unreadable in dark.

Work page by page: build one, check it, commit it, then the next. Reading AGENTS.md once is enough for all of them.

## What makes it look right

Full notes: `references/principles.md`. The short version:

- **Structure over decoration.** Hairlines (translucent ink at 6–17%), not grey boxes; tiles separated by 1px gaps; double-rule frames around product pictures; corners are sharp by default. Decoration (grids, dots, glows) stays faint and fades out at its edges.
- **Hierarchy from greys and weight**, not from many sizes or colours: the type roles (`display`, `title`, `heading`, `subheading`, `lead`, `muted`, `subtle`, `eyebrow`, `eyebrow-mono`) cover it.
- **Accent is rare.** One highlight per block: an eyebrow, the featured plan, the current item, a link. Primary buttons are ink (`btn-primary`), one per view.
- **One rhythm.** Sections stack with one gap; app pages use `page` and `page-head`; docs use the `doc` layout and `prose`.
- **Dark is designed, not inverted.** Every block works in light, dark and dim; code blocks are always dark (`data-theme="dark"` on them); a dark band is `data-theme="dark"` on a section.
- **Mobile is designed.** Blocks already fold; don't add fixed widths. 16px inputs and 44px targets on touch come with the components.
- **Motion is quiet and optional**: entrances and reveals once, loops only for logo rows, all off under reduced motion.

## Writing the page

Full rules: `references/writing.md`. In short: copy for the actual product, specific and plain; sentence-case headings; real-looking numbers that add up (prices, counts, dates); no lorem ipsum, no "Acme", no buzzwords; no real company names or logos and no stock photos (product pictures are drawn UI in a `.window` or `.frame`, or a `.ph` placeholder).

## Don't

- Don't restyle components or override block CSS; pick another block or component instead.
- Don't write colour values (hex, `rgb()`, `hsl()`, `oklch()`, names); use `var(--color-…)` tokens. A brand colour goes in `perfectline.config.json`.
- Don't link per-block or per-component CSS next to the bundle; the bundle has it all.
- Don't hand-write SVG icons; use `{{icon:NAME}}` and `pl-ui icon --inline`.
- Don't copy layouts, markup or text from paid UI kits into a project built on this system.

## References

- `references/guide.md`: the package's AGENTS.md as of the repo's last build (skeleton, rules, recipes, every component and block). If the link is broken, run `bun run build` in `~/projects/perfectline-ui`.
- `references/principles.md`: the design principles behind the system.
- `references/writing.md`: how to write the words on a page.
