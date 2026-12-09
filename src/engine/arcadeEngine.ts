import { ARCADE_TARGET_SCORE } from '../data/story';
import {
  BAMEE_SPRITES,
  FOX_SPRITES,
  PROP_BURNT_REEL,
  PROP_PIZZA,
  PROP_POPCORN,
  drawPixelGrid,
  drawPixelText,
} from './pixelSprites';

export const ARCADE_W = 360;
export const ARCADE_H = 240;
export const PLAYER_Y = 192;

export type FallingKind = 'popcorn' | 'pizza' | 'reel';

export interface FallingItem {
  id: number;
  kind: FallingKind;
  x: number;
  y: number;
  vy: number;
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
}

export interface ScorePop {
  x: number;
  y: number;
  text: string;
  color: string;
  life: number;
}

export interface ArcadeState {
  playerX: number;
  facing: 1 | -1;
  moving: boolean;
  score: number;
  catches: number;
  won: boolean;
  items: FallingItem[];
  particles: Particle[];
  pops: ScorePop[];
  nextId: number;
  spawnTimer: number;
  trauma: number; // game-feel decaying trauma [0..1]
  shakeTime: number;
  squash: number; // 1 = rest, >1 widened catch squash
  dizzyTimer: number;
  tick: number;
}

export function createInitialArcadeState(): ArcadeState {
  return {
    playerX: ARCADE_W / 2,
    facing: 1,
    moving: false,
    score: 0,
    catches: 0,
    won: false,
    items: [],
    particles: [],
    pops: [],
    nextId: 1,
    spawnTimer: 0.35,
    trauma: 0,
    shakeTime: 0,
    squash: 1,
    dizzyTimer: 0,
    tick: 0,
  };
}

export interface ArcadeInput {
  moveDir: -1 | 0 | 1;
  pointerX: number | null; // Optional direct drag/tap x in [0, ARCADE_W]
  dt: number;
  reducedMotion?: boolean;
  onCatch?: (kind: 'popcorn' | 'pizza', newScore: number) => void;
  onBonk?: () => void;
  onWin?: () => void;
}

export function stepArcade(state: ArcadeState, input: ArcadeInput): void {
  const dt = Math.min(0.05, Math.max(0.001, input.dt));
  state.tick += 1;

  // Decay trauma & visual feedback in real time (game-feel skill rule)
  if (state.trauma > 0) {
    state.trauma = Math.max(0, state.trauma - 1.8 * dt);
    state.shakeTime += dt * 32;
  }
  state.squash += (1 - state.squash) * Math.min(1, dt * 14);
  if (Math.abs(state.squash - 1) < 0.005) state.squash = 1;
  if (state.dizzyTimer > 0) {
    state.dizzyTimer = Math.max(0, state.dizzyTimer - dt);
  }

  // Update particles & floating score pops even after winning
  for (let i = state.particles.length - 1; i >= 0; i--) {
    const p = state.particles[i];
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 180 * dt;
    p.life -= dt;
    if (p.life <= 0) state.particles.splice(i, 1);
  }
  for (let i = state.pops.length - 1; i >= 0; i--) {
    const pop = state.pops[i];
    pop.y -= 28 * dt;
    pop.life -= dt;
    if (pop.life <= 0) state.pops.splice(i, 1);
  }

  // Player movement
  const speed = state.dizzyTimer > 0 ? 115 : 210;
  const prevX = state.playerX;
  if (input.pointerX !== null) {
    const target = Math.max(26, Math.min(ARCADE_W - 26, input.pointerX));
    const dx = target - state.playerX;
    if (Math.abs(dx) > 1.5) {
      state.facing = dx > 0 ? 1 : -1;
      state.playerX += Math.sign(dx) * Math.min(Math.abs(dx), speed * 1.45 * dt);
    }
  } else if (input.moveDir !== 0) {
    state.facing = input.moveDir;
    state.playerX = Math.max(26, Math.min(ARCADE_W - 26, state.playerX + input.moveDir * speed * dt));
  }
  state.moving = Math.abs(state.playerX - prevX) > 0.2;

  // Spawn items if game active
  if (!state.won) {
    state.spawnTimer -= dt;
    if (state.spawnTimer <= 0) {
      state.spawnTimer = 0.52 + Math.random() * 0.34;
      const roll = Math.random();
      let kind: FallingKind = 'popcorn';
      if (roll > 0.78) kind = 'reel';
      else if (roll > 0.52) kind = 'pizza';

      state.items.push({
        id: state.nextId++,
        kind,
        x: 24 + Math.random() * (ARCADE_W - 48),
        y: -16,
        vy: kind === 'pizza' ? 98 + Math.random() * 28 : kind === 'reel' ? 110 + Math.random() * 26 : 86 + Math.random() * 26,
      });
    }
  }

  // Move & collide falling items
  for (let i = state.items.length - 1; i >= 0; i--) {
    const item = state.items[i];
    item.y += item.vy * dt;

    const hitX = Math.abs(item.x - state.playerX) < 26;
    const hitY = item.y >= PLAYER_Y - 16 && item.y <= PLAYER_Y + 20;

    if (hitX && hitY && !state.won) {
      state.items.splice(i, 1);
      if (item.kind === 'reel') {
        state.score = Math.max(0, state.score - 1);
        state.dizzyTimer = 0.55;
        state.trauma = Math.min(1, state.trauma + 0.5);
        state.pops.push({ x: state.playerX, y: PLAYER_Y - 18, text: '-1', color: '#e5484d', life: 0.7 });
        spawnBurst(state, item.x, PLAYER_Y - 8, '#8a847a', 8);
        input.onBonk?.();
      } else {
        const pts = item.kind === 'pizza' ? 2 : 1;
        state.score = Math.min(ARCADE_TARGET_SCORE, state.score + pts);
        state.catches += 1;
        state.squash = item.kind === 'pizza' ? 1.26 : 1.16;
        state.trauma = Math.min(1, state.trauma + (item.kind === 'pizza' ? 0.28 : 0.14));
        state.pops.push({
          x: state.playerX,
          y: PLAYER_Y - 18,
          text: item.kind === 'pizza' ? '+2' : '+1',
          color: item.kind === 'pizza' ? '#e07a3d' : '#f5d88a',
          life: 0.75,
        });
        spawnBurst(state, item.x, PLAYER_Y - 8, item.kind === 'pizza' ? '#e07a3d' : '#f5d88a', item.kind === 'pizza' ? 12 : 7);
        input.onCatch?.(item.kind, state.score);

        if (state.score >= ARCADE_TARGET_SCORE) {
          state.won = true;
          state.items = [];
          spawnBurst(state, state.playerX, PLAYER_Y - 16, '#f5d88a', 20);
          spawnBurst(state, state.playerX, PLAYER_Y - 16, '#8ecae6', 14);
          input.onWin?.();
        }
      }
      continue;
    }

    if (item.y > ARCADE_H + 16) {
      state.items.splice(i, 1);
    }
  }
}

function spawnBurst(state: ArcadeState, x: number, y: number, color: string, count: number): void {
  for (let i = 0; i < count; i++) {
    const angle = (Math.PI * 2 * i) / count + Math.random() * 0.4;
    const speed = 42 + Math.random() * 78;
    state.particles.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 35,
      life: 0.35 + Math.random() * 0.25,
      maxLife: 0.6,
      color,
    });
  }
}

export function renderArcade(
  ctx: CanvasRenderingContext2D,
  state: ArcadeState,
  reducedMotion = false
): void {
  ctx.imageSmoothingEnabled = false;
  ctx.save();

  // Apply trauma^2 camera offset (never shakes logical coordinates)
  if (!reducedMotion && state.trauma > 0) {
    const shake = state.trauma * state.trauma;
    const ox = Math.round(6 * shake * Math.sin(state.shakeTime * 1.7));
    const oy = Math.round(4 * shake * Math.sin(state.shakeTime * 2.3));
    ctx.translate(ox, oy);
  }

  // Warm cinema snack-arcade backdrop
  ctx.fillStyle = '#181412';
  ctx.fillRect(-10, -10, ARCADE_W + 20, ARCADE_H + 20);

  // Subtle retro curtain stripes at top
  for (let x = 0; x < ARCADE_W; x += 18) {
    ctx.fillStyle = (x / 18) % 2 === 0 ? '#5c2419' : '#732e20';
    ctx.fillRect(x, 0, 18, 12);
  }
  ctx.fillStyle = '#b57b3c';
  ctx.fillRect(0, 12, ARCADE_W, 2);

  // Floor strip
  ctx.fillStyle = '#2b221e';
  ctx.fillRect(0, PLAYER_Y + 24, ARCADE_W, ARCADE_H - (PLAYER_Y + 24));
  ctx.fillStyle = '#6e2c1f';
  ctx.fillRect(0, PLAYER_Y + 26, ARCADE_W, 4);

  // Falling items
  for (const item of state.items) {
    const grid = item.kind === 'popcorn' ? PROP_POPCORN : item.kind === 'pizza' ? PROP_PIZZA : PROP_BURNT_REEL;
    drawPixelGrid(ctx, grid, Math.round(item.x - 12), Math.round(item.y - 12), { scale: 2 });
  }

  // Player duo (Bamee + Fox carrying a shared popcorn tub between them!)
  ctx.save();
  const sx = state.squash;
  const sy = 1 / Math.sqrt(sx); // preserve area during squash-and-stretch
  ctx.translate(Math.round(state.playerX), PLAYER_Y + 24);
  ctx.scale(sx, sy);

  // Floor shadow
  ctx.fillStyle = 'rgba(12, 10, 9, 0.5)';
  ctx.fillRect(-34, -2, 68, 4);

  const wobbleX = state.dizzyTimer > 0 ? (Math.floor(state.tick / 3) % 2 === 0 ? -2 : 2) : 0;
  const walkCycle = ['walk0', 'walk1', 'walk2', 'walk3'] as const;
  const frame = state.won
    ? 'happy'
    : state.moving
      ? walkCycle[Math.floor(state.tick / 6) % 4]
      : state.tick % 96 > 90
        ? 'blink'
        : Math.floor(state.tick / 26) % 2 === 0
          ? 'idle0'
          : 'idle1';

  // Crisp integer scale=2 sprites: Bamee on left, Fox on right, facing movement direction cleanly!
  const flipMoving = state.moving && state.facing === -1;
  drawPixelGrid(ctx, BAMEE_SPRITES[frame], -34 + wobbleX, -44, {
    scale: 2,
    flipX: state.moving ? flipMoving : false,
  });
  drawPixelGrid(ctx, FOX_SPRITES[frame], 2 + wobbleX, -44, {
    scale: 2,
    flipX: state.moving ? flipMoving : true,
  });
  // Shared catcher tub held cleanly in front
  ctx.fillStyle = '#191412';
  ctx.fillRect(-14 + wobbleX, -20, 28, 16);
  for (let stripe = 0; stripe < 24; stripe += 4) {
    ctx.fillStyle = (stripe / 4) % 2 === 0 ? '#c94938' : '#f5f1e9';
    ctx.fillRect(-12 + stripe + wobbleX, -18, 4, 12);
  }
  ctx.fillStyle = '#f5d88a';
  ctx.fillRect(-11 + wobbleX, -22, 22, 4);
  ctx.fillStyle = '#ece8e0';
  ctx.fillRect(-8 + wobbleX, -24, 6, 2);
  ctx.fillRect(2 + wobbleX, -24, 6, 2);
  ctx.restore();

  // Particles
  for (const p of state.particles) {
    ctx.fillStyle = p.color;
    ctx.fillRect(Math.round(p.x), Math.round(p.y), 3, 3);
  }

  // Floating score pops
  for (const pop of state.pops) {
    drawPixelText(ctx, pop.text, Math.round(pop.x - 6), Math.round(pop.y), pop.color, 2);
  }

  // In-canvas minimal HUD counter top-left
  ctx.fillStyle = 'rgba(22, 21, 19, 0.85)';
  ctx.fillRect(10, 20, 92, 18);
  ctx.fillStyle = 'rgba(239, 233, 222, 0.14)';
  ctx.fillRect(10, 20, 92, 1);
  const label = `${String(state.score).padStart(2, '0')}/${ARCADE_TARGET_SCORE} MONTHS`;
  drawPixelText(ctx, label, 16, 26, '#efe9de', 1);

  ctx.restore();
}
