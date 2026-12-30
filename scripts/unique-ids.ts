/** The same examples appear once per pane: give the copies their own ids and radio/details group names,
 *  so a checked radio or an open accordion item in one pane doesn't uncheck the other. */
export function uniqueIds(html: string, suffix: string): string {
  const one = (v: string) => `${v}${suffix}`;
  return html
    .replace(/\b(id|name|for|popovertarget|commandfor|anchor)="([^"]+)"/g, (_, a, v) => `${a}="${one(v)}"`)
    .replace(/\b(aria-controls|aria-labelledby|aria-describedby)="([^"]+)"/g, (_, a, v: string) => {
      return `${a}="${v.split(/\s+/).map(one).join(" ")}"`;
    })
    .replace(/\b(href|data-filter)="#([^"]+)"/g, (_, a, v) => `${a}="#${one(v)}"`);
}
