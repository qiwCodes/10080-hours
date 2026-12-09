import { describe, expect, it } from 'vitest';
import {
  HIDDEN_STARFISH,
  PLUSHIE_PET_LINES,
  hitTestHiddenStarfish,
  type StarfishId,
} from './cinemaHub';

describe('cinemaHub hidden starfish & petting', () => {
  it('defines 3 distinct hidden starfish positions and pet dialogues', () => {
    expect(HIDDEN_STARFISH).toHaveLength(3);
    expect(PLUSHIE_PET_LINES.length).toBeGreaterThanOrEqual(3);
  });

  it('detects hits on uncollected starfish and ignores already collected ones', () => {
    const first = HIDDEN_STARFISH[0];
    const empty = new Set<StarfishId>();
    const found = hitTestHiddenStarfish(first.x + 4, first.y + 2, empty);
    expect(found?.id).toBe(first.id);

    const collected = new Set<StarfishId>([first.id]);
    expect(hitTestHiddenStarfish(first.x + 4, first.y + 2, collected)).toBeNull();
  });
});
