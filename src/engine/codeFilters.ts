import { BAYER_RAMP_RGB, quantizeRgbFast } from './pixelPalette';

export type CodeFilterMode = 'ascii' | 'pixel' | 'dither' | 'original';
export type PixelDensity = 'fine' | 'retro' | 'chunky';

/**
 * Characters crafted from the digits of 10,080 hours, ordered dark -> bright.
 */
export const ASCII_10080_CHARS = ' .·:1080#';

/**
 * Classic 4x4 Ordered Bayer Threshold Matrix normalized to [0, 1).
 */
export const BAYER_4X4: readonly (readonly number[])[] = [
  [0 / 16, 8 / 16, 2 / 16, 10 / 16],
  [12 / 16, 4 / 16, 14 / 16, 6 / 16],
  [3 / 16, 11 / 16, 1 / 16, 9 / 16],
  [15 / 16, 7 / 16, 13 / 16, 5 / 16],
];

export function luminance01(r: number, g: number, b: number): number {
  return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
}

export function pickAsciiChar(lum: number, jitter = 0, chars = ASCII_10080_CHARS): string {
  const clamped = Math.max(0, Math.min(0.9999, lum));
  const idx = Math.min(chars.length - 1, Math.max(0, Math.floor(clamped * chars.length) + jitter));
  return chars[idx];
}

export function pickBayerToneIndex(lum: number, x: number, y: number, stops = BAYER_RAMP_RGB.length): number {
  const threshold = BAYER_4X4[y & 3][x & 3] - 0.5;
  const spread = 0.28;
  const adjusted = Math.max(0, Math.min(0.9999, lum + threshold * spread));
  return Math.min(stops - 1, Math.max(0, Math.floor(adjusted * stops)));
}

export function getCellSize(mode: CodeFilterMode, density: PixelDensity): number {
  if (mode === 'ascii') {
    if (density === 'fine') return 6;
    if (density === 'chunky') return 10;
    return 8;
  }
  if (mode === 'dither') {
    if (density === 'fine') return 3;
    if (density === 'chunky') return 6;
    return 4;
  }
  // 16-bit Pixel mode
  if (density === 'fine') return 4;
  if (density === 'chunky') return 8;
  return 5;
}

export interface FitRect {
  dx: number;
  dy: number;
  dw: number;
  dh: number;
}

export function computeContainRect(
  srcW: number,
  srcH: number,
  dstW: number,
  dstH: number
): FitRect {
  if (srcW <= 0 || srcH <= 0 || dstW <= 0 || dstH <= 0) {
    return { dx: 0, dy: 0, dw: dstW, dh: dstH };
  }
  const srcAspect = srcW / srcH;
  const dstAspect = dstW / dstH;
  if (srcAspect > dstAspect) {
    const dw = dstW;
    const dh = Math.round(dstW / srcAspect);
    return { dx: 0, dy: Math.round((dstH - dh) / 2), dw, dh };
  }
  const dh = dstH;
  const dw = Math.round(dstH * srcAspect);
  return { dx: Math.round((dstW - dw) / 2), dy: 0, dw, dh };
}

export interface FilterScratchBuffers {
  sampleCanvas: HTMLCanvasElement;
  sampleCtx: CanvasRenderingContext2D;
  pixelCanvas: HTMLCanvasElement;
  pixelCtx: CanvasRenderingContext2D;
}

export function createFilterScratchBuffers(): FilterScratchBuffers {
  const sampleCanvas = document.createElement('canvas');
  const sampleCtx = sampleCanvas.getContext('2d', { willReadFrequently: true })!;
  const pixelCanvas = document.createElement('canvas');
  const pixelCtx = pixelCanvas.getContext('2d')!;
  return { sampleCanvas, sampleCtx, pixelCanvas, pixelCtx };
}

/**
 * Renders any loaded Image or Video element onto target canvas using the chosen
 * real-time code filter (10,080 ASCII, 16-Bit Pixel, Bayer Dither, or Original).
 */
export function renderFilteredMedia(
  targetCanvas: HTMLCanvasElement,
  source: HTMLImageElement | HTMLVideoElement,
  mode: CodeFilterMode,
  density: PixelDensity,
  stepTick: number,
  buffers: FilterScratchBuffers
): boolean {
  const isVideo = source instanceof HTMLVideoElement;
  const srcW = isVideo ? source.videoWidth : source.naturalWidth;
  const srcH = isVideo ? source.videoHeight : source.naturalHeight;
  if (srcW <= 0 || srcH <= 0) return false;
  if (isVideo && source.readyState < 2) return false;

  const ctx = targetCanvas.getContext('2d');
  if (!ctx) return false;

  const cw = targetCanvas.width;
  const ch = targetCanvas.height;

  // Warm cinema backdrop behind letterboxed frames
  ctx.fillStyle = '#12110f';
  ctx.fillRect(0, 0, cw, ch);

  const fit = computeContainRect(srcW, srcH, cw, ch);

  if (mode === 'original') {
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(source, fit.dx, fit.dy, fit.dw, fit.dh);
    return true;
  }

  const cell = getCellSize(mode, density);
  const cols = Math.max(8, Math.floor(fit.dw / cell));
  const rows = Math.max(8, Math.floor(fit.dh / cell));

  if (buffers.sampleCanvas.width !== cols || buffers.sampleCanvas.height !== rows) {
    buffers.sampleCanvas.width = cols;
    buffers.sampleCanvas.height = rows;
  }

  buffers.sampleCtx.imageSmoothingEnabled = true;
  buffers.sampleCtx.drawImage(source, 0, 0, cols, rows);
  const data = buffers.sampleCtx.getImageData(0, 0, cols, rows).data;

  if (mode === 'pixel' || mode === 'dither') {
    if (buffers.pixelCanvas.width !== cols || buffers.pixelCanvas.height !== rows) {
      buffers.pixelCanvas.width = cols;
      buffers.pixelCanvas.height = rows;
    }
    const out = buffers.pixelCtx.createImageData(cols, rows);
    const dst = out.data;

    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const idx = (y * cols + x) * 4;
        const r = data[idx];
        const g = data[idx + 1];
        const b = data[idx + 2];

        if (mode === 'pixel') {
          const q = quantizeRgbFast(r, g, b);
          dst[idx] = q.r;
          dst[idx + 1] = q.g;
          dst[idx + 2] = q.b;
          dst[idx + 3] = 255;
        } else {
          const lum = luminance01(r, g, b);
          const tone = BAYER_RAMP_RGB[pickBayerToneIndex(lum, x, y)];
          dst[idx] = tone.r;
          dst[idx + 1] = tone.g;
          dst[idx + 2] = tone.b;
          dst[idx + 3] = 255;
        }
      }
    }

    buffers.pixelCtx.putImageData(out, 0, 0);
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(buffers.pixelCanvas, fit.dx, fit.dy, cols * cell, rows * cell);

    // Subtle crisp pixel-grid hairline only in chunky pixel mode
    if (mode === 'pixel' && cell >= 6) {
      ctx.fillStyle = 'rgba(22, 21, 19, 0.14)';
      for (let x = 0; x <= cols; x++) {
        ctx.fillRect(fit.dx + x * cell, fit.dy, 1, rows * cell);
      }
      for (let y = 0; y <= rows; y++) {
        ctx.fillRect(fit.dx, fit.dy + y * cell, cols * cell, 1);
      }
    }
    return true;
  }

  // Mode: 'ascii' (10,080 Colored Glyph Art — inspired by unslop/references/effects.md)
  ctx.fillStyle = '#12110f';
  ctx.fillRect(fit.dx, fit.dy, fit.dw, fit.dh);
  ctx.font = `500 ${cell + 1}px "IBM Plex Mono", monospace`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  const half = cell / 2;
  for (let y = 0; y < rows; y++) {
    const py = fit.dy + y * cell + half;
    for (let x = 0; x < cols; x++) {
      const idx = (y * cols + x) * 4;
      const r = data[idx];
      const g = data[idx + 1];
      const b = data[idx + 2];
      const lum = luminance01(r, g, b);
      if (lum < 0.05) continue;

      // Subtle deterministic shimmer on ~6% of cells so photos feel alive at 8-10 fps
      const hash = Math.sin((x * 12.9898 + y * 78.233) + stepTick * 0.45);
      const jitter = hash > 0.94 ? 1 : 0;
      const glyph = pickAsciiChar(lum, jitter);
      if (glyph === ' ') continue;

      // Lift brightness gently so glyphs read crisp against #12110f cinema charcoal
      const liftR = Math.min(255, Math.round(r * 1.15 + 18));
      const liftG = Math.min(255, Math.round(g * 1.12 + 14));
      const liftB = Math.min(255, Math.round(b * 1.08 + 10));
      ctx.fillStyle = `rgb(${liftR},${liftG},${liftB})`;
      ctx.fillText(glyph, fit.dx + x * cell + half, py);
    }
  }

  return true;
}

/**
 * Generates a clean, copyable plain-text 10,080 ASCII art string from raw RGBA pixels.
 */
export function buildAsciiTextFromRgba(
  rgba: Uint8ClampedArray,
  cols: number,
  rows: number,
  chars = ASCII_10080_CHARS
): string {
  const lines: string[] = [];
  for (let y = 0; y < rows; y++) {
    let line = '';
    for (let x = 0; x < cols; x++) {
      const idx = (y * cols + x) * 4;
      const lum = luminance01(rgba[idx], rgba[idx + 1], rgba[idx + 2]);
      line += pickAsciiChar(lum, 0, chars);
    }
    lines.push(line);
  }
  return lines.join('\n');
}

/**
 * Captures the currently loaded photo or video frame as a shareable plain-text
 * 10,080 ASCII portrait string (compensating for monospace ~0.52 char aspect ratio).
 */
export function generateAsciiTextSnapshot(
  source: HTMLImageElement | HTMLVideoElement,
  cols = 52
): string | null {
  const isVideo = source instanceof HTMLVideoElement;
  const srcW = isVideo ? source.videoWidth : source.naturalWidth;
  const srcH = isVideo ? source.videoHeight : source.naturalHeight;
  if (srcW <= 0 || srcH <= 0) return null;
  if (isVideo && source.readyState < 2) return null;

  const rows = Math.max(12, Math.round(cols * (srcH / srcW) * 0.5));
  const canvas = document.createElement('canvas');
  canvas.width = cols;
  canvas.height = rows;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return null;

  ctx.drawImage(source, 0, 0, cols, rows);
  const rgba = ctx.getImageData(0, 0, cols, rows).data;
  return buildAsciiTextFromRgba(rgba, cols, rows);
}
