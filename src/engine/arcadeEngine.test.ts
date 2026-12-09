import { describe, expect, it, vi } from 'vitest';
import { ARCADE_TARGET_SCORE } from '../data/story';
import { PLAYER_Y, createInitialArcadeState, stepArcade } from './arcadeEngine';

describe('arcadeEngine', () => {
  it('increments score by +1 for popcorn and +2 for pizza and triggers win at 14', () => {
    const state = createInitialArcadeState();
    const onWin = vi.fn();
    state.score = ARCADE_TARGET_SCORE - 2;
    state.items.push({
      id: 99,
      kind: 'pizza',
      x: state.playerX,
      y: PLAYER_Y,
      vy: 100,
    });

    stepArcade(state, { moveDir: 0, pointerX: null, dt: 0.016, onWin });
    expect(state.score).toBe(ARCADE_TARGET_SCORE);
    expect(state.won).toBe(true);
    expect(onWin).toHaveBeenCalledTimes(1);
  });

  it('never drops score below 0 when colliding with burnt film reel', () => {
    const state = createInitialArcadeState();
    const onBonk = vi.fn();
    state.score = 0;
    state.items.push({
      id: 100,
      kind: 'reel',
      x: state.playerX,
      y: PLAYER_Y,
      vy: 100,
    });

    stepArcade(state, { moveDir: 0, pointerX: null, dt: 0.016, onBonk });
    expect(state.score).toBe(0);
    expect(state.dizzyTimer).toBeGreaterThan(0);
    expect(state.trauma).toBeGreaterThan(0);
    expect(onBonk).toHaveBeenCalledTimes(1);
  });

  it('decays trauma and squash back to exact rest values', () => {
    const state = createInitialArcadeState();
    state.trauma = 0.8;
    state.squash = 1.25;
    state.won = true; // prevent spawning during settle test

    for (let i = 0; i < 60; i++) {
      stepArcade(state, { moveDir: 0, pointerX: null, dt: 0.03 });
    }
    expect(state.trauma).toBe(0);
    expect(state.squash).toBe(1);
  });
});
