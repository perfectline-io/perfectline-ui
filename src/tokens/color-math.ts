/** OKLCH to sRGB, WCAG contrast and the colour mixes the CSS uses, so tests can check what browsers draw. */
import type { Oklch } from "./colors.ts";

/** Gamma-encoded sRGB, each channel 0..1. */
export type Rgb = readonly [number, number, number];

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));

function oklchToLinear([l, c, h]: Oklch): Rgb {
  const L = l / 100;
  const hr = (h * Math.PI) / 180;
  const a = c * Math.cos(hr);
  const b = c * Math.sin(hr);
  const l3 = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m3 = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s3 = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [
    4.0767416621 * l3 - 3.3077115913 * m3 + 0.2309699292 * s3,
    -1.2684380046 * l3 + 2.6097574011 * m3 - 0.3413193965 * s3,
    -0.0041960863 * l3 - 0.7034186147 * m3 + 1.707614701 * s3,
  ];
}

const encode = (x: number) => {
  const v = clamp01(x);
  return v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055;
};
const decode = (v: number) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);

export function toRgb(c: Oklch): Rgb {
  const [r, g, b] = oklchToLinear(c);
  return [encode(r), encode(g), encode(b)];
}

export function toHex(c: Oklch | Rgb, isRgb = false): string {
  const rgb = isRgb ? (c as Rgb) : toRgb(c as Oklch);
  return `#${rgb
    .map((v) =>
      Math.round(clamp01(v) * 255)
        .toString(16)
        .padStart(2, "0")
    )
    .join("")}`;
}

/** True when the colour fits in sRGB without clipping (small tolerance for rounding). */
export function inGamut(c: Oklch): boolean {
  return oklchToLinear(c).every((v) => v >= -0.0005 && v <= 1.0005);
}

export function luminance(rgb: Rgb): number {
  const [r, g, b] = rgb.map(decode) as unknown as Rgb;
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrast(a: Rgb, b: Rgb): number {
  const la = luminance(a);
  const lb = luminance(b);
  const [hi, lo] = la > lb ? [la, lb] : [lb, la];
  return (hi + 0.05) / (lo + 0.05);
}

/** `color-mix(in oklch, a p%, b)`: mixes lightness, chroma and hue (shorter arc). */
export function mixOklch(a: Oklch, b: Oklch, p: number): Oklch {
  const t = p / 100;
  let dh = b[2] - a[2];
  if (dh > 180) dh -= 360;
  if (dh < -180) dh += 360;
  return [a[0] * t + b[0] * (1 - t), a[1] * t + b[1] * (1 - t), (a[2] + dh * (1 - t) + 360) % 360];
}

/** `color-mix(in oklab, a p%, b)`: mixes along a straight line, so mixing a hue with a grey never swings
 *  the hue round the wheel the way an oklch mix does (warning 72 + ink 255 would pass through magenta). */
export function mixOklab(a: Oklch, b: Oklch, p: number): Oklch {
  const t = p / 100;
  const lab = (c: Oklch) => [c[0], c[1] * Math.cos((c[2] * Math.PI) / 180), c[1] * Math.sin((c[2] * Math.PI) / 180)];
  const [la, aa, ba] = lab(a) as [number, number, number];
  const [lb, ab, bb] = lab(b) as [number, number, number];
  const L = la * t + lb * (1 - t);
  const A = aa * t + ab * (1 - t);
  const B = ba * t + bb * (1 - t);
  return [L, Math.hypot(A, B), ((Math.atan2(B, A) * 180) / Math.PI + 360) % 360];
}

/** A colour at `alpha` (0..1) drawn over `bg`, composited the way browsers do (in gamma-encoded sRGB). */
export function over(fg: Oklch, alpha: number, bg: Oklch): Rgb {
  const f = toRgb(fg);
  const g = toRgb(bg);
  return [0, 1, 2].map((i) => (f[i] ?? 0) * alpha + (g[i] ?? 0) * (1 - alpha)) as unknown as Rgb;
}
