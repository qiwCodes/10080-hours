import { describe, expect, it } from 'vitest';
import {
  BAYER_RAMP_RGB,
  PIXEL_PALETTE,
  QUANTIZE_HEX_PALETTE,
  hexToRgb,
  quantizeRgbToWarmCinema,
} from './pixelPalette';

describe('pixelPalette', () => {
  it('parses hex colors accurately', () => {
    expect(hexToRgb('#e07a3d')).toEqual({ r: 224, g: 122, b: 61 });
    expect(hexToRgb('#161513')).toEqual({ r: 22, g: 21, b: 19 });
  });

  it('provides exactly 24 quantization colors and 4 Bayer ramp stops', () => {
    expect(QUANTIZE_HEX_PALETTE).toHaveLength(24);
    expect(BAYER_RAMP_RGB).toHaveLength(4);
    expect(PIXEL_PALETTE.f).toBe('#e07a3d');
    expect(PIXEL_PALETTE.r).toBe('#8ecae6');
    expect(PIXEL_PALETTE.g).toBe('#9cb58c');
  });

  it('quantizes exact palette colors back to themselves', () => {
    const fox = hexToRgb('#e07a3d');
    expect(quantizeRgbToWarmCinema(fox.r, fox.g, fox.b)).toEqual(fox);

    const ribbon = hexToRgb('#8ecae6');
    expect(quantizeRgbToWarmCinema(ribbon.r, ribbon.g, ribbon.b)).toEqual(ribbon);
  });

  it('maps dark shadows to deepest warm charcoal', () => {
    const darkest = quantizeRgbToWarmCinema(8, 7, 6);
    expect(darkest).toEqual(hexToRgb('#141210'));
  });
});
