/**
 * The homepage's showcase: real components from the package, then a few blocks in the scaled frames the gallery
 * uses. Everything follows the theme, accent and corners switches because nothing here is a picture.
 */
import { readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { esc } from "./render.ts";

const COMPONENTS = resolve(import.meta.dir, "../../site/showcase.html");
const BLOCKS = ["hero-split-window", "shell-sidebar", "pricing-three-tiers", "product-grid-quick-add"];

interface ShowcaseBlock {
  id: string;
  path: string;
  title: string;
}

export function homeShowcase(blocks: ShowcaseBlock[]): string {
  const thumbs = BLOCKS.map((id) => {
    const b = blocks.find((x) => x.id === id);
    if (!b) throw new Error(`showcase: no block called ${id}`);
    return `<a class="card card-link site-thumb-card" href="${b.path}"><span class="site-thumb" inert><iframe src="${join(b.path, "frame.html")}" title="${esc(b.title)}" loading="lazy" tabindex="-1"></iframe></span><span class="card-body"><span class="subheading">${esc(b.title)}</span></span></a>`;
  }).join("");
  return `<h2 class="heading site-h2" id="showcase">See it live</h2>
<p class="muted site-para">These are the components themselves, not pictures. Try them, resize the window, or change the theme, accent and corners with the palette button at the top.</p>
${readFileSync(COMPONENTS, "utf8")}
<div class="site-thumbs site-showcase-blocks">${thumbs}</div>`;
}
