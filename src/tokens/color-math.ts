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

/** Gamma-encoded sRGB to OKLCH (lightness in percent), the inverse of toRgb for colours inside sRGB. */
export function fromRgb(rgb: Rgb): Oklch {
  const [r, g, b] = rgb.map(decode) as unknown as Rgb;
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s;
  const A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  const c = Math.hypot(A, B);
  return [L * 100, c, c < 1e-6 ? 0 : ((Math.atan2(B, A) * 180) / Math.PI + 360) % 360];
}

/** The highest chroma at this lightness and hue that still fits in sRGB. */
export function maxChroma(l: number, h: number): number {
  let lo = 0;
  let hi = 0.4;
  for (let i = 0; i < 24; i++) {
    const mid = (lo + hi) / 2;
    if (inGamut([l, mid, h])) lo = mid;
    else hi = mid;
  }
  return lo;
}

/** OKLab of a colour as browsers draw it (clipped to sRGB first), lightness 0..1. */
export function oklabOf(c: Oklch | Rgb, isRgb = false): [number, number, number] {
  const rgb = isRgb ? (c as Rgb) : toRgb(c as Oklch);
  const [L, C, H] = fromRgb(rgb);
  const hr = (H * Math.PI) / 180;
  return [L / 100, C * Math.cos(hr), C * Math.sin(hr)];
}

/*
 * Colour-vision deficiency, for the chart palette check: Machado, Oliveira and Fernandes (2009) at full
 * severity, applied in linear sRGB.
 */
const MACHADO = {
  protan: [
    [0.152286, 1.052583, -0.204868],
    [0.114503, 0.786281, 0.099216],
    [-0.003882, -0.048116, 1.051998],
  ],
  deutan: [
    [0.367322, 0.860646, -0.227968],
    [0.280085, 0.672501, 0.047413],
    [-0.01182, 0.04294, 0.968881],
  ],
} as const;

/** How a colour looks with protanopia or deuteranopia, as gamma-encoded sRGB. */
export function simulateCvd(c: Oklch, kind: keyof typeof MACHADO): Rgb {
  const lin = toRgb(c).map(decode);
  return MACHADO[kind].map((row) =>
    encode((row[0] ?? 0) * (lin[0] ?? 0) + (row[1] ?? 0) * (lin[1] ?? 0) + (row[2] ?? 0) * (lin[2] ?? 0))
  ) as unknown as Rgb;
}

/** OKLab distance x100 between two drawn colours. */
export function deltaE(a: [number, number, number], b: [number, number, number]): number {
  return Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) * 100;
}
