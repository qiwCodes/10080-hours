export const PIXEL_PALETTE = {
  k: '#191412', // Warm espresso outline
  h: '#262123', // Dark bob hair / bangs
  H: '#463d41', // Hair highlight
  b: '#25262c', // Black beret base
  B: '#3e404a', // Beret highlight
  r: '#8ecae6', // Bamee sky-blue beret ribbon & Pungpui starfish eyes
  R: '#589ec2', // Sky-blue ribbon shade
  p: '#ece8e0', // Fluffy pom-pom / bright cream / triceratops horn tip
  w: '#f5f1e9', // White Thai uni blouse / graphic tee / plushie belly
  W: '#d6cfc2', // White cloth shade / belly shadow
  s: '#f8d8c0', // Warm fair skin
  S: '#e2b596', // Skin shade
  c: '#e39684', // Warm peach blush
  f: '#e07a3d', // Nick Wilde fox hat bright orange
  F: '#b35320', // Fox hat shade orange
  m: '#f6dfc0', // Fox muzzle / inner ear cream
  g: '#9cb58c', // Fox hat sage-green floppy paws
  G: '#738e64', // Sage-green shade
  u: '#e4ac5c', // Pizza crust / warm brass gold
  y: '#f5d88a', // Pizza cheese / popcorn butter
  t: '#c94938', // Pepperoni / popcorn stripe / red mirror
  T: '#8c2c20', // Deep cinema curtain crimson
  d: '#2c292e', // Skirt / dark pants
  D: '#454148', // Dark cloth highlight
  e: '#3a5f4e', // Christmas pine green
  E: '#223a30', // Deep pine shadow
  v: '#a85d2e', // Cinema velvet chair ochre
  V: '#743b1a', // Cinema velvet chair shadow
  a: '#f7e5b7', // Sconce warm bulb highlight
  z: '#6e655e', // Warm pewter / film reel metal
  // Real-photo matched colors for กะหย่ำ (Green Triceratops) & พุงพุ้ย (Grey Seal + Yellow Starfish)
  l: '#6f9434', // Kayam bright olive-leaf plush green
  L: '#527022', // Kayam deep olive frill & shadow green
  q: '#88ad44', // Kayam soft olive highlight
  n: '#8c949e', // Pungpui fluffy cool-grey seal fur
  N: '#6b737d', // Pungpui seal fur shadow
  o: '#aeb5be', // Pungpui seal fur highlight
  i: '#f4e58a', // Pungpui pastel butter-yellow starfish
  I: '#d9c45b', // Pungpui starfish warm shade
} as const;

export type PaletteKey = keyof typeof PIXEL_PALETTE;

export interface RgbColor {
  r: number;
  g: number;
  b: number;
}

export function hexToRgb(hex: string): RgbColor {
  const clean = hex.replace('#', '');
  const n = Number.parseInt(clean, 16);
  return {
    r: (n >> 16) & 255,
    g: (n >> 8) & 255,
    b: n & 255,
  };
}

/**
 * Curated 24-color Warm Cinema palette used for 16-bit Pixel Art quantization
 * of real photos and videos. Keeps warm skin tones, fox orange, sky-blue ribbon,
 * rust curtains, white shirts, and deep charcoal film shadows faithful.
 */
export const QUANTIZE_HEX_PALETTE: readonly string[] = [
  '#141210',
  '#231c19',
  '#382a24',
  '#523529',
  '#733b24',
  '#964829',
  '#b8592d',
  '#e07a3d',
  '#ec9c5c',
  '#f4c283',
  '#f7e2b5',
  '#f5f1e8',
  '#d5cec2',
  '#9d958b',
  '#635d58',
  '#2c2a2e',
  '#c94938',
  '#8c2c20',
  '#f7d6be',
  '#dfb092',
  '#8ecae6',
  '#538fb0',
  '#9cb58c',
  '#355546',
] as const;

export const QUANTIZE_RGB_PALETTE: readonly RgbColor[] = QUANTIZE_HEX_PALETTE.map(hexToRgb);

/**
 * Curated 4-tone Warm Cinema ramp for 4x4 Ordered Bayer Dithering.
 */
export const BAYER_RAMP_RGB: readonly RgbColor[] = [
  hexToRgb('#161513'),
  hexToRgb('#593323'),
  hexToRgb('#d8763c'),
  hexToRgb('#efe9de'),
];

/**
 * Exact perceptually weighted nearest-color lookup in the 24-color Warm Cinema palette.
 */
export function quantizeRgbToWarmCinema(r: number, g: number, b: number): RgbColor {
  let best = QUANTIZE_RGB_PALETTE[0];
  let bestDist = Number.POSITIVE_INFINITY;
  for (let i = 0; i < QUANTIZE_RGB_PALETTE.length; i++) {
    const p = QUANTIZE_RGB_PALETTE[i];
    const dr = r - p.r;
    const dg = g - p.g;
    const db = b - p.b;
    const dist = dr * dr * 0.299 + dg * dg * 0.587 + db * db * 0.114;
    if (dist < bestDist) {
      bestDist = dist;
      best = p;
    }
  }
  return best;
}

/**
 * Lazy-initialized 5-bit per channel (32x32x32 = 32,768 entries) lookup table
 * mapping any RGB triplet to an index in QUANTIZE_RGB_PALETTE for blazing-fast
 * real-time 16-bit video pixelization on mobile devices.
 */
let quantizeLut: Uint8Array | null = null;

function ensureQuantizeLut(): Uint8Array {
  if (quantizeLut) return quantizeLut;
  const lut = new Uint8Array(32 * 32 * 32);
  for (let r5 = 0; r5 < 32; r5++) {
    const r = (r5 << 3) | (r5 >> 2);
    for (let g5 = 0; g5 < 32; g5++) {
      const g = (g5 << 3) | (g5 >> 2);
      for (let b5 = 0; b5 < 32; b5++) {
        const b = (b5 << 3) | (b5 >> 2);
        let bestIdx = 0;
        let bestDist = Number.POSITIVE_INFINITY;
        for (let i = 0; i < QUANTIZE_RGB_PALETTE.length; i++) {
          const p = QUANTIZE_RGB_PALETTE[i];
          const dr = r - p.r;
          const dg = g - p.g;
          const db = b - p.b;
          const dist = dr * dr * 0.299 + dg * dg * 0.587 + db * db * 0.114;
          if (dist < bestDist) {
            bestDist = dist;
            bestIdx = i;
          }
        }
        lut[(r5 << 10) | (g5 << 5) | b5] = bestIdx;
      }
    }
  }
  quantizeLut = lut;
  return lut;
}

export function quantizeRgbFast(r: number, g: number, b: number): RgbColor {
  const lut = ensureQuantizeLut();
  const idx = lut[((r >> 3) << 10) | ((g >> 3) << 5) | (b >> 3)];
  return QUANTIZE_RGB_PALETTE[idx];
}
