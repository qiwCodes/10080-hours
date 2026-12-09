import { describe, expect, it } from 'vitest';
import {
  ASCII_10080_CHARS,
  buildAsciiTextFromRgba,
  computeContainRect,
  getCellSize,
  luminance01,
  pickAsciiChar,
  pickBayerToneIndex,
} from './codeFilters';
import { QUANTIZE_RGB_PALETTE, quantizeRgbFast, quantizeRgbToWarmCinema } from './pixelPalette';

describe('codeFilters math', () => {
  it('contains digits of 10080 in ASCII ramp', () => {
    expect(ASCII_10080_CHARS).toContain('1');
    expect(ASCII_10080_CHARS).toContain('0');
    expect(ASCII_10080_CHARS).toContain('8');
  });

  it('maps black to space and white to densest glyph', () => {
    expect(pickAsciiChar(0)).toBe(' ');
    expect(pickAsciiChar(1)).toBe(ASCII_10080_CHARS[ASCII_10080_CHARS.length - 1]);
  });

  it('computes perceptual luminance between 0 and 1', () => {
    expect(luminance01(0, 0, 0)).toBe(0);
    expect(luminance01(255, 255, 255)).toBeCloseTo(1, 4);
    expect(luminance01(0, 255, 0)).toBeGreaterThan(luminance01(0, 0, 255));
  });

  it('bounds Bayer ordered dither output indices to [0, 3]', () => {
    for (let y = 0; y < 8; y++) {
      for (let x = 0; x < 8; x++) {
        const dark = pickBayerToneIndex(0.0, x, y);
        const mid = pickBayerToneIndex(0.5, x, y);
        const bright = pickBayerToneIndex(1.0, x, y);
        expect(dark).toBeGreaterThanOrEqual(0);
        expect(dark).toBeLessThanOrEqual(3);
        expect(mid).toBeGreaterThanOrEqual(0);
        expect(mid).toBeLessThanOrEqual(3);
        expect(bright).toBe(3);
      }
    }
  });

  it('computes aspect-preserving contain rects for landscape and portrait media', () => {
    const portrait = computeContainRect(900, 1350, 600, 600);
    expect(portrait.dh).toBe(600);
    expect(portrait.dw).toBe(400);
    expect(portrait.dx).toBe(100);

    const landscape = computeContainRect(1500, 1000, 600, 600);
    expect(landscape.dw).toBe(600);
    expect(landscape.dh).toBe(400);
    expect(landscape.dy).toBe(100);
  });

  it('orders pixel cell sizes fine < retro < chunky', () => {
    expect(getCellSize('pixel', 'fine')).toBeLessThan(getCellSize('pixel', 'retro'));
    expect(getCellSize('pixel', 'retro')).toBeLessThan(getCellSize('pixel', 'chunky'));
    expect(getCellSize('ascii', 'fine')).toBeLessThan(getCellSize('ascii', 'chunky'));
  });

  it('matches fast 5-bit LUT quantization against exact Warm Cinema palette lookup', () => {
    for (const color of QUANTIZE_RGB_PALETTE) {
      expect(quantizeRgbFast(color.r, color.g, color.b)).toEqual(
        quantizeRgbToWarmCinema(color.r, color.g, color.b)
      );
    }
  });

  it('builds multiline plain-text 10080 ASCII output from RGBA buffers', () => {
    const rgba = new Uint8ClampedArray([
      0, 0, 0, 255, 255, 255, 255, 255,
      128, 128, 128, 255, 240, 200, 140, 255,
    ]);
    const text = buildAsciiTextFromRgba(rgba, 2, 2);
    const lines = text.split('\n');
    expect(lines).toHaveLength(2);
    expect(lines[0]).toBe(' #');
    expect(lines[1].length).toBe(2);
  });
});
