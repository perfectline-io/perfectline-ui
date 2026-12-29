/** waves(name) gives the five wave paths of a cover, for your build; it wires nothing. */

// Filled shapes for a 320 by 180 viewBox, back to front, for src/components/cover.css. The same name always gives the
// same waves. No DOM: call it from a template or a component and put each string in the d of a <path>.

/** The size of the drawing the paths are made for. */
export const WIDTH = 320;
export const HEIGHT = 180;
/** Layers in one cover, as many as cover.css has shades. */
const LAYERS = 5;
/** Curve pieces across one wave. */
const PIECES = 4;

/** A small seeded generator (FNV-1a into mulberry32): numbers from 0 to 1, the same ones for the same name. */
function random(name: string): () => number {
  let state = 2166136261;
  for (const char of name) state = Math.imul(state ^ (char.codePointAt(0) ?? 0), 16777619);
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** One wave: a smooth line across the drawing around `base`, closed along the bottom. */
function wave(next: () => number, base: number): string {
  const step = WIDTH / PIECES;
  const round = (n: number) => Math.round(n * 10) / 10;
  const y = () => round(base + (next() - 0.5) * 34);
  let from = y();
  let d = `M0 ${from}`;
  for (let i = 1; i <= PIECES; i++) {
    const to = y();
    const x = i * step;
    // Level handles at both ends, so the pieces meet without a corner.
    d += `C${x - step / 2} ${from} ${x - step / 2} ${to} ${x} ${to}`;
    from = to;
  }
  return `${d}V${HEIGHT}H0z`;
}

export function waves(name: string): string[] {
  const next = random(name);
  return Array.from({ length: LAYERS }, (_, i) => wave(next, 34 + i * 30));
}
