/**
 * Wave lines: draws slow, thin lines on every <canvas class="waves">, for src/motion/waves.css. The lines take the
 * canvas's text colour and are drawn again when the theme changes; under prefers-reduced-motion they hold one still
 * frame, and they stop while the canvas is off screen or the tab is hidden. Importing this module wires the canvases
 * on the page; an app that adds one later calls start(canvas), which returns a function that stops it.
 */

/** Points per line: enough for a smooth curve at any width. */
const POINTS = 50;
/** Longest frame gap counted, in seconds, so the lines don't jump after a pause. */
const MAX_STEP = 0.1;
/** How far the lines' clock runs per second at --waves-speed: 1. */
const PACE = 3;

export interface Options {
  /** Space between two lines, in px. */
  gap: number;
  /** Alpha of the brightest line, 0 to 1. */
  opacity: number;
  speed: number;
}

/** --waves-gap, --waves-opacity and --waves-speed from a computed style; what is missing or no number gets its default. */
export function options(style: Pick<CSSStyleDeclaration, "getPropertyValue">): Options {
  const number = (name: string, fallback: number) => {
    const value = Number.parseFloat(style.getPropertyValue(`--waves-${name}`));
    return Number.isFinite(value) ? value : fallback;
  };
  return { gap: Math.max(4, number("gap", 14)), opacity: number("opacity", 0.12), speed: number("speed", 1) };
}

/** How many lines fill `height` px, at least 8. */
export const lineCount = (height: number, gap: number): number => Math.max(8, Math.round(height / gap));

/** Line i's alpha: brightest through the middle. */
export const lineAlpha = (i: number, lines: number, opacity: number): number =>
  opacity * (1 - Math.abs(i / lines - 0.5) * 1.2);

/** The y of line i at `x` (0 to 1) and `time`: three slow sines, swinging most through the middle. */
export function waveY(i: number, lines: number, height: number, x: number, time: number): number {
  const swing =
    Math.sin(x * Math.PI * 3 + time * 0.8 + i * 0.3) * 18 +
    Math.sin(x * Math.PI * 5 + time * 0.5 - i * 0.15) * 9 +
    Math.sin(x * Math.PI * 1.5 + time * 0.3 + i * 0.6) * 25;
  return (i / (lines - 1)) * height + swing * Math.max(1 - Math.abs(i / lines - 0.5) * 1.2, 0.3);
}

export type Pen = Pick<
  CanvasRenderingContext2D,
  "strokeStyle" | "globalAlpha" | "lineWidth" | "clearRect" | "beginPath" | "moveTo" | "lineTo" | "stroke"
>;

/** Draws one frame in `color`, any CSS colour. */
export function draw(pen: Pen, width: number, height: number, time: number, color: string, o: Options): void {
  pen.clearRect(0, 0, width, height);
  pen.strokeStyle = color;
  pen.lineWidth = 1;
  const lines = lineCount(height, o.gap);
  for (let i = 0; i < lines; i++) {
    pen.globalAlpha = lineAlpha(i, lines, o.opacity);
    pen.beginPath();
    for (let p = 0; p <= POINTS; p++) {
      const x = p / POINTS;
      const y = waveY(i, lines, height, x, time);
      if (p) pen.lineTo(x * width, y);
      else pen.moveTo(0, y);
    }
    pen.stroke();
  }
}

/** Starts the lines on one canvas. Returns a function that stops them and lets go of the canvas. */
export function start(canvas: HTMLCanvasElement): () => void {
  const pen = canvas.getContext("2d");
  if (!pen) return () => undefined;
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  const dark = matchMedia("(prefers-color-scheme: dark)");
  let look = { color: "", o: options(getComputedStyle(canvas)) };
  let width = 0;
  let height = 0;
  let time = 0;
  let last = 0;
  let frame = 0;
  let onScreen = false;

  const paint = () => draw(pen, width, height, time, look.color, look.o);
  const restyle = () => {
    const style = getComputedStyle(canvas);
    look = { color: style.color, o: options(style) };
    paint();
  };
  const fit = () => {
    const dpr = Math.min(devicePixelRatio, 2);
    ({ width, height } = canvas.getBoundingClientRect());
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    pen.setTransform(dpr, 0, 0, dpr, 0, 0);
    paint();
  };
  const tick = (now: number) => {
    if (last) time += Math.min((now - last) / 1000, MAX_STEP) * PACE * look.o.speed;
    last = now;
    paint();
    frame = requestAnimationFrame(tick);
  };
  const run = () => {
    cancelAnimationFrame(frame);
    last = 0;
    if (onScreen && !document.hidden && !still.matches) frame = requestAnimationFrame(tick);
  };

  const sizes = new ResizeObserver(fit);
  const views = new IntersectionObserver((entries) => {
    onScreen = entries[entries.length - 1]?.isIntersecting ?? false;
    run();
  });
  // data-theme can sit on any element around the canvas, not only on <html>.
  const themes = new MutationObserver(restyle);
  restyle();
  sizes.observe(canvas);
  views.observe(canvas);
  themes.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"], subtree: true });
  dark.addEventListener("change", restyle);
  still.addEventListener("change", run);
  document.addEventListener("visibilitychange", run);

  return () => {
    cancelAnimationFrame(frame);
    for (const observer of [sizes, views, themes]) observer.disconnect();
    dark.removeEventListener("change", restyle);
    still.removeEventListener("change", run);
    document.removeEventListener("visibilitychange", run);
  };
}

if (typeof document !== "undefined") {
  for (const canvas of document.querySelectorAll<HTMLCanvasElement>("canvas.waves")) start(canvas);
}
