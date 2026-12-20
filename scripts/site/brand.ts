/**
 * The two marks the site's header shows, as inline SVG in currentColor so they take the text colour like the
 * Lucide icons beside them. BRAND_SVG is our own logo (~/logo.svg, the two strokes, its fill #E8ECF0 replaced
 * by currentColor). GITHUB_SVG is the GitHub mark from simple-icons (CC0-1.0; Lucide carries no brand icons).
 * Both are sized by .brand-mark in site/assets/site.css; the favicon (site/assets/favicon.svg) is the same
 * mark with its own light/dark fills.
 */

const LOGO_PATH_A =
  "M176.337 109.581C184.589 92.1735 202.111 81.0669 221.366 81.0669H290.835C294.503 81.0669 296.895 84.8754 295.34 88.1855L146.516 402.419C138.263 419.827 120.742 430.934 101.486 430.934H32.0173C28.3495 430.934 25.9375 427.125 27.5123 423.815L176.337 109.581Z";
const LOGO_PATH_B =
  "M342.746 109.56C350.961 92.1654 368.466 81.0669 387.7 81.0669H460.084C478.344 81.0669 490.358 100.116 482.561 116.634L389.829 312.84C381.614 330.235 364.109 341.334 344.875 341.334H241.063C237.423 341.334 235.016 337.528 236.568 334.22L342.746 109.56Z";

/** The GitHub mark's path, from cdn.simpleicons.org/github (fetched 2026-12-19, CC0-1.0). */
const GITHUB_PATH =
  "M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12";

/** The PerfectLine mark: two strokes, in currentColor. Sized by .brand-mark in site.css. */
export const BRAND_SVG = `<svg class="brand-mark" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" fill="none" aria-hidden="true" focusable="false"><path d="${LOGO_PATH_A}" fill="currentColor"/><path d="${LOGO_PATH_B}" fill="currentColor"/></svg>`;

/** The GitHub mark (simple-icons, CC0-1.0), in currentColor. Sized by .brand-mark in site.css. */
export const GITHUB_SVG = `<svg class="brand-mark" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false"><path d="${GITHUB_PATH}" fill="currentColor"/></svg>`;
