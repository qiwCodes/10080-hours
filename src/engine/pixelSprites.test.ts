import { describe, expect, it } from 'vitest';
import { PIXEL_PALETTE } from './pixelPalette';
import {
  BAMEE_SPRITES,
  FOX_SPRITES,
  PLUSHIE_KAYAM_3_HORNS,
  PLUSHIE_PUNGPUI_STARFISH,
  PROP_BURNT_REEL,
  PROP_HEART_AMBER,
  PROP_PIZZA,
  PROP_POPCORN,
  PROP_SCONCE,
  PROP_STARFISH_MINI,
  PROP_TICKET,
  measurePixelText,
  type PixelGrid,
} from './pixelSprites';

function assertValidGrid(name: string, grid: PixelGrid, expectedW?: number, expectedH?: number) {
  expect(grid.length, `${name} height`).toBeGreaterThan(0);
  if (expectedH) expect(grid.length, `${name} exact height`).toBe(expectedH);
  const w = grid[0].length;
  if (expectedW) expect(w, `${name} exact width`).toBe(expectedW);

  for (let r = 0; r < grid.length; r++) {
    expect(grid[r].length, `${name} row ${r} width`).toBe(w);
    for (let c = 0; c < grid[r].length; c++) {
      const ch = grid[r][c];
      if (ch === '.' || ch === ' ') continue;
      expect(ch in PIXEL_PALETTE, `${name} invalid palette key '${ch}' at (${r},${c})`).toBe(true);
    }
  }
}

describe('pixelSprites grid integrity', () => {
  it('validates all Bamee sprite animation frames (16x22) including 4-frame side walk', () => {
    expect(Object.keys(BAMEE_SPRITES)).toEqual(
      expect.arrayContaining(['idle0', 'idle1', 'blink', 'walk0', 'walk1', 'walk2', 'walk3', 'happy'])
    );
    for (const [state, grid] of Object.entries(BAMEE_SPRITES)) {
      assertValidGrid(`BAMEE.${state}`, grid, 16, 22);
    }
  });

  it('validates all Fox sprite animation frames (16x22) including 4-frame side walk', () => {
    expect(Object.keys(FOX_SPRITES)).toEqual(
      expect.arrayContaining(['idle0', 'idle1', 'blink', 'walk0', 'walk1', 'walk2', 'walk3', 'happy'])
    );
    for (const [state, grid] of Object.entries(FOX_SPRITES)) {
      assertValidGrid(`FOX.${state}`, grid, 16, 22);
    }
  });

  it('validates easter-egg plushies and props', () => {
    assertValidGrid('KAYAM', PLUSHIE_KAYAM_3_HORNS, 16, 16);
    assertValidGrid('PUNGPUI', PLUSHIE_PUNGPUI_STARFISH, 16, 18);
    assertValidGrid('POPCORN', PROP_POPCORN, 12, 12);
    assertValidGrid('PIZZA', PROP_PIZZA, 12, 12);
    assertValidGrid('REEL', PROP_BURNT_REEL, 12, 12);
    assertValidGrid('STARFISH', PROP_STARFISH_MINI, 9, 5);
    assertValidGrid('TICKET', PROP_TICKET, 14, 7);
    assertValidGrid('HEART', PROP_HEART_AMBER, 7, 6);
    assertValidGrid('SCONCE', PROP_SCONCE, 8, 8);
  });

  it('measures bitmap text widths deterministically', () => {
    expect(measurePixelText('10,080', 1)).toBe(23);
    expect(measurePixelText('10,080', 2)).toBe(46);
  });
});
