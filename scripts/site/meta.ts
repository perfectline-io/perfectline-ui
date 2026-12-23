/**
 * The site's public identity and the metadata every page's <head> carries: canonical, Open Graph, Twitter cards
 * and a JSON-LD graph (the WebSite with the command palette's search, and the organization behind it). The
 * og:image is the 1200×630 screenshot scripts/site/og.ts takes of the homepage at build time.
 */
import { esc } from "./render.ts";

export const SITE_URL = "https://ui.perfectline.io";
export const SITE_NAME = "PerfectLine UI";
export const SITE_DESCRIPTION =
  "A pure-CSS design system: Graphite themes in light, dark and dim, sharp corners by default, components, motion, CSS charts and ready-made page blocks for marketing sites, apps, docs, courses and shops. No runtime dependencies, a Tailwind v4 adapter and a CLI that copies pieces into your project.";
export const GITHUB_URL = "https://github.com/perfectline-io/perfectline-ui";

function jsonLd(): string {
  const graph = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        name: SITE_NAME,
        url: `${SITE_URL}/`,
        description: SITE_DESCRIPTION,
        potentialAction: {
          "@type": "SearchAction",
          target: {
            "@type": "EntryPoint",
            urlTemplate: `${SITE_URL}/?q={search_term_string}`,
          },
          "query-input": "required name=search_term_string",
        },
      },
      {
        "@type": "Organization",
        name: "PerfectLine",
        url: "https://perfectline.io",
        logo: `${SITE_URL}/og.png`,
      },
    ],
  };
  return `<script type="application/ld+json">${JSON.stringify(graph)}</script>`;
}

/** Where pl-seo writes the Markdown twin of a page: next to its index.html. The 404 page gets none. */
const twinPath = (path: string): string | null => (path.endsWith("/") ? `${path}index.md` : null);

/** The <head> tags that are the same on every page except the title, description and canonical URL. */
export function headTags(o: { title: string; description: string; path: string }): string {
  const url = o.path === "/" ? `${SITE_URL}/` : `${SITE_URL}${o.path}`;
  const title = `${o.title} · ${SITE_NAME}`;
  const image = `${SITE_URL}/og.png`;
  const twin = twinPath(o.path);
  return [
    `<link rel="canonical" href="${esc(url)}">`,
    ...(twin ? [`<link rel="alternate" type="text/markdown" href="${esc(twin)}">`] : []),
    `<meta property="og:type" content="website">`,
    `<meta property="og:site_name" content="${esc(SITE_NAME)}">`,
    `<meta property="og:title" content="${esc(title)}">`,
    `<meta property="og:description" content="${esc(o.description)}">`,
    `<meta property="og:url" content="${esc(url)}">`,
    `<meta property="og:image" content="${esc(image)}">`,
    `<meta property="og:image:width" content="1200">`,
    `<meta property="og:image:height" content="630">`,
    `<meta property="og:image:alt" content="${esc(`${SITE_NAME} homepage`)}">`,
    `<meta name="twitter:card" content="summary_large_image">`,
    `<meta name="twitter:title" content="${esc(title)}">`,
    `<meta name="twitter:description" content="${esc(o.description)}">`,
    `<meta name="twitter:image" content="${esc(image)}">`,
    jsonLd(),
  ].join("\n");
}
